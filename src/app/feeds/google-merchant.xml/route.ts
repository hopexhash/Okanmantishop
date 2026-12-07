import { and, asc, eq, inArray, isNotNull } from "drizzle-orm";
import { db, schema } from "@/db";
import { getBaseSettings } from "@/lib/settings";
import { buildMerchantFeed, type FeedItem } from "@/lib/merchant-feed";
import { getPublicShippingOptions } from "@/lib/shipping-public";
import { gtinFields } from "@/lib/structured-data";
import { markdownToText } from "@/lib/seo-text";
import { absoluteUrl } from "@/lib/url";

/**
 * Google Merchant Center feed (Dutch, the shop's main market): /feeds/google-merchant.xml
 *
 * The feed MUST match the site: same price, availability, title and images as the (Dutch)
 * product page, otherwise Merchant Center disapproves the items or suspends the account. So it
 * lists ONLY active products with a real price (no "price coming soon" items) and only sends
 * shipping when shipping methods are configured in Admin → Verzending. With no priced products it
 * returns a valid, empty feed.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const P = schema.products;
  const [s, products] = await Promise.all([
    getBaseSettings(),
    db.query.products.findMany({
      where: and(eq(P.status, "active"), isNotNull(P.price)),
      orderBy: [asc(P.sortOrder), asc(P.name)],
      with: { images: { orderBy: (i, { asc }) => [asc(i.sortOrder), asc(i.id)] }, category: true },
    }),
  ]);
  const priced = products.filter((p) => p.price != null && p.price > 0);
  const shipping = new Map(await Promise.all(priced.map(async (p) => [p.id, await getPublicShippingOptions(p.temperature, p.id)] as const)));

  const items: FeedItem[] = priced.map((p) => {
    const g = gtinFields(p.barcode);
    return {
      id: p.sku || `okan-${p.id}`,
      title: [p.name, p.packageSize].filter(Boolean).join(" – "),
      description: markdownToText([p.shortDescription, p.description].filter(Boolean).join("\n\n")) || p.name,
      link: absoluteUrl(`/product/${p.slug}`),
      images: p.images.map((i) => absoluteUrl(i.url)),
      price: p.price!,
      salePrice: p.salePrice,
      inStock: !p.trackStock || p.stockQuantity > 0,
      brand: s.business.name,
      gtin: g.gtin13 ?? g.gtin ?? null,
      productType: p.category?.name ?? null,
      weightGrams: p.weightGrams,
      shipping: shipping.get(p.id) ?? [],
    };
  });

  const xml = buildMerchantFeed({ title: s.business.name, link: absoluteUrl("/"), description: s.seo.defaultDescription }, items);
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=900", "X-Robots-Tag": "noindex" },
  });
}
