import type { Metadata } from "next";
import { getT } from "@/i18n/server";
import { pageAlternates } from "@/lib/seo-meta";
import { HeadingHop } from "@/components/mascot/scenes";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getCategoryBySlug } from "@/lib/catalog";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { ProductListing, parseListingParams, type ListingSearchParams } from "@/components/store/product-listing";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [c, t] = await Promise.all([getCategoryBySlug(slug), getT()]);
  if (!c) return { title: t("shop.categoryNotFound") };
  return {
    title: c.seoTitle || t("shop.categoryMetaTitle", { name: c.name }),
    description: c.seoDescription || c.description || undefined,
    alternates: await pageAlternates(`/categorie/${c.slug}`),
    openGraph: { images: c.image ? [{ url: c.image }] : undefined },
  };
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<ListingSearchParams> }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const c = await getCategoryBySlug(slug);
  if (!c) notFound();
  const t = await getT();
  return (
    <>
      <section className="border-b border-line bg-ivory">
        <div className="container-x grid items-center gap-10 py-10 lg:grid-cols-12 lg:py-14">
          <div className="lg:col-span-7">
            <Breadcrumbs items={[{ name: t("shop.breadcrumb"), path: "/producten" }, { name: c.name, path: `/categorie/${c.slug}` }]} />
            <p className="eyebrow eyebrow-rule mt-8">{t("shop.categoryEyebrow")}</p>
            <HeadingHop reactToCards>
              <h1 className="display-xl mt-4">{c.name}</h1>
            </HeadingHop>
            {c.description && <p className="mt-5 max-w-xl text-lg text-ink-soft">{c.description}</p>}
          </div>
          {c.image && (
            <div className="arch relative mx-auto hidden aspect-[4/5] w-full max-w-[20rem] lg:col-span-4 lg:col-start-9 lg:block">
              <Image quality={85} src={c.image} alt="" fill priority sizes="20rem" className="object-cover" />
            </div>
          )}
        </div>
      </section>
      <div className="container-x pb-10 pt-12">
        <ProductListing query={parseListingParams(sp)} basePath={`/categorie/${c.slug}`} lockedCategory={c.slug} />
      </div>
    </>
  );
}
