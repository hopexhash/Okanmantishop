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

const POSTAL: Record<string, RegExp> = {
  NL: /^[1-9][0-9]{3}\s?[A-Za-z]{2}$/,
  BE: /^[1-9][0-9]{3}$/,
  DE: /^[0-9]{5}$/,
  LU: /^[0-9]{4}$/,
  FR: /^[0-9]{5}$/,
};

const address = z.object({
  firstName: z.string().trim().min(1, "Vul je voornaam in.").max(120),
  lastName: z.string().trim().min(1, "Vul je achternaam in.").max(120),
  street: z.string().trim().min(2, "Vul je straat in.").max(200),
  houseNumber: z.string().trim().min(1, "Vul je huisnummer in.").max(20),
  postalCode: z.string().trim().min(3, "Vul je postcode in.").max(20),
  city: z.string().trim().min(2, "Vul je woonplaats in.").max(120),
  country: z.string().trim().length(2).toUpperCase(),
  company: z.string().trim().max(160).optional(),
});

const checkoutSchema = z.object({
  email: z.string().trim().toLowerCase().max(320).email("Vul een geldig e-mailadres in."),
  phone: z
    .string()
    .trim()
    .min(8, "Vul een geldig telefoonnummer in.")
    .max(40)
    .regex(/^[+0-9 ()-]+$/, "Vul een geldig telefoonnummer in."),
  shipping: address,
  billingSame: z.boolean(),
  billing: address.optional(),
  shippingMethodId: z.number().int().positive({ message: "Kies een verzendmethode." }),
  discountCode: z.string().trim().max(60).optional().nullable(),
  note: z.string().trim().max(1000).optional(),
  acceptTerms: z.literal(true, { error: "Ga akkoord met de algemene voorwaarden." }),
  saveAddress: z.boolean().optional(),
  items: z
    .array(z.object({ productId: z.number().int().positive(), variantId: z.number().int().positive().nullish(), quantity: z.number().int().min(1).max(99) }))
    .min(1, "Je winkelwagen is leeg.")
    .max(50),
});

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutResult = { ok: true; redirectUrl: string } | { ok: false; message: string; errors?: Record<string, string> };

export async function placeOrder(input: CheckoutInput): Promise<CheckoutResult> {
  const ip = await clientIp();
  if (!rateLimit(`checkout:${ip}`, 10, 10 * 60_000).ok) return { ok: false, message: "Te veel pogingen. Probeer het over enkele minuten opnieuw." };

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[i.path.join(".")] ??= i.message;
    return { ok: false, message: "Controleer de gemarkeerde velden.", errors };
  }
  const d = parsed.data;
  const settings = await getSettings();
  const billing = d.billingSame ? d.shipping : d.billing;
  if (!billing) return { ok: false, message: "Vul je factuuradres in.", errors: { "billing.street": "Vul je factuuradres in." } };

  const errors: Record<string, string> = {};
  for (const [prefix, a] of [["shipping", d.shipping], ["billing", billing]] as const) {
    if (prefix === "billing" && d.billingSame) continue;
    const re = POSTAL[a.country];
    if (re && !re.test(a.postalCode)) errors[`${prefix}.postalCode`] = "Vul een geldige postcode in.";
  }
  if (!settings.commerce.allowedCountries.includes(d.shipping.country)) errors["shipping.country"] = "We bezorgen niet in dit land.";
  if (Object.keys(errors).length) return { ok: false, message: "Controleer de gemarkeerde velden.", errors };

  // Never create an order that cannot be paid.
  if (!isMollieConfigured()) {
    return { ok: false, message: "Online betalen is op dit moment nog niet beschikbaar. Neem contact met ons op om te bestellen." };
  }

  // Authoritative recalculation from the database.
  const quote = await quoteCart(d.items, {
    country: d.shipping.country,
    postalCode: d.shipping.postalCode,
    discountCode: d.discountCode,
    shippingMethodId: d.shippingMethodId,
  });
  if (quote.removed.length) return { ok: false, message: quote.removed.map((r) => r.reason).join(" ") + " Je winkelwagen is bijgewerkt." };
  if (quote.lines.some((l) => l.issue)) return { ok: false, message: "De beschikbare voorraad is gewijzigd. Controleer je winkelwagen." };
  if (!quote.canCheckout) return { ok: false, message: quote.blockers.join(" ") };
  if (quote.selectedShippingId !== d.shippingMethodId) return { ok: false, message: "De gekozen verzendmethode is niet beschikbaar voor je bestelling.", errors: { shippingMethodId: "Kies een andere verzendmethode." } };
  if (d.discountCode && quote.discountError) return { ok: false, message: quote.discountError, errors: { discountCode: quote.discountError } };
  if (quote.totals.total <= 0) return { ok: false, message: "Het totaalbedrag moet hoger zijn dan € 0." };
  // Per-customer usage limit for discount codes (counted on paid orders by email address).
  if (quote.discount) {
    const [dc] = await db.select().from(schema.discountCodes).where(sql`upper(${schema.discountCodes.code}) = ${quote.discount.code.toUpperCase()}`);
    if (dc?.perCustomerLimit != null) {
      const [{ n }] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(schema.orders)
        .where(sql`${schema.orders.discountCodeId} = ${dc.id} and lower(${schema.orders.email}) = ${d.email} and ${schema.orders.status} in ('paid','processing','shipped','delivered')`);
      if (n >= dc.perCustomerLimit) return { ok: false, message: "Je hebt deze kortingscode al het maximale aantal keren gebruikt.", errors: { discountCode: "Al gebruikt." } };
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
    await db.insert(schema.addresses).values({ userId: user.id, ...d.shipping, phone: d.phone, isDefault: !existing, label: existing ? null : "Thuis" });
  }

  const base = appUrl();
  const isPublic = !/localhost|127\.0\.0\.1/.test(base);
  try {
    const payment = await createPayment({
      amountCents: order.total,
      description: `Okan Mantı bestelling ${order.number}`,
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
    if (!checkoutUrl) return { ok: false, message: "De betaalpagina kon niet worden geopend. Probeer het opnieuw." };
    return { ok: true, redirectUrl: checkoutUrl };
  } catch (e) {
    const msg = e instanceof MollieError ? e.message : (e as Error).message;
    console.error("[checkout] payment creation failed:", msg);
    await db.update(schema.orders).set({ status: "cancelled" }).where(eq(schema.orders.id, order.id));
    await addOrderEvent(order.id, "payment", `Betaling aanmaken mislukt: ${msg}. Bestelling geannuleerd.`);
    return { ok: false, message: "Het starten van de betaling is mislukt. Probeer het opnieuw of neem contact met ons op." };
  }
}
