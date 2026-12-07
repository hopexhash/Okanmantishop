"use server";

import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { quoteCart } from "@/lib/checkout";
import { createPayment, isMollieConfigured, MollieError } from "@/lib/mollie";
import { addOrderEvent, generateOrderNumber } from "@/lib/orders";
import { randomToken } from "@/lib/password";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";
import { appUrl } from "@/lib/url";
import { getT } from "@/i18n/server";
import type { TFn } from "@/i18n/config";

const POSTAL: Record<string, RegExp> = {
  NL: /^[1-9][0-9]{3}\s?[A-Za-z]{2}$/,
  BE: /^[1-9][0-9]{3}$/,
  DE: /^[0-9]{5}$/,
  LU: /^[0-9]{4}$/,
  FR: /^[0-9]{5}$/,
};

/** Built per request so validation messages follow the visitor's language. */
function makeCheckoutSchema(t: TFn) {
  const address = z.object({
    firstName: z.string().trim().min(1, t("errors.enterFirstName")).max(120),
    lastName: z.string().trim().min(1, t("errors.enterLastName")).max(120),
    street: z.string().trim().min(2, t("errors.enterStreet")).max(200),
    houseNumber: z.string().trim().min(1, t("errors.enterHouseNumber")).max(20),
    postalCode: z.string().trim().min(3, t("errors.enterPostalCode")).max(20),
    city: z.string().trim().min(2, t("errors.enterCity")).max(120),
    country: z.string().trim().length(2).toUpperCase(),
    company: z.string().trim().max(160).optional(),
  });

  return z.object({
    email: z.string().trim().toLowerCase().max(320).email(t("errors.invalidEmail")),
    phone: z
      .string()
      .trim()
      .min(8, t("errors.invalidPhone"))
      .max(40)
      .regex(/^[+0-9 ()-]+$/, t("errors.invalidPhone")),
    shipping: address,
    billingSame: z.boolean(),
    billing: address.optional(),
    shippingMethodId: z.number().int().positive({ message: t("checkout.chooseShippingMethodError") }),
    discountCode: z.string().trim().max(60).optional().nullable(),
    note: z.string().trim().max(1000).optional(),
    acceptTerms: z.literal(true, { error: t("checkout.acceptTerms") }),
    saveAddress: z.boolean().optional(),
    items: z
      .array(z.object({ productId: z.number().int().positive(), variantId: z.number().int().positive().nullish(), quantity: z.number().int().min(1).max(99) }))
      .min(1, t("checkout.blockerEmpty"))
      .max(50),
  });
}

export type CheckoutInput = z.input<ReturnType<typeof makeCheckoutSchema>>;
export type CheckoutResult = { ok: true; redirectUrl: string } | { ok: false; message: string; errors?: Record<string, string> };

export async function placeOrder(input: CheckoutInput): Promise<CheckoutResult> {
  const ip = await clientIp();
  const t = await getT();
  if (!rateLimit(`checkout:${ip}`, 10, 10 * 60_000).ok) return { ok: false, message: t("errors.tooManyAttemptsMinutes") };

  const parsed = makeCheckoutSchema(t).safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[i.path.join(".")] ??= i.message;
    return { ok: false, message: t("errors.checkFields"), errors };
  }
  const d = parsed.data;
  const settings = await getSettings();
  const billing = d.billingSame ? d.shipping : d.billing;
  if (!billing) return { ok: false, message: t("checkout.enterBillingAddress"), errors: { "billing.street": t("checkout.enterBillingAddress") } };

  const errors: Record<string, string> = {};
  for (const [prefix, a] of [["shipping", d.shipping], ["billing", billing]] as const) {
    if (prefix === "billing" && d.billingSame) continue;
    const re = POSTAL[a.country];
    if (re && !re.test(a.postalCode)) errors[`${prefix}.postalCode`] = t("errors.invalidPostalCode");
  }
  if (!settings.commerce.allowedCountries.includes(d.shipping.country)) errors["shipping.country"] = t("checkout.noDeliveryCountry");
  if (Object.keys(errors).length) return { ok: false, message: t("errors.checkFields"), errors };

  // Never create an order that cannot be paid.
  if (!isMollieConfigured()) {
    return { ok: false, message: t("checkout.paymentsUnavailable") };
  }

  // Authoritative recalculation from the database.
  const quote = await quoteCart(d.items, {
    country: d.shipping.country,
    postalCode: d.shipping.postalCode,
    discountCode: d.discountCode,
    shippingMethodId: d.shippingMethodId,
  });
  if (quote.removed.length) return { ok: false, message: quote.removed.map((r) => r.reason).join(" ") + " " + t("checkout.cartUpdated") };
  if (quote.lines.some((l) => l.issue)) return { ok: false, message: t("checkout.stockChanged") };
  if (!quote.canCheckout) return { ok: false, message: quote.blockers.join(" ") };
  if (quote.selectedShippingId !== d.shippingMethodId) return { ok: false, message: t("checkout.methodNotAvailableForOrder"), errors: { shippingMethodId: t("checkout.chooseOtherMethod") } };
  if (d.discountCode && quote.discountError) return { ok: false, message: quote.discountError, errors: { discountCode: quote.discountError } };
  if (quote.totals.total <= 0) return { ok: false, message: t("checkout.totalMustBePositive") };
  // Per-customer usage limit for discount codes (counted on paid orders by email address).
  if (quote.discount) {
    const [dc] = await db.select().from(schema.discountCodes).where(sql`upper(${schema.discountCodes.code}) = ${quote.discount.code.toUpperCase()}`);
    if (dc?.perCustomerLimit != null) {
      const [{ n }] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(schema.orders)
        .where(sql`${schema.orders.discountCodeId} = ${dc.id} and lower(${schema.orders.email}) = ${d.email} and ${schema.orders.status} in ('paid','processing','shipped','delivered')`);
      if (n >= dc.perCustomerLimit) return { ok: false, message: t("checkout.discountMaxUsed"), errors: { discountCode: t("checkout.alreadyUsed") } };
    }
  }

  const user = await getCurrentUser();
  const method = quote.shippingOptions.find((o) => o.id === quote.selectedShippingId)!;
  let discountCodeId: number | null = null;
  if (quote.discount) {
    const [dc] = await db.select({ id: schema.discountCodes.id }).from(schema.discountCodes).where(sql`upper(${schema.discountCodes.code}) = ${quote.discount.code.toUpperCase()}`);
    discountCodeId = dc?.id ?? null;
  }

  const number = await generateOrderNumber();
  const accessToken = randomToken(32);
  const order = await db.transaction(async (tx) => {
    const [o] = await tx
      .insert(schema.orders)
      .values({
        number,
        accessToken,
        userId: user?.id ?? null,
        email: d.email,
        phone: d.phone,
        status: "awaiting_payment",
        shippingAddress: { ...d.shipping, postalCode: d.shipping.postalCode.toUpperCase(), phone: d.phone },
        billingAddress: { ...billing, postalCode: billing.postalCode.toUpperCase() },
        shippingMethodId: method.id,
        shippingMethodName: method.name,
        discountCodeId,
        discountCode: quote.discount?.code ?? null,
        subtotal: quote.totals.subtotal,
        discountTotal: quote.totals.discountTotal,
        shippingTotal: quote.totals.shippingTotal,
        vatTotal: quote.totals.vatTotal,
        total: quote.totals.total,
        currency: settings.commerce.currency,
        customerNote: d.note || null,
      })
      .returning();
    await tx.insert(schema.orderItems).values(
      quote.lines.map((l) => ({
        orderId: o.id,
        productId: l.productId,
        variantId: l.variantId ?? null,
        name: l.name,
        sku: l.sku,
        image: l.image,
        unitPrice: l.unitPrice,
        quantity: l.quantity,
        vatRate: l.vatRate,
        lineTotal: l.unitPrice * l.quantity,
      })),
    );
    return o;
  });
  await addOrderEvent(order.id, "status_change", "Bestelling geplaatst; wacht op betaling.", { isInternal: false });

  if (user && d.saveAddress) {
    const [existing] = await db.select({ id: schema.addresses.id }).from(schema.addresses).where(eq(schema.addresses.userId, user.id)).limit(1);
    await db.insert(schema.addresses).values({ userId: user.id, ...d.shipping, phone: d.phone, isDefault: !existing, label: existing ? null : t("checkout.homeLabel") });
  }

  const base = appUrl();
  const isPublic = !/localhost|127\.0\.0\.1/.test(base);
  try {
    const payment = await createPayment({
      amountCents: order.total,
      description: `Okan Foods bestelling ${order.number}`,
      redirectUrl: `${base}/bestelling/${accessToken}`,
      // Mollie only accepts publicly reachable webhook URLs; locally the order page verifies via the API.
      webhookUrl: isPublic || process.env.MOLLIE_WEBHOOK_URL ? (process.env.MOLLIE_WEBHOOK_URL ?? `${base}/api/webhooks/mollie`) : undefined,
      orderId: order.id,
      orderNumber: order.number,
    });
    const checkoutUrl = payment._links.checkout?.href;
    await db.insert(schema.payments).values({
      orderId: order.id,
      providerPaymentId: payment.id,
      status: payment.status,
      amount: order.total,
      checkoutUrl: checkoutUrl ?? null,
      raw: payment as unknown as object,
    });
    await addOrderEvent(order.id, "payment", `Mollie-betaling ${payment.id} aangemaakt.`);
    if (!checkoutUrl) return { ok: false, message: t("checkout.paymentPageFailed") };
    return { ok: true, redirectUrl: checkoutUrl };
  } catch (e) {
    const msg = e instanceof MollieError ? e.message : (e as Error).message;
    console.error("[checkout] payment creation failed:", msg);
    await db.update(schema.orders).set({ status: "cancelled" }).where(eq(schema.orders.id, order.id));
    await addOrderEvent(order.id, "payment", `Betaling aanmaken mislukt: ${msg}. Bestelling geannuleerd.`);
    return { ok: false, message: t("checkout.paymentStartFailed") };
  }
}
