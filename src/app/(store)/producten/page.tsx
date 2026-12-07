import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { pageAlternates } from "@/lib/seo-meta";
import { HeadingHop } from "@/components/mascot/scenes";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { ProductListing, parseListingParams, type ListingSearchParams } from "@/components/store/product-listing";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("shop.metaTitle"),
    description: t("shop.metaDescription"),
    alternates: await pageAlternates("/producten"),
  };
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<ListingSearchParams> }) {
  const sp = await searchParams;
  const t = await getT();
  return (
    <div className="container-x pb-10 pt-8">
      <Breadcrumbs items={[{ name: t("shop.breadcrumb"), path: "/producten" }]} />
      <header className="mb-12 mt-8 max-w-3xl">
        <p className="eyebrow eyebrow-rule">{t("shop.eyebrow")}</p>
        <HeadingHop reactToCards>
          <h1 className="display-lg mt-4">{t("shop.allProducts")}</h1>
        </HeadingHop>
        <p className="mt-4 text-lg text-stone">{t("shop.intro")}</p>
      </header>
      <ProductListing query={parseListingParams(sp)} basePath="/producten" />
    </div>
  );
}
