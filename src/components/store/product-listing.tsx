import Link from "@/i18n/link";
import { Suspense } from "react";
import { getDietaryOptions, getNavCategories, getPriceBounds, queryProducts, type ProductQuery, type SortKey } from "@/lib/catalog";
import { ProductCard } from "./product-card";
import { ListingControls } from "./listing-controls";
import { getT } from "@/i18n/server";
import { TrackEvent } from "./track-events";
import { toItem } from "@/lib/track";
import { effectiveUnitPrice } from "@/lib/pricing";

export type ListingSearchParams = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const SORTS: SortKey[] = ["popular", "price-asc", "price-desc", "newest", "name"];

export function parseListingParams(sp: ListingSearchParams): ProductQuery {
  const euro = (v?: string) => {
    if (!v) return undefined;
    const n = Math.round(parseFloat(v.replace(",", ".")) * 100);
    return Number.isFinite(n) && n >= 0 ? n : undefined;
  };
  const sort = one(sp.sort) as SortKey | undefined;
  return {
    q: one(sp.q)?.slice(0, 80) || undefined,
    category: one(sp.categorie) || undefined,
    minPrice: euro(one(sp.min)),
    maxPrice: euro(one(sp.max)),
    availability: one(sp.voorraad) === "1" ? "in-stock" : undefined,
    temperature: one(sp.type) || undefined,
    dietary: one(sp.dieet) || undefined,
    sort: sort && SORTS.includes(sort) ? sort : "popular",
  };
}

export async function ProductListing({ query, basePath, lockedCategory }: { query: ProductQuery; basePath: string; lockedCategory?: string }) {
  const q = { ...query, category: lockedCategory ?? query.category };
  const [products, categories, bounds, dietary] = await Promise.all([queryProducts(q), getNavCategories(), getPriceBounds(), getDietaryOptions()]);
  const t = await getT();
  const activeFilters = [q.minPrice != null, q.maxPrice != null, !!q.availability, !!q.temperature, !!q.dietary, !lockedCategory && !!q.category].filter(Boolean).length;

  return (
    <div className="grid gap-10 lg:grid-cols-[15rem_1fr] xl:grid-cols-[17rem_1fr] 3xl:gap-14">
      <Suspense fallback={<div className="hidden lg:block" />}>
      <ListingControls
        basePath={basePath}
        categories={categories.map((c) => ({ slug: c.slug, name: c.name, count: c.productCount }))}
        lockedCategory={lockedCategory}
        dietaryOptions={dietary}
        priceBounds={{ min: bounds?.min ?? null, max: bounds?.max ?? null }}
        resultCount={products.length}
        activeFilters={activeFilters}
      />
      </Suspense>
      <div className="lg:col-start-2">
        {products.length === 0 ? (
          <div className="rounded-sm border border-dashed border-line px-6 py-20 text-center">
            <p className="font-display text-3xl">{t("shop.noProductsTitle")}</p>
            <p className="mx-auto mt-3 max-w-md text-stone">
              {q.q ? <>{t("shop.noResultsFor", { q: q.q })} </> : null}{t("shop.noProductsHint")}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href={basePath} className="btn btn-outline btn-sm">{t("shop.clearFilters")}</Link>
              <Link href="/producten" className="btn btn-primary btn-sm">{t("shop.allProducts")}</Link>
            </div>
            {categories.length > 0 && (
              <div className="mt-10">
                <p className="eyebrow mb-3">{t("shop.popularCategories")}</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {categories.map((c) => (
                    <Link key={c.slug} href={`/categorie/${c.slug}`} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold hover:border-ink">{c.name}</Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
          <TrackEvent
            event="view_item_list"
            dedupeKey={`${basePath}:${products.map((p) => p.id).join(",")}`}
            params={{
              item_list_id: basePath,
              item_list_name: basePath,
              items: products.slice(0, 50).map((p, i) => toItem({ slug: p.slug, name: p.name, category: p.categoryName, priceCents: effectiveUnitPrice(p), index: i, listName: basePath })),
            }}
          />
          <ul className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 3xl:grid-cols-5 4xl:grid-cols-6">
            {products.map((p, i) => (
              <li key={p.id}>
                <ProductCard p={p} index={i} priority={i < 2} headingLevel={2} />
              </li>
            ))}
          </ul>
          </>
        )}
      </div>
    </div>
  );
}
