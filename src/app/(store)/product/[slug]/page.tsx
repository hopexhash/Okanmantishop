import type { Metadata } from "next";
import Link from "@/i18n/link";
import { canonicalUrl, pageMetadata } from "@/lib/seo-meta";
import { trimDescription } from "@/lib/seo-text";
import { getPublicShippingOptions } from "@/lib/shipping-public";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { getApprovedReviews, getFrequentlyBoughtTogether, getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { getCurrentUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { effectiveUnitPrice } from "@/lib/pricing";
import { JsonLd, productJsonLd } from "@/lib/seo";
import { truncate } from "@/lib/text";
import { findVerifiedPurchase } from "@/lib/reviews";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { ProductGallery } from "@/components/store/product-gallery";
import { ProductPurchase } from "@/components/store/product-purchase";
import { ProductPresenter } from "@/components/mascot/product-presenter";
import { ProductCard, formatWeight } from "@/components/store/product-card";
import { RecentlyViewed } from "@/components/store/recently-viewed";
import { ReviewForm } from "@/components/store/review-form";
import { getIntlLocale, getT } from "@/i18n/server";
import { IconClock, IconInfo, IconPot, IconShield, IconSnow, IconStar, IconTruck } from "@/components/icons";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [p, t] = await Promise.all([getProductBySlug(slug), getT()]);
  if (!p) return { title: t("product.notFound") };
  return pageMetadata({
    path: `/product/${p.slug}`,
    title: p.seoTitle || t("seo.productTitle", { name: p.name }),
    description: p.seoDescription || trimDescription(p.shortDescription || p.description) || t("seo.productDescription", { name: p.name }),
    // Photos of the dish first (better previews than the pack shot), then the rest.
    images: [...p.images.filter((i) => !/\.png$/i.test(i.url)), ...p.images.filter((i) => /\.png$/i.test(i.url))].map((i) => ({ url: i.url, alt: i.alt || p.name })),
  });
}

function extractMinutes(prep: string | null) {
  const m = prep?.match(/(\d+)\s*minu/);
  return m ? `± ${m[1]} min` : null;
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();

  const [user, settings, related, together, reviews, t, intl, url, shipping] = await Promise.all([
    getCurrentUser(),
    getSettings(),
    getRelatedProducts(p.id, p.categoryId, 4),
    getFrequentlyBoughtTogether(p.id, 3),
    getApprovedReviews(p.id),
    getT(),
    getIntlLocale(),
    canonicalUrl(`/product/${p.slug}`),
    getPublicShippingOptions(p.temperature, p.id),
  ]);
  let canReview = false;
  let alreadyReviewed = false;
  if (user) {
    const [mine] = await db.select({ id: schema.reviews.id }).from(schema.reviews).where(and(eq(schema.reviews.userId, user.id), eq(schema.reviews.productId, p.id)));
    alreadyReviewed = !!mine;
    canReview = !mine && !!(await findVerifiedPurchase(user.id, p.id));
  }

  const unit = effectiveUnitPrice(p);
  const size = p.packageSize || formatWeight(p.weightGrams);
  const minutes = extractMinutes(p.preparation);
  const n = p.nutrition ?? {};
  const nutritionRows = (
    [
      [t("product.nutEnergy"), [n.energyKj && `${n.energyKj} kJ`, n.energyKcal && `${n.energyKcal} kcal`].filter(Boolean).join(" / ")],
      [t("product.nutFat"), n.fat],
      [t("product.nutSaturated"), n.saturatedFat, true],
      [t("product.nutCarbs"), n.carbohydrates],
      [t("product.nutSugars"), n.sugars, true],
      [t("product.nutFibre"), n.fibre],
      [t("product.nutProtein"), n.protein],
      [t("product.nutSalt"), n.salt],
    ] as [string, string | undefined, boolean?][]
  ).filter(([, v]) => v);

  const sections: { id: string; title: string; content: React.ReactNode }[] = [];
  if (p.description)
    sections.push({ id: "beschrijving", title: t("product.secDescription"), content: p.description.split(/\n{2,}/).map((para, i) => <p key={i} className="mb-4 last:mb-0">{para}</p>) });
  if (p.ingredients) sections.push({ id: "ingredienten", title: t("product.secIngredients"), content: <p>{p.ingredients}</p> });
  if (p.allergens || p.mayContain)
    sections.push({
      id: "allergenen",
      title: t("product.secAllergens"),
      content: (
        <div className="space-y-3">
          {p.allergens && <p><strong className="text-ink">{t("product.contains")}</strong> {p.allergens}</p>}
          {p.mayContain && <p><strong className="text-ink">{t("product.mayContain")}</strong> {p.mayContain}</p>}
          <p className="flex gap-2 rounded-sm bg-ivory p-3 text-sm"><IconInfo size={18} className="flex-none text-red" /> {t("product.allergyNote")} <Link href="/contact" className="link-red">{t("product.contactUs")}</Link>.</p>
        </div>
      ),
    });
  if (nutritionRows.length)
    sections.push({
      id: "voedingswaarden",
      title: t("product.secNutrition"),
      content: (
        <table className="w-full max-w-md text-sm">
          <caption className="mb-2 text-left text-stone">{t("product.nutritionCaption", { per: n.per || "100 g" })}</caption>
          <tbody>
            {nutritionRows.map(([k, v, sub]) => (
              <tr key={k} className="border-b border-line">
                <th scope="row" className={`py-2 text-left font-normal ${sub ? "pl-4 text-stone" : ""}`}>{k}</th>
                <td className="py-2 text-right">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
    });
  if (p.preparation)
    sections.push({
      id: "bereiding",
      title: t("product.secPreparation"),
      content: (
        <div>
          <p>{p.preparation}</p>
          {p.servings && <p className="mt-3 text-sm text-stone">{p.servings}</p>}
        </div>
      ),
    });
  if (p.storage) sections.push({ id: "bewaren", title: t("product.secStorage"), content: <p>{p.storage}</p> });

  return (
    <>
      <div className="container-x container-tight pb-6 pt-6">
        <Breadcrumbs
          items={[
            { name: t("shop.breadcrumb"), path: "/producten" },
            ...(p.category ? [{ name: p.category.name, path: `/categorie/${p.category.slug}` }] : []),
            { name: p.name, path: `/product/${p.slug}` },
          ]}
        />
      </div>

      <section className="container-x container-tight grid gap-10 pb-16 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <ProductGallery images={p.images.map((i) => ({ url: i.url, alt: i.alt }))} name={p.name} />
        </div>

        <div className="lg:col-span-5">
          {p.category && <Link href={`/categorie/${p.category.slug}`} className="eyebrow hover:underline">Okan {p.category.name}</Link>}
          <h1 className="display-lg mt-3">{p.name}</h1>
          {p.subtitle && <p className="mt-2 font-display text-xl italic text-ink-soft">{p.subtitle}</p>}
          {p.rating && (
            <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm">
              <span className="flex text-red" aria-hidden>{[1, 2, 3, 4, 5].map((s) => <IconStar key={s} size={16} filled={p.rating!.average >= s - 0.25} />)}</span>
              <span>{p.rating.average.toLocaleString(intl)} · {t(p.rating.count === 1 ? "product.reviewCountOne" : "product.reviewCount", { n: p.rating.count })}</span>
            </a>
          )}
          {p.shortDescription && <p className="mt-5 text-lg text-ink-soft">{p.shortDescription}</p>}

          <ul className="mt-6 flex flex-wrap gap-2">
            {p.temperature === "frozen" && <li className="badge badge-outline"><IconSnow size={14} className="text-red" /> {t("product.frozen")}</li>}
            {p.temperature === "chilled" && <li className="badge badge-outline">{t("product.chilled")}</li>}
            {size && <li className="badge badge-outline">{size}</li>}
            {minutes && <li className="badge badge-outline"><IconClock size={14} className="text-red" /> {minutes}</li>}
            {p.dietary.map((d) => <li key={d} className="badge badge-outline capitalize">{d}</li>)}
          </ul>

          <div className="mt-8 border-t border-line pt-8">
            <ProductPurchase
              product={{
                id: p.id,
                slug: p.slug,
                name: p.name,
                sku: p.sku,
                category: p.category?.name ?? null,
                image: p.images[0]?.url ?? null,
                unitPrice: unit,
                regularPrice: p.price,
                packageSize: size,
                trackStock: p.trackStock,
                stock: p.stockQuantity,
                variants: p.variants.map((v) => ({
                  id: v.id,
                  name: v.name,
                  unitPrice: effectiveUnitPrice({ price: v.price ?? p.price, salePrice: v.salePrice ?? (v.price == null ? p.salePrice : null) }),
                  regularPrice: v.price ?? p.price,
                  stock: v.stockQuantity,
                })),
              }}
            />
          </div>

          <p className="mt-4 text-sm">
            <Link href="/zakelijk" className="font-semibold text-stone transition-colors hover:text-red">{t("business.productCta")}</Link>
          </p>

          <ProductPresenter slug={p.slug} name={p.name} subtitle={p.subtitle} />

          <ul className="mt-8 space-y-4 border-t border-line pt-8 text-sm">
            <li className="flex gap-3">
              <IconTruck size={20} className="flex-none text-red" />
              <span>
                <strong className="block text-ink">{t("product.delivery")}</strong>
                {p.temperature === "frozen"
                  ? `${t("product.frozenShippingNote")} `
                  : ""}
                {t("product.shippingNote")} <Link href="/verzending" className="link-red">{t("product.moreAboutShipping")}</Link>
              </span>
            </li>
            {p.preparation && (
              <li className="flex gap-3">
                <IconPot size={20} className="flex-none text-red" />
                <span><strong className="block text-ink">{t("product.secPreparation")}</strong>{truncate(p.preparation, 140)} <a href="#bereiding" className="link-red">{t("product.readMore")}</a></span>
              </li>
            )}
            <li className="flex gap-3">
              <IconShield size={20} className="flex-none text-red" />
              <span><strong className="block text-ink">{t("product.helal")}</strong>{t("product.helalNote")}</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Details */}
      {sections.length > 0 && (
        <section className="border-t border-line bg-ivory py-16 lg:py-20" aria-label={t("product.productInfo")}>
          <div className="container-x container-tight grid gap-10 lg:grid-cols-12">
            <nav className="hidden lg:col-span-3 lg:block" aria-label={t("product.productInfo")}>
              <ul className="sticky top-28 space-y-2">
                {sections.map((s) => (
                  <li key={s.id}><a href={`#${s.id}`} className="text-sm font-semibold uppercase tracking-[0.14em] text-stone hover:text-red">{s.title}</a></li>
                ))}
              </ul>
            </nav>
            <div className="divide-y divide-line border-y border-line lg:col-span-8 lg:col-start-5">
              {sections.map((s, i) => (
                <details key={s.id} id={s.id} open={i < 3} className="group scroll-mt-28 py-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-display text-2xl [&::-webkit-details-marker]:hidden">
                    {s.title}
                    <span className="text-red transition-transform duration-300 group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <div className="prose-okan mt-4">{s.content}</div>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Frequently bought together (only real purchase data) */}
      {together.length > 0 && (
        <section className="container-x container-tight py-16" aria-labelledby="fbt">
          <p className="eyebrow eyebrow-rule">{t("product.fbtEyebrow")}</p>
          <h2 id="fbt" className="display-md mt-4 mb-10">{t("product.fbtTitle")}</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
            {together.map((r, i) => <ProductCard key={r.id} p={r} index={i} />)}
          </div>
        </section>
      )}

      {/* Reviews — genuine, verified, moderated */}
      <section id="reviews" className="container-x container-tight scroll-mt-28 py-16" aria-labelledby="rev">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow eyebrow-rule">{t("product.reviewsEyebrow")}</p>
            <h2 id="rev" className="display-md mt-4">{t("product.reviewsTitle")}</h2>
            {p.rating ? (
              <p className="mt-4 flex items-center gap-2"><IconStar className="text-red" /> <span className="font-display text-3xl">{p.rating.average.toLocaleString(intl)}</span> <span className="text-stone">{t("product.ratingOutOf", { n: p.rating.count })}</span></p>
            ) : (
              <p className="mt-4 text-stone">{t("product.noReviews")}</p>
            )}
          </div>
          <div className="space-y-6 lg:col-span-8">
            {reviews.map((r) => (
              <article key={r.id} className="border-b border-line pb-6">
                <div className="flex text-red" aria-label={t("product.starsAria", { n: r.rating })}>{[1, 2, 3, 4, 5].map((s) => <IconStar key={s} size={16} filled={r.rating >= s} />)}</div>
                {r.title && <h3 className="mt-2 font-display text-xl">{r.title}</h3>}
                <p className="mt-2 text-ink-soft">{r.body}</p>
                <p className="mt-2 text-xs text-stone">{r.authorName} · {r.createdAt.toLocaleDateString(intl, { day: "numeric", month: "long", year: "numeric" })} · {t("product.verifiedBuyer")}</p>
              </article>
            ))}
            {canReview ? (
              <ReviewForm productId={p.id} defaultName={[user?.firstName, user?.lastName?.[0] ? `${user.lastName[0]}.` : ""].filter(Boolean).join(" ")} />
            ) : (
              <p className="text-sm text-stone">
                {alreadyReviewed
                  ? t("product.alreadyReviewed")
                  : user
                    ? t("product.reviewAfterPurchase")
                    : <>{t("product.loginPromptBefore")} <Link href={`/account/inloggen?next=/product/${p.slug}%23reviews`} className="link-red">{t("product.loginLink")}</Link> {t("product.loginPromptAfter")}</>}
              </p>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line py-16" aria-labelledby="rel">
          <div className="container-x container-tight">
            <p className="eyebrow eyebrow-rule">{t("product.relatedEyebrow")}</p>
            <h2 id="rel" className="display-md mt-4 mb-10">{t("product.relatedTitle")}</h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
              {related.map((r, i) => <ProductCard key={r.id} p={r} index={i} />)}
            </div>
          </div>
        </section>
      )}

      <RecentlyViewed excludeId={p.id} />

      <JsonLd
        data={productJsonLd({
          name: p.name,
          slug: p.slug,
          url,
          description: trimDescription(p.shortDescription || p.description, 5000) || null,
          sku: p.sku,
          barcode: p.barcode,
          images: p.images.map((i) => i.url),
          price: unit,
          inStock: p.inStock,
          brand: settings.business.name,
          category: p.category?.name,
          rating: p.rating,
          weightGrams: p.weightGrams,
          variants: p.variants.map((v) => ({
            name: v.name,
            sku: v.sku,
            price: effectiveUnitPrice({ price: v.price ?? p.price, salePrice: v.salePrice ?? (v.price == null ? p.salePrice : null) }),
            inStock: !p.trackStock || v.stockQuantity > 0,
            weightGrams: v.weightGrams,
          })),
          // Only real, configured shipping methods (none configured → no shippingDetails). No return
          // policy is configured in the settings, so hasMerchantReturnPolicy is deliberately omitted.
          shipping,
        })}
      />
    </>
  );
}
