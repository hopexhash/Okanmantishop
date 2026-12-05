import type { Metadata } from "next";
import { HeadingHop } from "@/components/mascot/scenes";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { ProductListing, parseListingParams, type ListingSearchParams } from "@/components/store/product-listing";

export const metadata: Metadata = {
  title: "Winkel — Turkse mantı en specialiteiten bestellen",
  description: "Bekijk het volledige assortiment van Okan Mantı: Kayseri mantısı, patatesli hingel en meer Turkse diepvriesspecialiteiten. Online bestellen.",
  alternates: { canonical: "/winkel" },
};

export default async function ShopPage({ searchParams }: { searchParams: Promise<ListingSearchParams> }) {
  const sp = await searchParams;
  return (
    <div className="container-x pb-10 pt-8">
      <Breadcrumbs items={[{ name: "Winkel", path: "/winkel" }]} />
      <header className="mb-12 mt-8 max-w-3xl">
        <p className="eyebrow eyebrow-rule">Het assortiment</p>
        <HeadingHop reactToCards>
          <h1 className="display-lg mt-4">Alle producten</h1>
        </HeadingHop>
        <p className="mt-4 text-lg text-stone">Traditionele Turkse mantı, diepvriesvers en klaar om te koken. Volgens het recept van onze moeders.</p>
      </header>
      <ProductListing query={parseListingParams(sp)} basePath="/winkel" />
    </div>
  );
}
