import { describe, expect, it } from "vitest";
import {
  computeTotals,
  discountAmount,
  effectiveUnitPrice,
  methodEligibility,
  shippingCost,
  validateDiscount,
  zoneMatches,
  type DiscountInput,
  type PricedLine,
  type ShippingMethodInput,
} from "@/lib/pricing";

const line = (o: Partial<PricedLine> = {}): PricedLine => ({ productId: 1, name: "Mantı", unitPrice: 1000, quantity: 2, vatRate: 9, temperature: "frozen", ...o });
const disc = (o: Partial<DiscountInput> = {}): DiscountInput => ({ code: "X", type: "percentage", value: 10, minOrderValue: null, usageLimit: null, usageCount: 0, startsAt: null, expiresAt: null, isActive: true, ...o });
const method = (o: Partial<ShippingMethodInput> = {}): ShippingMethodInput => ({ id: 1, name: "Bezorging", price: 695, freeThreshold: null, minOrderValue: null, supportsAmbient: true, supportsChilled: false, supportsFrozen: true, isActive: true, ...o });

describe("validateDiscount", () => {
  const now = new Date("2026-06-01T12:00:00Z");
  it("accepts an active code", () => expect(validateDiscount(disc(), 1000, now).ok).toBe(true));
  it("rejects inactive", () => expect(validateDiscount(disc({ isActive: false }), 1000, now).ok).toBe(false));
  it("rejects expired", () => expect(validateDiscount(disc({ expiresAt: new Date("2026-05-01") }), 1000, now).ok).toBe(false));
  it("rejects not yet started", () => expect(validateDiscount(disc({ startsAt: new Date("2026-07-01") }), 1000, now).ok).toBe(false));
  it("rejects when usage limit reached", () => expect(validateDiscount(disc({ usageLimit: 5, usageCount: 5 }), 1000, now).ok).toBe(false));
  it("enforces minimum order value", () => {
    expect(validateDiscount(disc({ minOrderValue: 2500 }), 2000, now).ok).toBe(false);
    expect(validateDiscount(disc({ minOrderValue: 2500 }), 2500, now).ok).toBe(true);
  });
});

describe("discountAmount", () => {
  it("percentage rounds to cents", () => expect(discountAmount(disc({ value: 15 }), 1999)).toBe(300));
  it("percentage capped at 100%", () => expect(discountAmount(disc({ value: 150 }), 1000)).toBe(1000));
  it("fixed never exceeds subtotal", () => expect(discountAmount(disc({ type: "fixed", value: 5000 }), 1200)).toBe(1200));
  it("free shipping gives no goods discount", () => expect(discountAmount(disc({ type: "free_shipping" }), 1200)).toBe(0));
});

describe("shipping", () => {
  it("charges the method price", () => expect(shippingCost(method(), 2000, false)).toBe(695));
  it("is free above the threshold", () => expect(shippingCost(method({ freeThreshold: 5000 }), 5000, false)).toBe(0));
  it("is free with a free-shipping code", () => expect(shippingCost(method(), 100, true)).toBe(0));
  it("blocks frozen products on non-frozen methods", () => {
    const r = methodEligibility(method({ supportsFrozen: false }), [line()], 2000);
    expect(r.ok).toBe(false);
  });
  it("allows frozen products on frozen methods", () => expect(methodEligibility(method(), [line()], 2000).ok).toBe(true));
  it("respects product restrictions", () => expect(methodEligibility(method({ restrictedProductIds: [1] }), [line()], 2000).ok).toBe(false));
  it("respects minimum order value", () => expect(methodEligibility(method({ minOrderValue: 3000 }), [line()], 2000).ok).toBe(false));
  it("rejects inactive methods", () => expect(methodEligibility(method({ isActive: false }), [line()], 2000).ok).toBe(false));
});

describe("computeTotals", () => {
  it("computes VAT-inclusive totals", () => {
    const t = computeTotals([line()], 0, 0);
    expect(t.subtotal).toBe(2000);
    expect(t.total).toBe(2000);
    expect(t.vatTotal).toBe(165); // 2000 * 9/109
  });
  it("applies discount before VAT and adds shipping", () => {
    const t = computeTotals([line()], 200, 695);
    expect(t.total).toBe(2000 - 200 + 695);
    expect(t.vatTotal).toBe(Math.round(((1800 + 695) * 9) / 109));
  });
  it("splits VAT across mixed rates", () => {
    const t = computeTotals([line({ vatRate: 9, unitPrice: 1090, quantity: 1 }), line({ productId: 2, vatRate: 21, unitPrice: 1210, quantity: 1 })], 0, 0);
    expect(t.vatBreakdown).toEqual([{ rate: 9, amount: 90 }, { rate: 21, amount: 210 }]);
  });
  it("never discounts more than the subtotal", () => expect(computeTotals([line()], 99999, 0).total).toBe(0));
});

describe("effectiveUnitPrice", () => {
  it("returns null when no price is set (not purchasable)", () => expect(effectiveUnitPrice({ price: null, salePrice: 500 })).toBeNull());
  it("uses a lower sale price", () => expect(effectiveUnitPrice({ price: 1000, salePrice: 800 })).toBe(800));
  it("ignores an invalid sale price", () => expect(effectiveUnitPrice({ price: 1000, salePrice: 1200 })).toBe(1000));
});

describe("zoneMatches", () => {
  const z = { countries: ["NL"], postalPrefixes: ["10", "11"], isActive: true };
  it("matches by postal prefix", () => expect(zoneMatches(z, "NL", "1011 AB")).toBe(true));
  it("rejects other postal areas", () => expect(zoneMatches(z, "NL", "3011AB")).toBe(false));
  it("rejects other countries", () => expect(zoneMatches(z, "BE", "1000")).toBe(false));
  it("whole country when no prefixes", () => expect(zoneMatches({ ...z, postalPrefixes: [] }, "nl", "9999ZZ")).toBe(true));
  it("rejects inactive zones", () => expect(zoneMatches({ ...z, isActive: false }, "NL", "1011AB")).toBe(false));
});
