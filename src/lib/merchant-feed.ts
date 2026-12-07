/**
 * Google Merchant Center product feed (RSS 2.0 + g: namespace). Pure builder, unit-tested.
 *
 * IMPORTANT: the feed must match the website exactly (price, availability, title, images,
 * shipping); Merchant Center rejects or suspends items that differ from the landing page. That is
 * why only products with a real price are listed and shipping is only sent when it is configured.
 */
import type { ShippingOption } from "./structured-data";

export type FeedItem = {
  id: string;
  title: string;
  description: string;
  /** Absolute landing-page URL (Dutch canonical). */
  link: string;
  /** Absolute image URLs, first = main image. */
  images: string[];
  /** Regular price in cents (incl. VAT). Items without a price must not be passed. */
  price: number;
  salePrice?: number | null;
  inStock: boolean;
  brand: string;
  gtin?: string | null;
  productType?: string | null;
  weightGrams?: number | null;
  shipping?: ShippingOption[];
};

const esc = (s: string) =>
  s
    // Strip characters that are not allowed in XML 1.0.
    .replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "")
    .replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);

export const feedPrice = (cents: number) => `${(cents / 100).toFixed(2)} EUR`;

const tag = (name: string, value: string | null | undefined) => (value ? `<${name}>${esc(value)}</${name}>` : "");

function itemXml(i: FeedItem): string {
  const gtin = i.gtin && /^\d{8}$|^\d{12,14}$/.test(i.gtin) ? i.gtin : null;
  const onSale = i.salePrice != null && i.salePrice > 0 && i.salePrice < i.price;
  const parts = [
    tag("g:id", i.id),
    tag("g:title", i.title.slice(0, 150)),
    tag("g:description", i.description.slice(0, 5000)),
    tag("g:link", i.link),
    tag("g:image_link", i.images[0]),
    ...i.images.slice(1, 11).map((u) => tag("g:additional_image_link", u)),
    tag("g:availability", i.inStock ? "in_stock" : "out_of_stock"),
    tag("g:price", feedPrice(i.price)),
    onSale ? tag("g:sale_price", feedPrice(i.salePrice!)) : "",
    tag("g:brand", i.brand),
    gtin ? tag("g:gtin", gtin) : tag("g:identifier_exists", "no"),
    tag("g:condition", "new"),
    tag("g:product_type", i.productType),
    i.weightGrams ? tag("g:shipping_weight", `${i.weightGrams} g`) : "",
    ...(i.shipping ?? []).flatMap((m) =>
      m.countries.flatMap((country) => {
        const prefixes = m.postalPrefixes?.length ? m.postalPrefixes : [null];
        return prefixes.map(
          (pc) =>
            `<g:shipping>${tag("g:country", country.toUpperCase())}${pc ? tag("g:postal_code", `${pc}*`) : ""}${tag("g:service", m.name)}${tag("g:price", feedPrice(m.price))}</g:shipping>`,
        );
      }),
    ),
  ].filter(Boolean);
  return `<item>${parts.join("")}</item>`;
}

export function buildMerchantFeed(channel: { title: string; link: string; description: string }, items: FeedItem[]): string {
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">`,
    `<channel>`,
    tag("title", channel.title),
    tag("link", channel.link),
    tag("description", channel.description),
    ...items.map(itemXml),
    `</channel>`,
    `</rss>`,
    "",
  ].join("\n");
}
