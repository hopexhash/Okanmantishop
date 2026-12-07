/** JSON-LD rendering; the (pure, tested) builders live in structured-data.ts. */
export {
  organizationJsonLd,
  websiteJsonLd,
  breadcrumbJsonLd,
  productJsonLd,
  webPageJsonLd,
  faqPageJsonLd,
  collectionPageJsonLd,
  gtinFields,
  FORMER_BRAND_NAME,
  type ProductLdInput,
  type ShippingOption,
} from "./structured-data";

export function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped cannot break out of the script element.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
