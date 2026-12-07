import type { Metadata } from "next";
import { noindexRobots } from "@/lib/seo-meta";
import { getT } from "@/i18n/server";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { ProductListing, parseListingParams, type ListingSearchParams } from "@/components/store/product-listing";
import { IconSearch } from "@/components/icons";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("shop.searchTitle"), robots: await noindexRobots() };
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<ListingSearchParams> }) {
  const sp = await searchParams;
  const query = parseListingParams(sp);
  const t = await getT();
  return (
    <div className="container-x pb-10 pt-8">
      <Breadcrumbs items={[{ name: t("shop.searchTitle"), path: "/zoeken" }]} />
      <header className="mb-12 mt-8">
        <p className="eyebrow eyebrow-rule">{t("shop.searchResults")}</p>
        <h1 className="display-lg mt-4">{query.q ? <>“{query.q}”</> : t("shop.searchTitle")}</h1>
        <form action="/zoeken" role="search" className="mt-8 flex max-w-xl items-center gap-3 border-b-2 border-ink pb-2 focus-within:border-red">
          <IconSearch className="text-red" />
          <label htmlFor="q" className="sr-only">{t("shop.searchTerm")}</label>
          <input id="q" name="q" type="search" defaultValue={query.q} placeholder={t("shop.searchPlaceholder")} className="min-w-0 flex-1 bg-transparent py-2 text-lg outline-none" />
          <button type="submit" className="text-xs font-bold uppercase tracking-[0.16em] text-red">{t("shop.searchButton")}</button>
        </form>
      </header>
      <ProductListing query={query} basePath="/zoeken" />
    </div>
  );
}
