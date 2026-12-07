import type { MetadataRoute } from "next";
import { getAllActiveSlugs, getNavCategories } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/url";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, pages] = await Promise.all([
    getAllActiveSlugs(),
    getNavCategories(),
    db.select({ slug: schema.contentPages.slug, updatedAt: schema.contentPages.updatedAt }).from(schema.contentPages).where(eq(schema.contentPages.isDraft, false)),
  ]);
  const staticPaths = ["/", "/producten", "/contact", "/allergenen"];
  return [
    ...staticPaths.map((p) => ({ url: absoluteUrl(p), changeFrequency: "weekly" as const, priority: p === "/" ? 1 : 0.7 })),
    ...categories.map((c) => ({ url: absoluteUrl(`/categorie/${c.slug}`), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: absoluteUrl(`/product/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.9 })),
    ...pages.filter((p) => !staticPaths.includes(`/${p.slug}`)).map((p) => ({ url: absoluteUrl(`/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.4 })),
  ];
}
