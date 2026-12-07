"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "@/lib/data-cache";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { loadOrderForEmail, addOrderEvent, adminChangeStatus, syncPaymentFromProvider, ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/orders";
import { createRefund, isMollieConfigured, MollieError } from "@/lib/mollie";
import { formatPrice } from "@/lib/money";
import { sendOrderConfirmation } from "@/lib/email";
import { bool, cents, fail, opt, str, type AdminState } from "./util";

const path = (id: number) => `/admin/bestellingen/${id}`;

export async function changeOrderStatus(_prev: AdminState, fd: FormData): Promise<AdminState> {
  const user = await requireAdmin();
  const id = Number(fd.get("orderId"));
  const to = str(fd, "status") as OrderStatus;
  if (!(to in ORDER_STATUS_LABELS)) return fail("Ongeldige status.");
  try {
    await adminChangeStatus(id, to, user.id, bool(fd, "notify"));
  } catch (e) {
    return fail((e as Error).message);
  }
  revalidatePath(path(id));
  return { ok: true, message: `Status gewijzigd naar ${ORDER_STATUS_LABELS[to]}.` };
}

export async function saveTracking(_prev: AdminState, fd: FormData): Promise<AdminState> {
  const user = await requireAdmin();
  const id = Number(fd.get("orderId"));
  const trackingUrl = opt(fd, "trackingUrl", 500);
  if (trackingUrl && !/^https:\/\//.test(trackingUrl)) return fail("De track & trace-link moet met https:// beginnen.", { trackingUrl: "Gebruik een https-link." });
  await db.update(schema.orders).set({ trackingCode: opt(fd, "trackingCode", 120), trackingUrl }).where(eq(schema.orders.id, id));
  await addOrderEvent(id, "note", `Track & trace bijgewerkt${fd.get("trackingCode") ? `: ${str(fd, "trackingCode")}` : ""}.`, { authorId: user.id });
  revalidatePath(path(id));
  return { ok: true, message: "Track & trace opgeslagen." };
}

export async function addOrderNote(_prev: AdminState, fd: FormData): Promise<AdminState> {
  const user = await requireAdmin();
  const id = Number(fd.get("orderId"));
  const msg = str(fd, "message", 2000);
  if (!msg) return fail("Vul een notitie in.", { message: "Vul een notitie in." });
  await addOrderEvent(id, "note", msg, { isInternal: !bool(fd, "visible"), authorId: user.id });
  revalidatePath(path(id));
  return { ok: true, message: "Notitie toegevoegd." };
}

export async function refundOrder(_prev: AdminState, fd: FormData): Promise<AdminState> {
  const user = await requireAdmin({ adminOnly: true });
  if (!isMollieConfigured()) return fail("Mollie is niet geconfigureerd.");
  const id = Number(fd.get("orderId"));
  const amount = cents(fd, "amount");
  const reason = str(fd, "reason", 200) || "Terugbetaling";
  const [payment] = await db
    .select()
    .from(schema.payments)
    .where(and(eq(schema.payments.orderId, id), eq(schema.payments.status, "paid")))
    .limit(1);
  const paymentRow = payment ?? (await db.select().from(schema.payments).where(and(eq(schema.payments.orderId, id), eq(schema.payments.status, "partially_refunded"))).limit(1))[0];
  if (!paymentRow) return fail("Er is geen betaalde Mollie-betaling voor deze bestelling.");
  const refundable = paymentRow.amount - paymentRow.amountRefunded;
  if (amount == null || Number.isNaN(amount) || amount <= 0) return fail("Vul een geldig bedrag in.", { amount: "Ongeldig bedrag." });
  if (amount > refundable) return fail(`Maximaal ${formatPrice(refundable)} kan worden terugbetaald.`, { amount: "Te hoog bedrag." });
  if (fd.get("confirm") !== "on") return fail("Bevestig de terugbetaling.", { confirm: "Bevestiging vereist." });
  try {
    const r = await createRefund(paymentRow.providerPaymentId, amount, reason);
    await addOrderEvent(id, "refund", `Terugbetaling van ${formatPrice(amount)} aangevraagd bij Mollie (${r.id}, status: ${r.status}). Reden: ${reason}`, { authorId: user.id });
  } catch (e) {
    const msg = e instanceof MollieError ? e.message : "Onbekende fout";
    await addOrderEvent(id, "refund", `Terugbetaling mislukt: ${msg}`, { authorId: user.id });
    return fail(`Mollie weigerde de terugbetaling: ${msg}`);
  }
  // Status follows Mollie's verified state (also via webhook).
  await syncPaymentFromProvider(paymentRow.providerPaymentId).catch(() => null);
  revalidatePath(path(id));
  return { ok: true, message: "Terugbetaling aangevraagd. De status wordt bijgewerkt zodra Mollie deze bevestigt." };
}

export async function refreshPayment(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("orderId"));
  const payments = await db.select().from(schema.payments).where(eq(schema.payments.orderId, id));
  for (const p of payments) await syncPaymentFromProvider(p.providerPaymentId).catch(() => null);
  revalidatePath(path(id));
}

export async function resendConfirmation(fd: FormData) {
  const user = await requireAdmin();
  const id = Number(fd.get("orderId"));
  const o = await loadOrderForEmail(id);
  if (!o || !["paid", "processing", "shipped", "delivered"].includes(o.status)) return;
  const r = await sendOrderConfirmation(o);
  if (r.status === "sent") await db.update(schema.orders).set({ confirmationSentAt: new Date() }).where(eq(schema.orders.id, id));
  await addOrderEvent(id, "email", `Orderbevestiging opnieuw verstuurd: ${r.status}${r.error ? ` (${r.error})` : ""}`, { authorId: user.id });
  revalidatePath(path(id));
}
