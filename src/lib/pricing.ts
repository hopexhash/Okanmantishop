/**
 * Pure pricing engine: cart lines → subtotal, discount, shipping, VAT, total.
 * All amounts are integer cents and VAT-inclusive (Dutch B2C convention).
 * Server code feeds it with database prices; client prices are never trusted.
 */
import { vatFromGross } from "./money";

export type Temperature = "ambient" | "chilled" | "frozen";

export type PricedLine = {
  productId: number;
  variantId?: number | null;
  name: string;
  unitPrice: number;
  quantity: number;
  vatRate: number;
  temperature: Temperature;
};

export type DiscountInput = {
  code: string;
  type: "percentage" | "fixed" | "free_shipping";
  value: number;
  minOrderValue: number | null;
  usageLimit: number | null;
  usageCount: number;
  startsAt: Date | null;
  expiresAt: Date | null;
  isActive: boolean;
};

export type ShippingMethodInput = {
  id: number;
  name: string;
  price: number;
  freeThreshold: number | null;
  minOrderValue: number | null;
  supportsAmbient: boolean;
  supportsChilled: boolean;
  supportsFrozen: boolean;
  isActive: boolean;
  restrictedProductIds?: number[];
};

/**
 * Optional translator for the visitor-facing reasons below (e.g. the result of getT()).
 * Without one the Dutch source text is returned, so this module stays pure and testable.
 */
export type PricingT = (key: string, vars?: Record<string, string | number>) => string;

const euro = (cents: number) => `€${(cents / 100).toFixed(2).replace(".", ",")}`;
const msg = (t: PricingT | undefined, key: string, nl: string, vars?: Record<string, string | number>) => (t ? t(key, vars) : nl);

export type DiscountCheck = { ok: true } | { ok: false; reason: string };

export function validateDiscount(d: DiscountInput, subtotal: number, now = new Date(), t?: PricingT): DiscountCheck {
  if (!d.isActive) return { ok: false, reason: msg(t, "cart.discountInactive", "Deze kortingscode is niet actief.") };
  if (d.startsAt && now < d.startsAt) return { ok: false, reason: msg(t, "cart.discountNotYetValid", "Deze kortingscode is nog niet geldig.") };
  if (d.expiresAt && now > d.expiresAt) return { ok: false, reason: msg(t, "cart.discountExpired", "Deze kortingscode is verlopen.") };
  if (d.usageLimit != null && d.usageCount >= d.usageLimit)
    return { ok: false, reason: msg(t, "cart.discountUsedUp", "Deze kortingscode is niet meer beschikbaar.") };
  if (d.minOrderValue != null && subtotal < d.minOrderValue) {
    const amount = euro(d.minOrderValue);
    return { ok: false, reason: msg(t, "cart.discountMinOrder", `Minimale bestelwaarde voor deze code: ${amount}.`, { amount }) };
  }
  return { ok: true };
}

export function discountAmount(d: DiscountInput, subtotal: number): number {
  if (d.type === "percentage") return Math.min(subtotal, Math.round((subtotal * Math.min(100, Math.max(0, d.value))) / 100));
  if (d.type === "fixed") return Math.min(subtotal, Math.max(0, d.value));
  return 0;
}

export type ShippingEligibility = { ok: true } | { ok: false; reason: string };

/** Can this method carry every line in the cart (temperature + product restrictions + minimum)? */
export function methodEligibility(m: ShippingMethodInput, lines: PricedLine[], subtotal: number, t?: PricingT): ShippingEligibility {
  if (!m.isActive) return { ok: false, reason: msg(t, "checkout.methodUnavailable", "Niet beschikbaar") };
  for (const l of lines) {
    const name = l.name;
    if (l.temperature === "frozen" && !m.supportsFrozen)
      return { ok: false, reason: msg(t, "checkout.methodNoFrozen", `Niet geschikt voor diepvriesproducten (${name})`, { name }) };
    if (l.temperature === "chilled" && !m.supportsChilled)
      return { ok: false, reason: msg(t, "checkout.methodNoChilled", `Niet geschikt voor gekoelde producten (${name})`, { name }) };
    if (l.temperature === "ambient" && !m.supportsAmbient)
      return { ok: false, reason: msg(t, "checkout.methodNotSuitable", `Niet geschikt voor ${name}`, { name }) };
    if (m.restrictedProductIds?.includes(l.productId))
      return { ok: false, reason: msg(t, "checkout.methodRestricted", `${name} kan niet met deze methode worden verzonden`, { name }) };
  }
  if (m.minOrderValue != null && subtotal < m.minOrderValue) {
    const amount = euro(m.minOrderValue);
    return { ok: false, reason: msg(t, "checkout.methodMinOrder", `Minimale bestelwaarde ${amount}`, { amount }) };
  }
  return { ok: true };
}

export function shippingCost(m: ShippingMethodInput, discountedSubtotal: number, freeShippingCode: boolean): number {
  if (freeShippingCode) return 0;
  if (m.freeThreshold != null && discountedSubtotal >= m.freeThreshold) return 0;
  return m.price;
}

export type Totals = {
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  vatTotal: number;
  vatBreakdown: { rate: number; amount: number }[];
  total: number;
};

/**
 * VAT: discount is spread proportionally over the lines; shipping VAT follows the
 * goods (proportional to the VAT rates in the order, as the Dutch tax authority prescribes
 * for mixed shipments).
 */
export function computeTotals(lines: PricedLine[], discount: number, shipping: number): Totals {
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const discountTotal = Math.min(discount, subtotal);
  const byRate = new Map<number, number>();
  for (const l of lines) byRate.set(l.vatRate, (byRate.get(l.vatRate) ?? 0) + l.unitPrice * l.quantity);

  const goodsAfterDiscount = subtotal - discountTotal;
  const breakdown = new Map<number, number>();
  for (const [rate, gross] of byRate) {
    const share = subtotal > 0 ? gross / subtotal : 0;
    const netGross = gross - Math.round(discountTotal * share);
    const shipShare = Math.round(shipping * share);
    breakdown.set(rate, vatFromGross(netGross + shipShare, rate));
  }
  if (lines.length === 0 && shipping > 0) breakdown.set(9, vatFromGross(shipping, 9));

  const vatBreakdown = [...breakdown.entries()]
    .filter(([, a]) => a > 0)
    .sort((a, b) => a[0] - b[0])
    .map(([rate, amount]) => ({ rate, amount }));
  const vatTotal = vatBreakdown.reduce((s, v) => s + v.amount, 0);
  return { subtotal, discountTotal, shippingTotal: shipping, vatTotal, vatBreakdown, total: goodsAfterDiscount + shipping };
}

export function effectiveUnitPrice(p: { price: number | null; salePrice: number | null }): number | null {
  if (p.price == null) return null;
  if (p.salePrice != null && p.salePrice > 0 && p.salePrice < p.price) return p.salePrice;
  return p.price;
}

/** Zone matching: country must be listed; optional postal prefixes narrow it further. */
export function zoneMatches(
  zone: { countries: string[]; postalPrefixes: string[]; isActive: boolean },
  country: string,
  postalCode: string,
): boolean {
  if (!zone.isActive) return false;
  if (!zone.countries.map((c) => c.toUpperCase()).includes(country.toUpperCase())) return false;
  if (zone.postalPrefixes.length === 0) return true;
  const pc = postalCode.replace(/\s+/g, "").toUpperCase();
  return zone.postalPrefixes.some((p) => pc.startsWith(p.replace(/\s+/g, "").toUpperCase()));
}
