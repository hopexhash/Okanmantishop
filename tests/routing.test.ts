import { describe, expect, it } from "vitest";
import { alternatesFor, localizePath, parsePath } from "@/i18n/routing";

describe("localized routing", () => {
  it("keeps Dutch at the root", () => {
    expect(localizePath("/producten", "nl")).toBe("/producten");
    expect(parsePath("/over-ons")).toEqual({ locale: "nl", internal: "/over-ons" });
  });
  it("translates static segments and prefixes the language", () => {
    expect(localizePath("/", "en")).toBe("/en");
    expect(localizePath("/producten?sort=prijs", "en")).toBe("/en/products?sort=prijs");
    expect(localizePath("/over-ons", "tr")).toBe("/tr/hakkimizda");
    expect(localizePath("/account/adressen/nieuw", "en")).toBe("/en/account/addresses/new");
  });
  it("never translates slugs", () => {
    expect(localizePath("/product/kayseri-mantisi", "tr")).toBe("/tr/urun/kayseri-mantisi");
    expect(localizePath("/categorie/manti", "en")).toBe("/en/category/manti");
    expect(localizePath("/blog/contact", "en")).toBe("/en/blog/contact");
  });
  it("round-trips", () => {
    for (const p of ["/", "/producten", "/product/kayseri-mantisi", "/categorie/manti", "/account/inloggen", "/veelgestelde-vragen", "/bestelling/abc123"]) {
      for (const l of ["en", "tr"] as const) expect(parsePath(localizePath(p, l).split("?")[0])).toEqual({ locale: l, internal: p });
    }
  });
  it("leaves admin, api and already-localized paths alone", () => {
    expect(localizePath("/admin/login", "en")).toBe("/admin/login");
    expect(localizePath("/api/search", "tr")).toBe("/api/search");
    expect(localizePath("/en/products", "en")).toBe("/en/products");
    expect(localizePath("https://wa.me/31", "en")).toBe("https://wa.me/31");
  });
  it("lists all language versions", () => {
    expect(alternatesFor("/contact")).toEqual({ nl: "/contact", en: "/en/contact", tr: "/tr/iletisim" });
  });
});
