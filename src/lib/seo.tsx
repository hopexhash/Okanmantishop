import type { SiteSettings } from "./settings";
import { absoluteUrl, appUrl } from "./url";

export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped cannot break out of the script element.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function organizationJsonLd(s: SiteSettings) {
  const sameAs = [s.social.facebook, s.social.instagram, s.social.tiktok, s.social.youtube].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${appUrl()}/#organization`,
    name: s.business.name,
    url: appUrl(),
    logo: absoluteUrl("/brand/okan-foods-logo.svg"),
    email: s.business.email || undefined,
    telephone: s.business.phone || undefined,
    foundingDate: s.business.foundedYear || undefined,
    slogan: s.business.tagline || undefined,
    address: s.business.city
      ? { "@type": "PostalAddress", addressLocality: s.business.city, addressCountry: "NL" }
      : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

export function productJsonLd(p: {
  name: string;
  slug: string;
  description: string | null;
  sku: string | null;
  barcode: string | null;
  images: string[];
  price: number | null;
  inStock: boolean;
  brand: string;
  category?: string | null;
  rating: { average: number; count: number } | null;
  weightGrams: number | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description ?? undefined,
    sku: p.sku ?? undefined,
    gtin13: p.barcode && /^\d{13}$/.test(p.barcode) ? p.barcode : undefined,
    image: p.images.map((i) => absoluteUrl(i)),
    brand: { "@type": "Brand", name: p.brand },
    category: p.category ?? undefined,
    weight: p.weightGrams ? { "@type": "QuantitativeValue", value: p.weightGrams, unitCode: "GRM" } : undefined,
    url: absoluteUrl(`/product/${p.slug}`),
    // Offers only when a real price exists; ratings only from genuine approved reviews.
    offers:
      p.price != null
        ? {
            "@type": "Offer",
            priceCurrency: "EUR",
            price: (p.price / 100).toFixed(2),
            availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            url: absoluteUrl(`/product/${p.slug}`),
            itemCondition: "https://schema.org/NewCondition",
          }
        : undefined,
    aggregateRating:
      p.rating && p.rating.count > 0
        ? { "@type": "AggregateRating", ratingValue: p.rating.average, reviewCount: p.rating.count }
        : undefined,
  };
}
