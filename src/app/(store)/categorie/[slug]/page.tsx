import type { Metadata } from "next";
import { getLocale, getT } from "@/i18n/server";
import { canonicalUrl, noindexRobots, pageMetadata } from "@/lib/seo-meta";
import { trimDescription } from "@/lib/seo-text";
import { JsonLd, collectionPageJsonLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/url";
import { localizePath } from "@/i18n/routing";
import { HeadingHop } from "@/components/mascot/scenes";
import Image from "next/image";
import { notFound } from "next/navigation";
import { countCategoryProducts, getCategoryBySlug, queryProducts } from "@/lib/catalog";
import Link from "@/i18n/link";
import { OkanMascot } from "@/components/mascot/okan-mascot";
import { renderMarkdown } from "@/lib/markdown";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { ProductListing, parseListingParams, type ListingSearchParams } from "@/components/store/product-listing";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [c, t] = await Promise.all([getCategoryBySlug(slug), getT()]);
  if (!c) return { title: t("shop.categoryNotFound") };
  // A category without products yet is a "coming soon" page: visible to visitors, kept out of search results.
  const empty = (await countCategoryProducts(c.id)) === 0;
  const meta = await pageMetadata({
    path: `/categorie/${c.slug}`,
    title: c.seoTitle || t("seo.categoryTitle", { name: c.name }),
    description: c.seoDescription || trimDescription(c.description) || t("seo.categoryDescription", { name: c.name }),
    images: c.image ? [{ url: c.image, alt: c.name }] : null,
  });
  return empty ? { ...meta, robots: await noindexRobots() } : meta;
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<ListingSearchParams> }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const c = await getCategoryBySlug(slug);
  if (!c) notFound();
  const [t, locale, all] = await Promise.all([getT(), getLocale(), queryProducts({ category: c.slug, sort: "popular" })]);
  return (
    <>
      <JsonLd
        data={collectionPageJsonLd(
          { url: await canonicalUrl(`/categorie/${c.slug}`), name: c.name, description: c.seoDescription || trimDescription(c.description) || null, locale },
          all.map((p) => ({ name: p.name, url: absoluteUrl(localizePath(`/product/${p.slug}`, locale)) })),
        )}
      />
      <section className="border-b border-line bg-ivory">
        <div className="container-x grid items-center gap-10 py-10 lg:grid-cols-12 lg:py-14">
          <div className="lg:col-span-7">
            <Breadcrumbs items={[{ name: t("shop.breadcrumb"), path: "/producten" }, { name: c.name, path: `/categorie/${c.slug}` }]} />
            <p className="eyebrow eyebrow-rule mt-8">{t("shop.categoryEyebrow")}</p>
            <HeadingHop reactToCards>
              <h1 className="display-xl mt-4">{c.name}</h1>
            </HeadingHop>
            {c.description && <div className="prose-okan mt-5 max-w-xl text-lg text-ink-soft" dangerouslySetInnerHTML={{ __html: renderMarkdown(c.description) }} />}
          </div>
          {c.image && (
            <div className="arch relative mx-auto hidden aspect-[4/5] w-full max-w-[20rem] lg:col-span-4 lg:col-start-9 lg:block">
              <Image quality={85} src={c.image} alt="" aria-hidden fill loading="eager" sizes="20rem" className="object-cover" />
            </div>
          )}
        </div>
      </section>
      {all.length === 0 ? (
        <section className="container-x py-16 text-center" aria-labelledby="coming-soon-title">
          <OkanMascot size="9rem" intro={["wave"]} interactive label={t("mascot.label")} className="mx-auto mb-6" />
          <p className="eyebrow">{t("shop.comingSoonEyebrow")}</p>
          <h2 id="coming-soon-title" className="mt-3 font-display text-3xl sm:text-4xl">{t("shop.comingSoonTitle", { name: c.name })}</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-ink-soft">{t("shop.comingSoonText", { name: c.name })}</p>
          <Link href="/producten" className="btn btn-primary mt-8">{t("shop.comingSoonCta")}</Link>
          <p className="mx-auto mt-6 max-w-md text-sm text-stone">{t("shop.comingSoonNotify")}</p>
        </section>
      ) : (
        <div className="container-x pb-10 pt-12">
          <ProductListing query={parseListingParams(sp)} basePath={`/categorie/${c.slug}`} lockedCategory={c.slug} />
        </div>
      )}
    </>
  );
}
