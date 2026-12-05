import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { formatPrice } from "./money";
import { getPayment, mollieToCents, type MolliePayment } from "./mollie";
import { sendAdminNotification, sendOrderConfirmation, sendOrderStatusEmail } from "./email";

export type OrderStatus = (typeof schema.orderStatus.enumValues)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "In afwachting",
  awaiting_payment: "Wacht op betaling",
  paid: "Betaald",
  processing: "In behandeling",
  shipped: "Verzonden",
  delivered: "Bezorgd",
  cancelled: "Geannuleerd",
  refunded: "Terugbetaald",
};

/** Statuses an administrator may set manually. "paid" can ONLY be set by verified payment confirmation. */
export const MANUAL_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["cancelled"],
  awaiting_payment: ["cancelled"],
  paid: ["processing", "shipped", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
  refunded: [],
};

export async function generateOrderNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const [r] = await db.execute<{ n: number }>(
    sql`select count(*)::int + 1 as n from orders where extract(year from created_at) = ${year}`,
  );
  const base = Number(r?.n ?? 1);
  for (let i = 0; i < 20; i++) {
    const candidate = `OM-${year}-${String(base + i).padStart(5, "0")}`;
    const [exists] = await db.select({ id: schema.orders.id }).from(schema.orders).where(eq(schema.orders.number, candidate));
    if (!exists) return candidate;
  }
  return `OM-${year}-${Date.now().toString(36).toUpperCase()}`;
}

export async function addOrderEvent(orderId: number, type: string, message: string, opts: { isInternal?: boolean; authorId?: number | null } = {}) {
  await db.insert(schema.orderEvents).values({
    orderId,
    type,
    message,
    isInternal: opts.isInternal ?? true,
    authorId: opts.authorId ?? null,
  });
}

export async function loadOrderForEmail(orderId: number) {
  return db.query.orders.findFirst({ where: eq(schema.orders.id, orderId), with: { items: true } });
}

function mapMollieStatus(p: MolliePayment): (typeof schema.paymentStatus.enumValues)[number] {
  const refunded = mollieToCents(p.amountRefunded?.value);
  const amount = mollieToCents(p.amount.value);
  if (refunded > 0) return refunded >= amount ? "refunded" : "partially_refunded";
  return p.status;
}

/**
 * Apply a payment status that was VERIFIED by fetching it from Mollie with our secret key.
 * Idempotent: safe to call repeatedly for the same payment (Mollie retries webhooks).
 */
export async function syncPaymentFromProvider(providerPaymentId: string): Promise<{ orderId: number; status: string } | null> {
  const mp = await getPayment(providerPaymentId);
  const [payment] = await db.select().from(schema.payments).where(eq(schema.payments.providerPaymentId, mp.id));
  if (!payment) return null; // unknown payment: ignore

  const order = await db.query.orders.findFirst({ where: eq(schema.orders.id, payment.orderId), with: { items: true } });
  if (!order) return null;

  // Defence in depth: the verified payment must match the order amount & reference.
  const amount = mollieToCents(mp.amount.value);
  if (amount !== order.total || mp.amount.currency !== order.currency || (mp.metadata?.orderId && mp.metadata.orderId !== order.id)) {
    await addOrderEvent(order.id, "payment", `⚠️ Betaling ${mp.id} komt niet overeen met de bestelling (bedrag ${mp.amount.value} ${mp.amount.currency}). Niet verwerkt.`);
    return { orderId: order.id, status: order.status };
  }

  const newPaymentStatus = mapMollieStatus(mp);
  const refundedCents = mollieToCents(mp.amountRefunded?.value);
  await db
    .update(schema.payments)
    .set({ status: newPaymentStatus, method: mp.method ?? null, amountRefunded: refundedCents, raw: mp as unknown as object })
    .where(eq(schema.payments.id, payment.id));

  if (payment.status !== newPaymentStatus) {
    await addOrderEvent(order.id, "payment", `Betaalstatus (Mollie ${mp.id}): ${newPaymentStatus}${mp.method ? ` via ${mp.method}` : ""}`);
  }

  let status = order.status;

  if ((newPaymentStatus === "paid" || newPaymentStatus === "partially_refunded") && (order.status === "awaiting_payment" || order.status === "pending" || order.status === "cancelled")) {
    // Atomically claim the transition so concurrent webhooks only process once.
    const claimed = await db
      .update(schema.orders)
      .set({ status: "paid", paidAt: new Date() })
      .where(and(eq(schema.orders.id, order.id), inArray(schema.orders.status, ["awaiting_payment", "pending", "cancelled"])))
      .returning({ id: schema.orders.id });
    if (claimed.length) {
      status = "paid";
      await addOrderEvent(order.id, "status_change", "Status gewijzigd naar Betaald (geverifieerd via Mollie).", { isInternal: false });
      if (order.status === "cancelled") {
        await addOrderEvent(order.id, "note", "⚠️ Betaling ontvangen nadat de bestelling als geannuleerd was gemarkeerd. Controleer voorraad.");
      }
      await finalizePaidOrder(order.id);
    }
  } else if (newPaymentStatus === "refunded" && order.status !== "refunded") {
    await db.update(schema.orders).set({ status: "refunded" }).where(eq(schema.orders.id, order.id));
    status = "refunded";
    await addOrderEvent(order.id, "status_change", "Status gewijzigd naar Terugbetaald (bevestigd door Mollie).", { isInternal: false });
    const full = await loadOrderForEmail(order.id);
    if (full) await sendOrderStatusEmail(full, "refunded");
  } else if (["canceled", "expired", "failed"].includes(newPaymentStatus) && order.status === "awaiting_payment") {
    // Only cancel if no other payment for this order succeeded.
    const others = await db
      .select()
      .from(schema.payments)
      .where(and(eq(schema.payments.orderId, order.id), eq(schema.payments.status, "paid")));
    if (others.length === 0) {
      await db.update(schema.orders).set({ status: "cancelled" }).where(eq(schema.orders.id, order.id));
      status = "cancelled";
      await addOrderEvent(order.id, "status_change", `Betaling ${newPaymentStatus === "expired" ? "verlopen" : newPaymentStatus === "failed" ? "mislukt" : "geannuleerd"}; bestelling geannuleerd.`, { isInternal: false });
    }
  }
  return { orderId: order.id, status };
}

async function finalizePaidOrder(orderId: number) {
  const order = await loadOrderForEmail(orderId);
  if (!order) return;

  // Stock (once)
  const claim = await db
    .update(schema.orders)
    .set({ stockAdjusted: true })
    .where(and(eq(schema.orders.id, orderId), eq(schema.orders.stockAdjusted, false)))
    .returning({ id: schema.orders.id });
  if (claim.length) {
    const lowStock: string[] = [];
    for (const item of order.items) {
      if (!item.productId) continue;
      if (item.variantId) {
        await db
          .update(schema.productVariants)
          .set({ stockQuantity: sql`greatest(0, ${schema.productVariants.stockQuantity} - ${item.quantity})` })
          .where(eq(schema.productVariants.id, item.variantId));
      }
      const [p] = await db
        .update(schema.products)
        .set({ stockQuantity: sql`greatest(0, ${schema.products.stockQuantity} - ${item.quantity})` })
        .where(and(eq(schema.products.id, item.productId), eq(schema.products.trackStock, true)))
        .returning({ name: schema.products.name, stock: schema.products.stockQuantity, threshold: schema.products.lowStockThreshold });
      if (p && p.stock <= p.threshold) lowStock.push(`${p.name}: ${p.stock}`);
    }
    if (order.discountCodeId) {
      await db
        .update(schema.discountCodes)
        .set({ usageCount: sql`${schema.discountCodes.usageCount} + 1` })
        .where(eq(schema.discountCodes.id, order.discountCodeId));
    }
    await db.update(schema.carts).set({ convertedOrderId: orderId }).where(eq(schema.carts.userId, order.userId ?? -1));
    if (lowStock.length) await sendAdminNotification("Lage voorraad", `<p>${lowStock.join("<br>")}</p>`);
  }

  // Confirmation email (once)
  const sent = await db
    .update(schema.orders)
    .set({ confirmationSentAt: new Date() })
    .where(and(eq(schema.orders.id, orderId), sql`${schema.orders.confirmationSentAt} is null`))
    .returning({ id: schema.orders.id });
  if (sent.length) {
    const r = await sendOrderConfirmation(order);
    await addOrderEvent(orderId, "email", `Orderbevestiging: ${r.status}${r.error ? ` (${r.error})` : ""}`);
    if (r.status !== "sent") await db.update(schema.orders).set({ confirmationSentAt: null }).where(eq(schema.orders.id, orderId));
    await sendAdminNotification(`Nieuwe bestelling ${order.number}`, `<p>${order.email} — ${formatPrice(order.total)}</p>`);
  }
}

export async function adminChangeStatus(orderId: number, to: OrderStatus, authorId: number, notifyCustomer: boolean) {
  const order = await db.query.orders.findFirst({ where: eq(schema.orders.id, orderId), with: { items: true } });
  if (!order) throw new Error("Bestelling niet gevonden");
  if (!MANUAL_TRANSITIONS[order.status].includes(to)) {
    throw new Error(`Status "${ORDER_STATUS_LABELS[order.status]}" kan niet handmatig worden gewijzigd naar "${ORDER_STATUS_LABELS[to]}".`);
  }
  await db.update(schema.orders).set({ status: to }).where(eq(schema.orders.id, orderId));
  // Restock when a paid order is cancelled.
  if (to === "cancelled" && order.stockAdjusted) {
    for (const item of order.items) {
      if (item.variantId)
        await db
          .update(schema.productVariants)
          .set({ stockQuantity: sql`${schema.productVariants.stockQuantity} + ${item.quantity}` })
          .where(eq(schema.productVariants.id, item.variantId));
      if (item.productId)
        await db
          .update(schema.products)
          .set({ stockQuantity: sql`${schema.products.stockQuantity} + ${item.quantity}` })
          .where(and(eq(schema.products.id, item.productId), eq(schema.products.trackStock, true)));
    }
    await db.update(schema.orders).set({ stockAdjusted: false }).where(eq(schema.orders.id, orderId));
  }
  await addOrderEvent(orderId, "status_change", `Status gewijzigd naar ${ORDER_STATUS_LABELS[to]}.`, { isInternal: false, authorId });
  if (notifyCustomer) {
    const r = await sendOrderStatusEmail({ ...order, status: to } as typeof order, to);
    if (r) await addOrderEvent(orderId, "email", `Statusmail (${ORDER_STATUS_LABELS[to]}): ${r.status}`, { authorId });
  }
}
