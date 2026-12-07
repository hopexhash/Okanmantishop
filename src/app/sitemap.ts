import type { MetadataRoute } from "next";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { ARTICLES, articlePaths } from "@/content/blog";
import { CONTENT_PAGE_SLUGS } from "@/lib/content-pages";
import { allLanguagePaths, latest, localizedEntries } from "@/lib/crawl";

export const dynamic = "force-dynamic";

/**
 * Every indexable URL in every language, each with its hreflang alternates (+ x-default).
 * Not listed: noindex pages (account, cart, checkout, order, search, wishlist, newsletter
 * unsubscribe), draft content pages, inactive/empty categories, admin and API.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const P = schema.products;
  const C = schema.categories;
  const [products, categories, pages] = await Promise.all([
    db.select({ id: P.id, slug: P.slug, updatedAt: P.updatedAt }).from(P).where(eq(P.status, "active")),
    // Same rule as the storefront: active categories with at least one active product.
    db
      .select({ slug: C.slug, updatedAt: C.updatedAt, productsUpdated: sql<Date>`max(${P.updatedAt})` })
      .from(C)
      .innerJoin(P, and(eq(P.categoryId, C.id), eq(P.status, "active")))
      .where(eq(C.isActive, true))
      .groupBy(C.id),
    db
      .select({ slug: schema.contentPages.slug, updatedAt: schema.contentPages.updatedAt })
      .from(schema.contentPages)
      .where(and(eq(schema.contentPages.isDraft, false), inArray(schema.contentPages.slug, [...CONTENT_PAGE_SLUGS, "allergenen"]))),
  ]);
  const images = await (products.length
    ? db.select({ productId: schema.productImages.productId, url: schema.productImages.url }).from(schema.productImages).where(inArray(schema.productImages.productId, products.map((p) => p.id))).orderBy(schema.productImages.sortOrder)
    : Promise.resolve([]));

  const productsUpdated = latest(...products.map((p) => p.updatedAt));
  const allergensPage = pages.find((p) => p.slug === "allergenen");
  const articleDates = ARTICLES.map((a) => a.dateModified ?? a.datePublished);

  return [
    ...localizedEntries(allLanguagePaths("/"), { changeFrequency: "weekly", priority: 1, lastModified: productsUpdated }),
    ...localizedEntries(allLanguagePaths("/producten"), { changeFrequency: "weekly", priority: 0.9, lastModified: productsUpdated }),
    ...categories.flatMap((c) =>
      localizedEntries(allLanguagePaths(`/categorie/${c.slug}`), { changeFrequency: "weekly", priority: 0.8, lastModified: latest(c.updatedAt, c.productsUpdated) }),
    ),
    ...products.flatMap((p) =>
      localizedEntries(allLanguagePaths(`/product/${p.slug}`), {
        changeFrequency: "weekly",
        priority: 0.9,
        lastModified: p.updatedAt,
        images: images.filter((i) => i.productId === p.id).map((i) => i.url),
      }),
    ),
    ...localizedEntries(allLanguagePaths("/allergenen"), { changeFrequency: "monthly", priority: 0.5, lastModified: latest(allergensPage?.updatedAt, productsUpdated) }),
    ...localizedEntries(allLanguagePaths("/contact"), { changeFrequency: "yearly", priority: 0.5 }),
    ...localizedEntries(allLanguagePaths("/zakelijk"), { changeFrequency: "monthly", priority: 0.6 }),
    ...pages
      .filter((p) => p.slug !== "allergenen")
      .flatMap((p) => localizedEntries(allLanguagePaths(`/${p.slug}`), { changeFrequency: "monthly", priority: p.slug === "over-ons" || p.slug === "veelgestelde-vragen" ? 0.6 : 0.3, lastModified: p.updatedAt })),
    ...localizedEntries(allLanguagePaths("/blog"), { changeFrequency: "weekly", priority: 0.7, lastModified: latest(...articleDates) }),
    ...ARTICLES.flatMap((a) => localizedEntries(articlePaths(a), { changeFrequency: "monthly", priority: 0.7, lastModified: a.dateModified ?? a.datePublished, images: [a.image] })),
  ];
}
