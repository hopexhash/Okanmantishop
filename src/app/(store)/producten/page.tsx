import type { Metadata } from "next";
import { getLocale, getT } from "@/i18n/server";
import { localizePath } from "@/i18n/routing";
import { canonicalUrl, pageMetadata } from "@/lib/seo-meta";
import { JsonLd, collectionPageJsonLd } from "@/lib/seo";
import { queryProducts } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/url";
import { HeadingHop } from "@/components/mascot/scenes";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { ProductListing, parseListingParams, type ListingSearchParams } from "@/components/store/product-listing";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMetadata({ path: "/producten", title: t("seo.productsTitle"), description: t("seo.productsDescription") });
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<ListingSearchParams> }) {
  const sp = await searchParams;
  const [t, locale, all] = await Promise.all([getT(), getLocale(), queryProducts({ sort: "popular" })]);
  return (
    <div className="container-x pb-10 pt-8">
      <Breadcrumbs items={[{ name: t("shop.breadcrumb"), path: "/producten" }]} />
      <header className="mb-12 mt-8 max-w-3xl">
        <p className="eyebrow eyebrow-rule">{t("shop.eyebrow")}</p>
        <HeadingHop reactToCards>
          <h1 className="display-lg mt-4">{t("shop.heading")}</h1>
        </HeadingHop>
        <p className="mt-4 text-lg text-stone">{t("shop.intro")}</p>
      </header>
      <ProductListing query={parseListingParams(sp)} basePath="/producten" />
      {/* The canonical (unfiltered) listing, in the order shown by default. */}
      <JsonLd
        data={collectionPageJsonLd(
          { url: await canonicalUrl("/producten"), name: t("shop.allProducts"), description: t("seo.productsDescription"), locale },
          all.map((p) => ({ name: p.name, url: absoluteUrl(localizePath(`/product/${p.slug}`, locale)) })),
        )}
      />
    </div>
  );
}
