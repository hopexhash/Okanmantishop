import { afterEach, describe, expect, it } from "vitest";
import { configureTracking, itemsValue, toItem, track } from "@/lib/track";

type W = { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; __omTrack?: unknown };
const g = globalThis as unknown as { window?: W };

afterEach(() => {
  delete g.window;
});

describe("track()", () => {
  it("is a no-op on the server (no window) and never throws", () => {
    expect(g.window).toBeUndefined();
    expect(track("view_item", { items: [] })).toBe("skipped");
    expect(() => configureTracking({ gtag: true, gtm: true })).not.toThrow();
  });

  it("does nothing when tracking is disabled (no IDs / no consent)", () => {
    g.window = { dataLayer: [] };
    configureTracking(null);
    expect(track("add_to_cart", { value: 1 })).toBe("skipped");
    expect(g.window.dataLayer).toEqual([]);
  });

  it("queues events until consent is known and drops them when tracking turns out to be off", () => {
    g.window = { dataLayer: [] };
    expect(track("view_item", { value: 2 })).toBe("queued");
    configureTracking(null);
    expect(g.window.dataLayer).toEqual([]);
  });

  it("flushes queued events and calls gtag once enabled; onSent fires only when sent", () => {
    const calls: unknown[][] = [];
    g.window = { dataLayer: [], gtag: (...a: unknown[]) => calls.push(a) };
    let sent = 0;
    track("purchase", { transaction_id: "OK-1", value: 10, currency: "EUR" }, { onSent: () => sent++ });
    expect(sent).toBe(0);
    configureTracking({ gtag: true, gtm: false, adsSendTo: "AW-123456789/abcDEF" });
    expect(sent).toBe(1);
    expect(calls[0]).toEqual(["event", "purchase", { transaction_id: "OK-1", value: 10, currency: "EUR" }]);
    expect(calls[1]).toEqual(["event", "conversion", { send_to: "AW-123456789/abcDEF", value: 10, currency: "EUR", transaction_id: "OK-1" }]);
  });

  it("pushes GA4 ecommerce format to dataLayer for GTM", () => {
    g.window = { dataLayer: [] };
    configureTracking({ gtag: false, gtm: true });
    expect(track("add_to_cart", { currency: "EUR", items: [] })).toBe("sent");
    expect(track("click_phone", { link_location: "/" })).toBe("sent");
    expect(g.window.dataLayer).toEqual([
      { ecommerce: null },
      { event: "add_to_cart", ecommerce: { currency: "EUR", items: [] } },
      { event: "click_phone", link_location: "/" },
    ]);
  });

  it("swallows errors from a broken gtag", () => {
    g.window = { gtag: () => { throw new Error("boom"); } };
    configureTracking({ gtag: true, gtm: false });
    expect(track("view_cart")).toBe("skipped");
  });
});

describe("toItem()", () => {
  it("prefers sku, converts cents to euros and omits unknown price", () => {
    expect(toItem({ sku: "MANTI-1", slug: "manti", name: "Mantı", category: "Mantı", priceCents: 899, quantity: 2 })).toEqual({
      item_id: "MANTI-1",
      item_name: "Mantı",
      item_category: "Mantı",
      price: 8.99,
      quantity: 2,
    });
    expect(toItem({ slug: "hingel", name: "Hingel", priceCents: null })).toEqual({ item_id: "hingel", item_name: "Hingel" });
    expect(itemsValue([{ item_id: "a", item_name: "a", price: 8.99, quantity: 3 }])).toBe(26.97);
  });
});
