/**
 * schema.org JSON-LD builders (pure: no server APIs, unit-tested). Rendered with <JsonLd> from seo.tsx.
 *
 * Rules (Google structured-data guidelines; never mark up what isn't true or visible):
 * - Product `offers` only when a real price exists; shipping/returns only when configured.
 * - `aggregateRating` only from genuine, approved reviews.
 * - FAQPage only where the questions and answers are visible on the page.
 */
import type { Locale } from "@/i18n/config";
import { HREFLANG, localizePath } from "@/i18n/routing";
import { absoluteUrl, appUrl } from "./url";

const CONTEXT = "https://schema.org";
/** The company traded as "Okan Mantı" (okanmanti.nl) before it became Okan Foods. */
export const FORMER_BRAND_NAME = "Okan Mantı";

export const orgId = () => `${appUrl()}/#organization`;
export const websiteId = () => `${appUrl()}/#website`;

type OrgSettings = {
  business: { name: string; email: string; phone: string; foundedYear: string; tagline: string; city: string };
  social: { facebook: string; instagram: string; tiktok: string; youtube: string };
};

export function organizationJsonLd(s: OrgSettings) {
  const sameAs = [s.social.facebook, s.social.instagram, s.social.tiktok, s.social.youtube].filter(Boolean);
  return {
    "@context": CONTEXT,
    "@type": "Organization",
    "@id": orgId(),
    name: s.business.name,
    alternateName: s.business.name !== FORMER_BRAND_NAME ? FORMER_BRAND_NAME : undefined,
    url: appUrl(),
    logo: absoluteUrl("/brand/okan-foods-logo.svg"),
    email: s.business.email || undefined,
    telephone: s.business.phone || undefined,
    foundingDate: s.business.foundedYear || undefined,
    slogan: s.business.tagline || undefined,
    address: s.business.city ? { "@type": "PostalAddress", addressLocality: s.business.city, addressCountry: "NL" } : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
  };
}

/** Sitewide WebSite node with a sitelinks search box pointing at the localized search page. */
export function websiteJsonLd(s: { business: { name: string }; seo: { defaultDescription: string } }, locale: Locale) {
  return {
    "@context": CONTEXT,
    "@type": "WebSite",
    "@id": websiteId(),
    url: absoluteUrl(localizePath("/", locale)),
    name: s.business.name,
    alternateName: s.business.name !== FORMER_BRAND_NAME ? FORMER_BRAND_NAME : undefined,
    description: s.seo.defaultDescription || undefined,
    inLanguage: HREFLANG[locale],
    publisher: { "@id": orgId() },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${absoluteUrl(localizePath("/zoeken", locale))}?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

/** `items[].path` must be the PUBLIC path in the page's language (use localizePath). */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

/** One active shipping method that can carry the product (from the shipping tables). */
export type ShippingOption = { name: string; price: number; countries: string[]; postalPrefixes?: string[] };

export type ProductLdInput = {
  name: string;
  slug: string;
  /** Absolute public URL of the product in the current language. */
  url: string;
  description: string | null;
  sku: string | null;
  barcode: string | null;
  images: string[];
  /** Effective price in cents; null = no price configured → no offers. */
  price: number | null;
  inStock: boolean;
  brand: string;
  category?: string | null;
  rating: { average: number; count: number } | null;
  weightGrams: number | null;
  variants?: { name: string; sku: string | null; price: number | null; inStock: boolean; weightGrams: number | null }[];
  /** Only real, active shipping methods; omitted/empty = no shippingDetails. */
  shipping?: ShippingOption[];
};

/** GTIN by length (8, 12, 13 or 14 digits); 13 digits → gtin13. */
export function gtinFields(barcode: string | null | undefined): { gtin13?: string; gtin?: string } {
  const b = barcode?.replace(/\s+/g, "");
  if (!b || !/^\d+$/.test(b)) return {};
  if (b.length === 13) return { gtin13: b };
  if ([8, 12, 14].includes(b.length)) return { gtin: b };
  return {};
}

const centsToPrice = (cents: number) => (cents / 100).toFixed(2);

function offerFor(price: number | null, inStock: boolean, url: string, shipping: ShippingOption[] | undefined) {
  if (price == null) return undefined;
  const ship = (shipping ?? []).filter((m) => m.countries.length > 0);
  return {
    "@type": "Offer",
    url,
    priceCurrency: "EUR",
    price: centsToPrice(price),
    availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@id": orgId() },
    shippingDetails: ship.length
      ? ship.map((m) => ({
          "@type": "OfferShippingDetails",
          shippingRate: { "@type": "MonetaryAmount", value: centsToPrice(m.price), currency: "EUR" },
          shippingDestination: m.countries.map((c) => ({
            "@type": "DefinedRegion",
            addressCountry: c.toUpperCase(),
            postalCodePrefix: m.postalPrefixes?.length ? m.postalPrefixes : undefined,
          })),
        }))
      : undefined,
  };
}

/** Product (or ProductGroup with hasVariant when the product has active variants). */
export function productJsonLd(p: ProductLdInput) {
  const images = p.images.map((i) => absoluteUrl(i));
  const brand = { "@type": "Brand", name: p.brand };
  const rating =
    p.rating && p.rating.count > 0 ? { "@type": "AggregateRating", ratingValue: p.rating.average, reviewCount: p.rating.count, bestRating: 5, worstRating: 1 } : undefined;
  const weight = (g: number | null) => (g ? { "@type": "QuantitativeValue", value: g, unitCode: "GRM" } : undefined);
  const common = {
    name: p.name,
    description: p.description || undefined,
    image: images.length ? images : undefined,
    brand,
    category: p.category || undefined,
    url: p.url,
    aggregateRating: rating,
  };

  if (p.variants && p.variants.length > 0) {
    const groupId = p.sku || p.slug;
    return {
      "@context": CONTEXT,
      "@type": "ProductGroup",
      "@id": `${p.url}#product`,
      ...common,
      productGroupID: groupId,
      variesBy: "https://schema.org/size",
      hasVariant: p.variants.map((v) => ({
        "@type": "Product",
        name: `${p.name} – ${v.name}`,
        sku: v.sku || undefined,
        size: v.name,
        image: images.length ? images[0] : undefined,
        weight: weight(v.weightGrams),
        offers: offerFor(v.price, v.inStock, p.url, p.shipping),
      })),
    };
  }

  return {
    "@context": CONTEXT,
    "@type": "Product",
    "@id": `${p.url}#product`,
    ...common,
    sku: p.sku || undefined,
    ...gtinFields(p.barcode),
    weight: weight(p.weightGrams),
    offers: offerFor(p.price, p.inStock, p.url, p.shipping),
  };
}

type PageBase = { url: string; name: string; description?: string | null; locale: Locale; dateModified?: Date | string | null };

function pageNode(type: string, p: PageBase) {
  return {
    "@context": CONTEXT,
    "@type": type,
    "@id": `${p.url}#webpage`,
    url: p.url,
    name: p.name,
    description: p.description || undefined,
    inLanguage: HREFLANG[p.locale],
    isPartOf: { "@id": websiteId() },
    publisher: { "@id": orgId() },
    dateModified: p.dateModified ? new Date(p.dateModified).toISOString() : undefined,
  };
}

/** WebPage / AboutPage / ContactPage for content pages. */
export function webPageJsonLd(type: "WebPage" | "AboutPage" | "ContactPage", p: PageBase) {
  return { ...pageNode(type, p), about: type === "WebPage" ? undefined : { "@id": orgId() } };
}

/** FAQPage: only for pages where every question and answer is visible. Answers are plain text. */
export function faqPageJsonLd(p: PageBase, faqs: { question: string; answer: string }[]) {
  return {
    ...pageNode("FAQPage", p),
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
}

/** CollectionPage + ItemList for product listings (/producten, categories). `items[].url` absolute. */
export function collectionPageJsonLd(p: PageBase, items: { name: string; url: string }[]) {
  return {
    ...pageNode("CollectionPage", p),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, url: it.url, name: it.name })),
    },
  };
}
