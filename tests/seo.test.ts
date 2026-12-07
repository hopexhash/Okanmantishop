import { describe, expect, it } from "vitest";
import { brandedTitle, fullTitle, markdownToText, trimDescription } from "@/lib/seo-text";
import {
  breadcrumbJsonLd,
  collectionPageJsonLd,
  faqPageJsonLd,
  gtinFields,
  organizationJsonLd,
  productJsonLd,
  websiteJsonLd,
  type ProductLdInput,
} from "@/lib/structured-data";
import { localizedEntries, robotsDisallow, robotsRules, allLanguagePaths, latest } from "@/lib/crawl";
import { buildMerchantFeed, feedPrice } from "@/lib/merchant-feed";
import { renderMarkdown } from "@/lib/markdown";
import { appUrl } from "@/lib/url";
import seoDict from "@/i18n/dict/seo";

const base = appUrl();

describe("trimDescription", () => {
  it("keeps short text and strips markdown", () => {
    expect(trimDescription("**Kayseri** [mantı](/product/x) met *yoghurt*")).toBe("Kayseri mantı met yoghurt");
  });
  it("cuts long text at a word boundary with an ellipsis, within the limit", () => {
    const long = "Authentieke Turkse mantı uit Kayseri ".repeat(10);
    const out = trimDescription(long, 155);
    expect(out.length).toBeLessThanOrEqual(155);
    expect(out.endsWith("…")).toBe(true);
    expect(long.startsWith(out.slice(0, -1))).toBe(true);
    expect(out.slice(0, -1)).not.toMatch(/\s$/);
  });
  it("returns empty string for empty input", () => {
    expect(trimDescription(null)).toBe("");
    expect(trimDescription("   ")).toBe("");
  });
  it("flattens headings, lists and quotes", () => {
    expect(markdownToText("## Kop\n- een\n- twee\n> citaat")).toBe("Kop een twee citaat");
  });
});

describe("titles", () => {
  it("never repeats the brand", () => {
    expect(brandedTitle("Over ons — Okan Foods, sinds 2019", "Okan Foods")).toEqual({ absolute: "Over ons — Okan Foods, sinds 2019" });
    expect(brandedTitle("Kayseri mantısı kopen", "Okan Foods")).toBe("Kayseri mantısı kopen");
    expect(fullTitle("Kayseri mantısı kopen", "%s | Okan Foods")).toBe("Kayseri mantısı kopen | Okan Foods");
    expect(fullTitle({ absolute: "X | Okan Foods" }, "%s | Okan Foods")).toBe("X | Okan Foods");
  });
  it("seo dictionary has identical keys in every language and sensible lengths", () => {
    const keys = Object.keys(seoDict.nl).sort();
    expect(Object.keys(seoDict.en).sort()).toEqual(keys);
    expect(Object.keys(seoDict.tr).sort()).toEqual(keys);
    for (const l of ["nl", "en", "tr"] as const)
      for (const [k, v] of Object.entries(seoDict[l])) {
        if (k.endsWith("Description") && !v.includes("{")) expect(v.length, `${l}.${k}`).toBeLessThanOrEqual(160);
        if (k.endsWith("Title")) expect(fullTitle(brandedTitle(v, "Okan Foods"), "%s | Okan Foods").length, `${l}.${k}`).toBeLessThanOrEqual(70);
      }
  });
});

const product: ProductLdInput = {
  name: "Kayseri Mantısı",
  slug: "kayseri-mantisi",
  url: `${base}/en/product/kayseri-mantisi`,
  description: "Turkish dumplings",
  sku: null,
  barcode: null,
  images: ["/images/products/kayseri-mantisi-1.jpg"],
  price: null,
  inStock: true,
  brand: "Okan Foods",
  category: "Mantı",
  rating: null,
  weightGrams: 500,
};

describe("productJsonLd", () => {
  it("has no offers, shipping or rating without a price / reviews", () => {
    const ld = productJsonLd(product) as Record<string, unknown>;
    expect(ld["@type"]).toBe("Product");
    expect(ld.offers).toBeUndefined();
    expect(ld.aggregateRating).toBeUndefined();
    expect(ld.url).toBe(`${base}/en/product/kayseri-mantisi`);
    expect(ld.image).toEqual([`${base}/images/products/kayseri-mantisi-1.jpg`]);
    expect(ld.brand).toEqual({ "@type": "Brand", name: "Okan Foods" });
    expect(JSON.stringify(ld)).not.toContain("shippingDetails");
  });
  it("adds an offer only with a real price; shipping only when configured", () => {
    const ld = productJsonLd({ ...product, price: 1295 }) as { offers: Record<string, unknown> };
    expect(ld.offers).toMatchObject({ "@type": "Offer", price: "12.95", priceCurrency: "EUR", availability: "https://schema.org/InStock" });
    expect(ld.offers.shippingDetails).toBeUndefined();
    const withShip = productJsonLd({ ...product, price: 1295, shipping: [{ name: "Diepvries", price: 695, countries: ["nl"] }] }) as { offers: { shippingDetails: unknown[] } };
    expect(withShip.offers.shippingDetails).toEqual([
      {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: "6.95", currency: "EUR" },
        shippingDestination: [{ "@type": "DefinedRegion", addressCountry: "NL", postalCodePrefix: undefined }],
      },
    ]);
  });
  it("uses gtin13 for 13-digit barcodes and ignores invalid ones", () => {
    expect(gtinFields("8712345678906")).toEqual({ gtin13: "8712345678906" });
    expect(gtinFields("12345")).toEqual({});
    expect(gtinFields("abc")).toEqual({});
    expect((productJsonLd({ ...product, barcode: "8712345678906" }) as Record<string, unknown>).gtin13).toBe("8712345678906");
  });
  it("includes rating only from genuine reviews", () => {
    expect((productJsonLd({ ...product, rating: { average: 4.5, count: 0 } }) as Record<string, unknown>).aggregateRating).toBeUndefined();
    expect((productJsonLd({ ...product, rating: { average: 4.5, count: 3 } }) as Record<string, unknown>).aggregateRating).toMatchObject({ ratingValue: 4.5, reviewCount: 3 });
  });
  it("becomes a ProductGroup with hasVariant when variants exist", () => {
    const ld = productJsonLd({
      ...product,
      variants: [
        { name: "500 g", sku: "KM-500", price: 695, inStock: true, weightGrams: 500 },
        { name: "1 kg", sku: "KM-1000", price: null, inStock: true, weightGrams: 1000 },
      ],
    }) as { "@type": string; hasVariant: { offers?: unknown; size: string }[]; productGroupID: string };
    expect(ld["@type"]).toBe("ProductGroup");
    expect(ld.productGroupID).toBe("kayseri-mantisi");
    expect(ld.hasVariant).toHaveLength(2);
    expect(ld.hasVariant[0].offers).toBeDefined();
    expect(ld.hasVariant[1].offers).toBeUndefined();
  });
});

describe("site structured data", () => {
  const settings = {
    business: { name: "Okan Foods", email: "info@x.nl", phone: "", foundedYear: "2019", tagline: "", city: "Amsterdam" },
    social: { facebook: "", instagram: "https://instagram.com/x", tiktok: "", youtube: "" },
    seo: { defaultDescription: "Turkse producten" },
  };
  it("Organization keeps its @id and the former brand name", () => {
    const org = organizationJsonLd(settings);
    expect(org["@id"]).toBe(`${base}/#organization`);
    expect(org.alternateName).toBe("Okan Mantı");
  });
  it("WebSite has a localized SearchAction", () => {
    const ws = websiteJsonLd(settings, "tr");
    expect(ws["@id"]).toBe(`${base}/#website`);
    expect(ws.inLanguage).toBe("tr");
    expect(ws.url).toBe(`${base}/tr`);
    expect(ws.publisher).toEqual({ "@id": `${base}/#organization` });
    expect(ws.potentialAction.target.urlTemplate).toBe(`${base}/tr/arama?q={search_term_string}`);
    expect(ws.potentialAction["query-input"]).toBe("required name=search_term_string");
  });
  it("BreadcrumbList and ItemList have positions and absolute URLs", () => {
    const bc = breadcrumbJsonLd([{ name: "Home", path: "/en" }, { name: "Products", path: "/en/products" }]);
    expect(bc.itemListElement[1]).toEqual({ "@type": "ListItem", position: 2, name: "Products", item: `${base}/en/products` });
    const cp = collectionPageJsonLd({ url: `${base}/producten`, name: "Alle producten", locale: "nl" }, [{ name: "A", url: `${base}/product/a` }]);
    expect(cp["@type"]).toBe("CollectionPage");
    expect(cp.mainEntity).toMatchObject({ "@type": "ItemList", numberOfItems: 1, itemListElement: [{ position: 1, url: `${base}/product/a` }] });
  });
  it("FAQPage carries every question with an answer", () => {
    const f = faqPageJsonLd({ url: `${base}/veelgestelde-vragen`, name: "FAQ", locale: "nl" }, [{ question: "Helal?", answer: "Ja." }]);
    expect(f["@type"]).toBe("FAQPage");
    expect(f.mainEntity[0]).toEqual({ "@type": "Question", name: "Helal?", acceptedAnswer: { "@type": "Answer", text: "Ja." } });
  });
});

describe("sitemap & robots helpers", () => {
  it("emits one entry per language with a complete hreflang map", () => {
    const entries = localizedEntries(allLanguagePaths("/producten"), { priority: 0.9 });
    expect(entries.map((e) => e.url)).toEqual([`${base}/producten`, `${base}/en/products`, `${base}/tr/urunler`]);
    for (const e of entries)
      expect(e.alternates?.languages).toEqual({ nl: `${base}/producten`, en: `${base}/en/products`, tr: `${base}/tr/urunler`, "x-default": `${base}/producten` });
  });
  it("only lists languages that exist (articles)", () => {
    const entries = localizedEntries({ en: "/en/blog/what-is-manti" });
    expect(entries).toHaveLength(1);
    expect(entries[0].alternates?.languages).toEqual({ en: `${base}/en/blog/what-is-manti` });
  });
  it("latest() picks the newest date", () => {
    expect(latest(null, "2026-01-01", new Date("2026-03-01"))?.toISOString()).toBe("2026-03-01T00:00:00.000Z");
    expect(latest()).toBeNull();
  });
  it("disallows private pages in every language, never assets", () => {
    const d = robotsDisallow();
    for (const p of ["/admin", "/api", "/account", "/en/account", "/tr/hesap", "/winkelwagen", "/en/cart", "/tr/sepet", "/afrekenen", "/en/checkout", "/tr/odeme", "/zoeken", "/en/search", "/tr/arama", "/nieuwsbrief/afmelden", "/en/newsletter/unsubscribe", "/tr/bulten/abonelikten-cik", "/verlanglijst", "/en/wishlist", "/tr/istek-listesi", "/bestelling", "/en/order", "/tr/siparis"])
      expect(d).toContain(p);
    expect(d.some((p) => p.startsWith("/_next") || p.startsWith("/images"))).toBe(false);
  });
  it("blocks everything on preview hosts and references the sitemap otherwise", () => {
    expect(robotsRules({ preview: true, sitemapUrl: "s", host: "h" })).toEqual({ rules: [{ userAgent: "*", disallow: "/" }] });
    const prod = robotsRules({ preview: false, sitemapUrl: "https://www.okanfoods.nl/sitemap.xml", host: "https://www.okanfoods.nl" });
    expect(prod.sitemap).toBe("https://www.okanfoods.nl/sitemap.xml");
    expect(prod.rules).toMatchObject([{ userAgent: "*", allow: "/" }]);
  });
});

describe("merchant feed", () => {
  it("is a valid empty feed without priced products", () => {
    const xml = buildMerchantFeed({ title: "Okan Foods", link: "https://www.okanfoods.nl/", description: "Turkse & mantı" }, []);
    expect(xml).toContain('<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">');
    expect(xml).toContain("<description>Turkse &amp; mantı</description>");
    expect(xml).not.toContain("<item>");
  });
  it("formats items like Google expects", () => {
    expect(feedPrice(1295)).toBe("12.95 EUR");
    const xml = buildMerchantFeed({ title: "t", link: "l", description: "d" }, [
      { id: "1", title: "Kayseri <Mantısı>", description: "d", link: "https://x/product/a", images: ["https://x/1.jpg", "https://x/2.jpg"], price: 1295, salePrice: 995, inStock: false, brand: "Okan Foods" },
    ]);
    expect(xml).toContain("<g:title>Kayseri &lt;Mantısı&gt;</g:title>");
    expect(xml).toContain("<g:price>12.95 EUR</g:price>");
    expect(xml).toContain("<g:sale_price>9.95 EUR</g:sale_price>");
    expect(xml).toContain("<g:availability>out_of_stock</g:availability>");
    expect(xml).toContain("<g:identifier_exists>no</g:identifier_exists>");
    expect(xml).toContain("<g:additional_image_link>https://x/2.jpg</g:additional_image_link>");
    expect(xml).toContain("<g:condition>new</g:condition>");
    expect(xml).not.toContain("<g:shipping>");
  });
});

describe("markdown heading outline", () => {
  it("promotes the top heading to h2 and keeps the old look via a class", () => {
    const html = renderMarkdown("## Bezorggebied\ntekst\n### Detail");
    expect(html).toContain('<h2 class="md-h3">Bezorggebied</h2>');
    expect(html).toContain('<h3 class="md-h4">Detail</h3>');
    expect(renderMarkdown("# Kop")).toBe("<h2>Kop</h2>");
  });
});
