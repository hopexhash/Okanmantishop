import { getLocale } from "@/i18n/server";
import { localize } from "@/i18n/localize";
import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import {
  computeTotals,
  discountAmount,
  effectiveUnitPrice,
  methodEligibility,
  shippingCost,
  validateDiscount,
  zoneMatches,
  type PricedLine,
  type Totals,
} from "./pricing";

export type CartInputItem = { productId: number; variantId?: number | null; quantity: number };

export type QuoteLine = PricedLine & {
  slug: string;
  image: string | null;
  packageSize: string | null;
  sku: string | null;
  maxQuantity: number;
  issue?: string;
};

export type QuoteShippingOption = {
  id: number;
  name: string;
  description: string | null;
  deliveryInfo: string | null;
  isPickup: boolean;
  cost: number;
  eligible: boolean;
  reason?: string;
  freeThreshold: number | null;
};

export type Quote = {
  lines: QuoteLine[];
  removed: { productId: number; reason: string }[];
  discount: { code: string; type: string; amount: number; freeShipping: boolean } | null;
  discountError: string | null;
  shippingOptions: QuoteShippingOption[];
  selectedShippingId: number | null;
  zoneFound: boolean;
  totals: Totals;
  canCheckout: boolean;
  blockers: string[];
};

const MAX_QTY = 99;

export async function quoteCart(
  items: CartInputItem[],
  opts: { country?: string; postalCode?: string; discountCode?: string | null; shippingMethodId?: number | null } = {},
): Promise<Quote> {
  const clean = items
    .filter((i) => Number.isInteger(i.productId) && i.productId > 0 && Number.isInteger(i.quantity) && i.quantity > 0)
    .slice(0, 50);
  const ids = [...new Set(clean.map((i) => i.productId))];
  const locale = await getLocale();
  const rawProducts = ids.length
    ? await db.query.products.findMany({
        where: inArray(schema.products.id, ids),
        with: {
          images: { orderBy: (i, { asc }) => [asc(i.sortOrder), asc(i.id)], limit: 1 },
          variants: true,
        },
      })
    : [];
  const products = rawProducts.map((p) => localize(p, locale));

  const lines: QuoteLine[] = [];
  const removed: Quote["removed"] = [];
  for (const item of clean) {
    const p = products.find((x) => x.id === item.productId);
    if (!p || p.status !== "active") {
      removed.push({ productId: item.productId, reason: "Dit product is niet meer beschikbaar." });
      continue;
    }
    const variant = item.variantId ? p.variants.find((v) => v.id === item.variantId && v.isActive) : null;
    if (item.variantId && !variant) {
      removed.push({ productId: item.productId, reason: `${p.name}: deze variant is niet meer beschikbaar.` });
      continue;
    }
    const unit = variant
      ? effectiveUnitPrice({ price: variant.price ?? p.price, salePrice: variant.salePrice ?? (variant.price == null ? p.salePrice : null) })
      : effectiveUnitPrice(p);
    if (unit == null) {
      removed.push({ productId: item.productId, reason: `${p.name}: prijs nog niet beschikbaar.` });
      continue;
    }
    const stock = variant ? variant.stockQuantity : p.stockQuantity;
    const maxQuantity = p.trackStock ? Math.max(0, Math.min(MAX_QTY, stock)) : MAX_QTY;
    if (maxQuantity === 0) {
      removed.push({ productId: item.productId, reason: `${p.name} is uitverkocht.` });
      continue;
    }
    const quantity = Math.min(item.quantity, maxQuantity);
    lines.push({
      productId: p.id,
      variantId: variant?.id ?? null,
      name: variant ? `${p.name} — ${variant.name}` : p.name,
      slug: p.slug,
      image: p.images[0]?.url ?? null,
      packageSize: variant?.name ?? p.packageSize,
      sku: variant?.sku ?? p.sku,
      unitPrice: unit,
      quantity,
      vatRate: p.vatRate,
      temperature: p.temperature,
      maxQuantity,
      issue: quantity < item.quantity ? `Nog maar ${maxQuantity} op voorraad.` : undefined,
    });
  }

  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);

  // Discount
  let discount: Quote["discount"] = null;
  let discountError: string | null = null;
  if (opts.discountCode?.trim()) {
    const code = opts.discountCode.trim().toUpperCase().slice(0, 60);
    const [d] = await db
      .select()
      .from(schema.discountCodes)
      .where(sql`upper(${schema.discountCodes.code}) = ${code}`);
    if (!d) discountError = "Deze kortingscode bestaat niet.";
    else {
      const check = validateDiscount(d, subtotal);
      if (!check.ok) discountError = check.reason;
      else discount = { code: d.code, type: d.type, amount: discountAmount(d, subtotal), freeShipping: d.type === "free_shipping" };
    }
  }

  // Shipping
  const country = (opts.country ?? "NL").toUpperCase();
  const postal = opts.postalCode ?? "";
  const zones = await db.query.shippingZones.findMany({
    where: eq(schema.shippingZones.isActive, true),
    with: { methods: { where: (m, { eq }) => eq(m.isActive, true), orderBy: (m, { asc }) => [asc(m.sortOrder), asc(m.price)] } },
  });
  const matching = zones.filter((z) => zoneMatches(z, country, postal));
  const methods = matching.flatMap((z) => z.methods);
  const restrictions = methods.length
    ? await db
        .select()
        .from(schema.shippingRestrictions)
        .where(inArray(schema.shippingRestrictions.methodId, methods.map((m) => m.id)))
    : [];
  const discountedSubtotal = subtotal - (discount?.amount ?? 0);
  const shippingOptions: QuoteShippingOption[] = methods.map((m) => {
    const elig = methodEligibility(
      { ...m, restrictedProductIds: restrictions.filter((r) => r.methodId === m.id).map((r) => r.productId) },
      lines,
      subtotal,
    );
    return {
      id: m.id,
      name: m.name,
      description: m.description,
      deliveryInfo: m.deliveryInfo,
      isPickup: m.isPickup,
      cost: shippingCost(m, discountedSubtotal, !!discount?.freeShipping),
      eligible: elig.ok,
      reason: elig.ok ? undefined : elig.reason,
      freeThreshold: m.freeThreshold,
    };
  });
  const eligible = shippingOptions.filter((o) => o.eligible);
  const selected = eligible.find((o) => o.id === opts.shippingMethodId) ?? eligible[0] ?? null;

  const totals = computeTotals(lines, discount?.amount ?? 0, selected?.cost ?? 0);

  const blockers: string[] = [];
  if (lines.length === 0) blockers.push("Je winkelwagen is leeg.");
  if (matching.length === 0) blockers.push("We bezorgen (nog) niet op dit adres. Neem contact met ons op voor de mogelijkheden.");
  else if (!selected) blockers.push("Er is geen verzendmethode beschikbaar voor de producten in je winkelwagen op dit adres.");

  return {
    lines,
    removed,
    discount,
    discountError,
    shippingOptions,
    selectedShippingId: selected?.id ?? null,
    zoneFound: matching.length > 0,
    totals,
    canCheckout: blockers.length === 0,
    blockers,
  };
}

/** Lowest-friction indicator for the cart drawer: is there any active shipping at all? */
export async function hasAnyShipping() {
  const [r] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(schema.shippingMethods)
    .innerJoin(schema.shippingZones, eq(schema.shippingZones.id, schema.shippingMethods.zoneId))
    .where(and(eq(schema.shippingMethods.isActive, true), eq(schema.shippingZones.isActive, true)));
  return (r?.n ?? 0) > 0;
}
