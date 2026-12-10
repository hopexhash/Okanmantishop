import "server-only";
import { cached } from "./data-cache";
import { cache } from "react";
import { and, asc, desc, eq, gte, ilike, inArray, isNotNull, lte, ne, or, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import { foldText } from "./text";
import { effectiveUnitPrice } from "./pricing";
import { getLocale } from "@/i18n/server";
import { localize } from "@/i18n/localize";

const P = schema.products;

export type ProductCardData = {
  id: number;
  slug: string;
  name: string;
  subtitle: string | null;
  shortDescription: string | null;
  price: number | null;
  salePrice: number | null;
  packageSize: string | null;
  weightGrams: number | null;
  temperature: "ambient" | "chilled" | "frozen";
  inStock: boolean;
  lowStock: boolean;
  purchasable: boolean;
  image: string | null;
  imageAlt: string;
  hoverImage: string | null;
  categoryName: string | null;
  categorySlug: string | null;
  isBestseller: boolean;
  rating: { average: number; count: number } | null;
};

type ProductRow = typeof P.$inferSelect;

function stockState(p: Pick<ProductRow, "trackStock" | "stockQuantity" | "lowStockThreshold">) {
  const inStock = !p.trackStock || p.stockQuantity > 0;
  const lowStock = p.trackStock && p.stockQuantity > 0 && p.stockQuantity <= p.lowStockThreshold;
  return { inStock, lowStock };
}

async function hydrateCards(rawRows: ProductRow[]): Promise<ProductCardData[]> {
  if (rawRows.length === 0) return [];
  const locale = await getLocale();
  const rows = rawRows.map((r) => localize(r, locale));
  const ids = rows.map((r) => r.id);
  const catIds = [...new Set(rows.map((r) => r.categoryId).filter((x): x is number => x != null))];
  const [images, cats, ratings] = await Promise.all([
    db
      .select()
      .from(schema.productImages)
      .where(inArray(schema.productImages.productId, ids))
      .orderBy(asc(schema.productImages.sortOrder), asc(schema.productImages.id)),
    catIds.length ? db.select().from(schema.categories).where(inArray(schema.categories.id, catIds)) : Promise.resolve([]),
    getRatings(ids),
  ]);
  return rows.map((r) => {
    const imgs = images.filter((i) => i.productId === r.id);
    const rawCat = cats.find((c) => c.id === r.categoryId);
    const cat = rawCat ? localize(rawCat, locale) : undefined;
    const { inStock, lowStock } = stockState(r);
    return {
      id: r.id,
      slug: r.slug,
      name: r.name,
      subtitle: r.subtitle,
      shortDescription: r.shortDescription,
      price: r.price,
      salePrice: r.salePrice,
      packageSize: r.packageSize,
      weightGrams: r.weightGrams,
      temperature: r.temperature,
      inStock,
      lowStock,
      purchasable: r.status === "active" && r.price != null && inStock,
      image: imgs[0]?.url ?? null,
      imageAlt: (imgs[0] ? localize(imgs[0], locale).alt : "") || r.name,
      hoverImage: imgs[1]?.url ?? null,
      categoryName: cat?.name ?? null,
      categorySlug: cat?.slug ?? null,
      isBestseller: r.isBestseller,
      rating: ratings.get(r.id) ?? null,
    };
  });
}

/** Approved reviews only; null when no genuine reviews exist. */
export async function getRatings(productIds: number[]) {
  const map = new Map<number, { average: number; count: number }>();
  if (productIds.length === 0) return map;
  const rows = await db
    .select({
      productId: schema.reviews.productId,
      avg: sql<string>`avg(${schema.reviews.rating})`,
      count: sql<number>`count(*)::int`,
    })
    .from(schema.reviews)
    .where(and(inArray(schema.reviews.productId, productIds), eq(schema.reviews.status, "approved")))
    .groupBy(schema.reviews.productId);
  for (const r of rows) map.set(r.productId, { average: Math.round(parseFloat(r.avg) * 10) / 10, count: r.count });
  return map;
}

export const getNavCategories = cache(async () => {
  // Only categories that are active AND contain at least one active product are published.
  const locale = await getLocale();
  const rows = await cached("nav-categories", () => db
    .select({
      id: schema.categories.id,
      slug: schema.categories.slug,
      name: schema.categories.name,
      description: schema.categories.description,
      image: schema.categories.image,
      showInNav: schema.categories.showInNav,
      translations: schema.categories.translations,
      productCount: sql<number>`count(${P.id})::int`,
    })
    .from(schema.categories)
    .innerJoin(P, and(eq(P.categoryId, schema.categories.id), eq(P.status, "active")))
    .where(eq(schema.categories.isActive, true))
    .groupBy(schema.categories.id)
    .orderBy(asc(schema.categories.sortOrder), asc(schema.categories.name)));
  return rows.map((r) => localize(r, locale));
});

/** Every active category in admin order (incl. ones without products yet), for the homepage range tiles. */
export const getRangeCategories = cache(async () => {
  const locale = await getLocale();
  const rows = await cached("range-categories", () =>
    db
      .select({ slug: schema.categories.slug, name: schema.categories.name, image: schema.categories.image, translations: schema.categories.translations })
      .from(schema.categories)
      .where(eq(schema.categories.isActive, true))
      .orderBy(asc(schema.categories.sortOrder), asc(schema.categories.name)),
  );
  return rows.map((r) => localize(r, locale));
});

/** Number of active products in a category (0 = "coming soon"). */
export async function countCategoryProducts(categoryId: number) {
  const [r] = await db.select({ n: sql<number>`count(*)::int` }).from(P).where(and(eq(P.categoryId, categoryId), eq(P.status, "active")));
  return r?.n ?? 0;
}

export async function getCategoryBySlug(slug: string) {
  const [c] = await db
    .select()
    .from(schema.categories)
    .where(and(eq(schema.categories.slug, slug), eq(schema.categories.isActive, true)));
  return c ? localize(c, await getLocale()) : null;
}

export type SortKey = "popular" | "price-asc" | "price-desc" | "newest" | "name";
export type ProductQuery = {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  availability?: "in-stock";
  temperature?: string;
  dietary?: string;
  sort?: SortKey;
  limit?: number;
};

const salesSubquery = sql`(select coalesce(sum(oi.quantity),0) from order_items oi join orders o on o.id = oi.order_id where oi.product_id = ${P.id} and o.status in ('paid','processing','shipped','delivered'))`;
const effPrice = sql`coalesce(nullif(least(coalesce(${P.salePrice}, ${P.price}), ${P.price}), 0), ${P.price})`;

export async function queryProducts(q: ProductQuery): Promise<ProductCardData[]> {
  const where: SQL[] = [eq(P.status, "active")];
  if (q.category) {
    const cat = await getCategoryBySlug(q.category);
    if (!cat) return [];
    where.push(eq(P.categoryId, cat.id));
  }
  if (q.q) {
    const terms = foldText(q.q).split(/\s+/).filter(Boolean).slice(0, 6);
    for (const t of terms) where.push(ilike(P.searchText, `%${t.replace(/[%_\\]/g, (m) => "\\" + m)}%`));
  }
  if (q.minPrice != null) where.push(gte(effPrice, q.minPrice));
  if (q.maxPrice != null) where.push(lte(effPrice, q.maxPrice));
  if (q.availability === "in-stock") where.push(or(eq(P.trackStock, false), sql`${P.stockQuantity} > 0`)!);
  if (q.temperature && ["ambient", "chilled", "frozen"].includes(q.temperature))
    where.push(eq(P.temperature, q.temperature as "ambient" | "chilled" | "frozen"));
  if (q.dietary) where.push(sql`${q.dietary} = any(${P.dietary})`);

  const order =
    q.sort === "price-asc"
      ? [sql`${effPrice} asc nulls last`]
      : q.sort === "price-desc"
        ? [sql`${effPrice} desc nulls last`]
        : q.sort === "newest"
          ? [desc(P.createdAt)]
          : q.sort === "name"
            ? [asc(P.name)]
            : [desc(P.isBestseller), sql`${salesSubquery} desc`, asc(P.sortOrder), asc(P.name)];

  const rows = await db
    .select()
    .from(P)
    .where(and(...where))
    .orderBy(...order)
    .limit(q.limit ?? 120);
  return hydrateCards(rows);
}

export async function getBestsellers(limit = 8) {
  const rows = await db
    .select()
    .from(P)
    .where(and(eq(P.status, "active"), eq(P.isBestseller, true)))
    .orderBy(asc(P.sortOrder), asc(P.name))
    .limit(limit);
  return hydrateCards(rows);
}

export async function getFeatured(limit = 6) {
  const rows = await db
    .select()
    .from(P)
    .where(and(eq(P.status, "active"), eq(P.isFeatured, true)))
    .orderBy(asc(P.sortOrder), asc(P.name))
    .limit(limit);
  return hydrateCards(rows);
}

export async function getProductsByIds(ids: number[]) {
  if (ids.length === 0) return [];
  const rows = await db
    .select()
    .from(P)
    .where(and(inArray(P.id, ids), eq(P.status, "active")));
  const cards = await hydrateCards(rows);
  return ids.map((id) => cards.find((c) => c.id === id)).filter((c): c is ProductCardData => !!c);
}

export const getProductBySlug = cache(async (slug: string) => {
  const raw = await db.query.products.findFirst({
    where: and(eq(P.slug, slug), eq(P.status, "active")),
    with: {
      images: { orderBy: (i, { asc }) => [asc(i.sortOrder), asc(i.id)] },
      variants: { where: (v, { eq }) => eq(v.isActive, true), orderBy: (v, { asc }) => [asc(v.sortOrder)] },
      category: true,
    },
  });
  if (!raw) return null;
  const locale = await getLocale();
  const p = {
    ...localize(raw, locale),
    images: raw.images.map((i) => localize(i, locale)),
    category: raw.category ? localize(raw.category, locale) : raw.category,
  };
  const { inStock, lowStock } = stockState(p);
  const ratings = await getRatings([p.id]);
  return { ...p, inStock, lowStock, purchasable: p.price != null && inStock, rating: ratings.get(p.id) ?? null };
});

export async function getApprovedReviews(productId: number) {
  return db
    .select({
      id: schema.reviews.id,
      rating: schema.reviews.rating,
      title: schema.reviews.title,
      body: schema.reviews.body,
      authorName: schema.reviews.authorName,
      createdAt: schema.reviews.createdAt,
    })
    .from(schema.reviews)
    .where(and(eq(schema.reviews.productId, productId), eq(schema.reviews.status, "approved")))
    .orderBy(desc(schema.reviews.createdAt))
    .limit(50);
}

export async function getRelatedProducts(productId: number, categoryId: number | null, limit = 4) {
  const rows = await db
    .select()
    .from(P)
    .where(and(eq(P.status, "active"), ne(P.id, productId), categoryId ? eq(P.categoryId, categoryId) : isNotNull(P.id)))
    .orderBy(desc(P.isBestseller), asc(P.sortOrder))
    .limit(limit);
  return hydrateCards(rows);
}

/** Based on real co-purchases in paid orders only. Empty when there is no data. */
export async function getFrequentlyBoughtTogether(productId: number, limit = 3) {
  const rows = await db.execute<{ product_id: number; n: number }>(sql`
    select oi2.product_id, count(*)::int as n
    from order_items oi1
    join order_items oi2 on oi1.order_id = oi2.order_id and oi2.product_id <> oi1.product_id
    join orders o on o.id = oi1.order_id
    where oi1.product_id = ${productId} and oi2.product_id is not null
      and o.status in ('paid','processing','shipped','delivered')
    group by oi2.product_id order by n desc limit ${limit}`);
  return getProductsByIds(rows.map((r) => Number(r.product_id)));
}

export async function suggestProducts(q: string, limit = 6) {
  const cards = await queryProducts({ q, limit, sort: "popular" });
  return cards.map((c) => ({
    slug: c.slug,
    name: c.name,
    image: c.image,
    price: effectiveUnitPrice(c),
    category: c.categoryName,
    packageSize: c.packageSize,
  }));
}

export async function getAllActiveSlugs() {
  return db.select({ slug: P.slug, updatedAt: P.updatedAt }).from(P).where(eq(P.status, "active"));
}

export async function getContentPage(slug: string) {
  const [p] = await cached(`page:${slug}`, () => db.select().from(schema.contentPages).where(eq(schema.contentPages.slug, slug)));
  return p ? localize(p, await getLocale()) : null;
}

export async function getPriceBounds() {
  const [r] = await db
    .select({ min: sql<number>`min(${effPrice})::int`, max: sql<number>`max(${effPrice})::int` })
    .from(P)
    .where(eq(P.status, "active"));
  return r;
}

export async function getDietaryOptions(): Promise<string[]> {
  const rows = await db.execute<{ d: string }>(sql`select distinct unnest(dietary) as d from products where status = 'active' order by d`);
  return rows.map((r) => r.d);
}
