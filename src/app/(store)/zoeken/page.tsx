import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { ProductListing, parseListingParams, type ListingSearchParams } from "@/components/store/product-listing";
import { IconSearch } from "@/components/icons";

export const metadata: Metadata = { title: "Zoeken", robots: { index: false, follow: true } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<ListingSearchParams> }) {
  const sp = await searchParams;
  const query = parseListingParams(sp);
  return (
    <div className="container-x pb-10 pt-8">
      <Breadcrumbs items={[{ name: "Zoeken", path: "/zoeken" }]} />
      <header className="mb-12 mt-8">
        <p className="eyebrow eyebrow-rule">Zoekresultaten</p>
        <h1 className="display-lg mt-4">{query.q ? <>“{query.q}”</> : "Zoeken"}</h1>
        <form action="/zoeken" role="search" className="mt-8 flex max-w-xl items-center gap-3 border-b-2 border-ink pb-2 focus-within:border-red">
          <IconSearch className="text-red" />
          <label htmlFor="q" className="sr-only">Zoekterm</label>
          <input id="q" name="q" type="search" defaultValue={query.q} placeholder="Zoek op product, categorie of ingrediënt" className="min-w-0 flex-1 bg-transparent py-2 text-lg outline-none" />
          <button type="submit" className="text-xs font-bold uppercase tracking-[0.16em] text-red">Zoeken</button>
        </form>
      </header>
      <ProductListing query={query} basePath="/zoeken" />
    </div>
  );
}
