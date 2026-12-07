import type { Metadata } from "next";
import Link from "next/link";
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
import { IconClock, IconInfo, IconPot, IconShield, IconSnow, IconStar, IconTruck } from "@/components/icons";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Product niet gevonden" };
  const desc = p.seoDescription || truncate(p.shortDescription || p.description || "", 160);
  return {
    title: p.seoTitle || p.name,
    description: desc,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { title: p.name, description: desc, images: p.images.slice(0, 3).map((i) => ({ url: i.url, alt: i.alt })), type: "website" },
  };
}

function extractMinutes(prep: string | null) {
  const m = prep?.match(/(\d+)\s*minu/);
  return m ? `± ${m[1]} min` : null;
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();

  const [user, settings, related, together, reviews] = await Promise.all([
    getCurrentUser(),
    getSettings(),
    getRelatedProducts(p.id, p.categoryId, 4),
    getFrequentlyBoughtTogether(p.id, 3),
    getApprovedReviews(p.id),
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
      ["Energie", [n.energyKj && `${n.energyKj} kJ`, n.energyKcal && `${n.energyKcal} kcal`].filter(Boolean).join(" / ")],
      ["Vetten", n.fat],
      ["waarvan verzadigd", n.saturatedFat],
      ["Koolhydraten", n.carbohydrates],
      ["waarvan suikers", n.sugars],
      ["Vezels", n.fibre],
      ["Eiwitten", n.protein],
      ["Zout", n.salt],
    ] as [string, string | undefined][]
  ).filter(([, v]) => v);

  const sections: { id: string; title: string; content: React.ReactNode }[] = [];
  if (p.description)
    sections.push({ id: "beschrijving", title: "Beschrijving", content: p.description.split(/\n{2,}/).map((para, i) => <p key={i} className="mb-4 last:mb-0">{para}</p>) });
  if (p.ingredients) sections.push({ id: "ingredienten", title: "Ingrediënten", content: <p>{p.ingredients}</p> });
  if (p.allergens || p.mayContain)
    sections.push({
      id: "allergenen",
      title: "Allergenen",
      content: (
        <div className="space-y-3">
          {p.allergens && <p><strong className="text-ink">Bevat:</strong> {p.allergens}</p>}
          {p.mayContain && <p><strong className="text-ink">Kan sporen bevatten van:</strong> {p.mayContain}</p>}
          <p className="flex gap-2 rounded-sm bg-ivory p-3 text-sm"><IconInfo size={18} className="flex-none text-red" /> Controleer altijd het etiket op de verpakking. Heb je een allergie en twijfel je? <Link href="/contact" className="link-red">Neem contact op</Link>.</p>
        </div>
      ),
    });
  if (nutritionRows.length)
    sections.push({
      id: "voedingswaarden",
      title: "Voedingswaarden",
      content: (
        <table className="w-full max-w-md text-sm">
          <caption className="mb-2 text-left text-stone">Gemiddelde voedingswaarde per {n.per || "100 g"}</caption>
          <tbody>
            {nutritionRows.map(([k, v]) => (
              <tr key={k} className="border-b border-line">
                <th scope="row" className={`py-2 text-left font-normal ${k.startsWith("waarvan") ? "pl-4 text-stone" : ""}`}>{k}</th>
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
      title: "Bereiding",
      content: (
        <div>
          <p>{p.preparation}</p>
          {p.servings && <p className="mt-3 text-sm text-stone">{p.servings}</p>}
        </div>
      ),
    });
  if (p.storage) sections.push({ id: "bewaren", title: "Bewaren", content: <p>{p.storage}</p> });

  return (
    <>
      <div className="container-x pb-6 pt-6">
        <Breadcrumbs
          items={[
            { name: "Winkel", path: "/winkel" },
            ...(p.category ? [{ name: p.category.name, path: `/categorie/${p.category.slug}` }] : []),
            { name: p.name, path: `/product/${p.slug}` },
          ]}
        />
      </div>

      <section className="container-x grid gap-10 pb-16 lg:grid-cols-12 lg:gap-14">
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
              <span>{p.rating.average.toLocaleString("nl-NL")} · {p.rating.count} {p.rating.count === 1 ? "review" : "reviews"}</span>
            </a>
          )}
          {p.shortDescription && <p className="mt-5 text-lg text-ink-soft">{p.shortDescription}</p>}

          <ul className="mt-6 flex flex-wrap gap-2">
            {p.temperature === "frozen" && <li className="badge badge-outline"><IconSnow size={14} className="text-red" /> Diepvries</li>}
            {p.temperature === "chilled" && <li className="badge badge-outline">Gekoeld</li>}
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

          <ProductPresenter slug={p.slug} name={p.name} subtitle={p.subtitle} />

          <ul className="mt-8 space-y-4 border-t border-line pt-8 text-sm">
            <li className="flex gap-3">
              <IconTruck size={20} className="flex-none text-red" />
              <span>
                <strong className="block text-ink">Bezorging</strong>
                {p.temperature === "frozen"
                  ? "Diepvriesproduct: we verzenden alleen met methoden die geschikt zijn voor bevroren producten. "
                  : ""}
                Beschikbare verzendmethoden en kosten zie je bij het afrekenen. <Link href="/verzending" className="link-red">Meer over verzending</Link>
              </span>
            </li>
            {p.preparation && (
              <li className="flex gap-3">
                <IconPot size={20} className="flex-none text-red" />
                <span><strong className="block text-ink">Bereiding</strong>{truncate(p.preparation, 140)} <a href="#bereiding" className="link-red">Lees meer</a></span>
              </li>
            )}
            <li className="flex gap-3">
              <IconShield size={20} className="flex-none text-red" />
              <span><strong className="block text-ink">Helal</strong>Sinds onze oprichting houden we vast aan ons helal-principe.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Details */}
      {sections.length > 0 && (
        <section className="border-t border-line bg-ivory py-16 lg:py-20" aria-label="Productinformatie">
          <div className="container-x grid gap-10 lg:grid-cols-12">
            <nav className="hidden lg:col-span-3 lg:block" aria-label="Productinformatie">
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
        <section className="container-x py-16" aria-labelledby="fbt">
          <p className="eyebrow eyebrow-rule">Vaak samen gekocht</p>
          <h2 id="fbt" className="display-md mt-4 mb-10">Maak je bestelling compleet</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
            {together.map((r, i) => <ProductCard key={r.id} p={r} index={i} />)}
          </div>
        </section>
      )}

      {/* Reviews — genuine, verified, moderated */}
      <section id="reviews" className="container-x scroll-mt-28 py-16" aria-labelledby="rev">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow eyebrow-rule">Reviews</p>
            <h2 id="rev" className="display-md mt-4">Wat klanten zeggen</h2>
            {p.rating ? (
              <p className="mt-4 flex items-center gap-2"><IconStar className="text-red" /> <span className="font-display text-3xl">{p.rating.average.toLocaleString("nl-NL")}</span> <span className="text-stone">/ 5 · {p.rating.count} reviews</span></p>
            ) : (
              <p className="mt-4 text-stone">Er zijn nog geen reviews voor dit product.</p>
            )}
          </div>
          <div className="space-y-6 lg:col-span-8">
            {reviews.map((r) => (
              <article key={r.id} className="border-b border-line pb-6">
                <div className="flex text-red" aria-label={`${r.rating} van 5 sterren`}>{[1, 2, 3, 4, 5].map((s) => <IconStar key={s} size={16} filled={r.rating >= s} />)}</div>
                {r.title && <h3 className="mt-2 font-display text-xl">{r.title}</h3>}
                <p className="mt-2 text-ink-soft">{r.body}</p>
                <p className="mt-2 text-xs text-stone">{r.authorName} · {r.createdAt.toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" })} · Geverifieerde koper</p>
              </article>
            ))}
            {canReview ? (
              <ReviewForm productId={p.id} defaultName={[user?.firstName, user?.lastName?.[0] ? `${user.lastName[0]}.` : ""].filter(Boolean).join(" ")} />
            ) : (
              <p className="text-sm text-stone">
                {alreadyReviewed
                  ? "Bedankt, je hebt dit product al beoordeeld."
                  : user
                    ? "Je kunt een review schrijven nadat je dit product hebt gekocht."
                    : <>Heb je dit product gekocht? <Link href={`/account/inloggen?next=/product/${p.slug}%23reviews`} className="link-red">Log in</Link> om een review te schrijven.</>}
              </p>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line py-16" aria-labelledby="rel">
          <div className="container-x">
            <p className="eyebrow eyebrow-rule">Ontdek ook</p>
            <h2 id="rel" className="display-md mt-4 mb-10">Gerelateerde producten</h2>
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
          description: p.shortDescription || p.description,
          sku: p.sku,
          barcode: p.barcode,
          images: p.images.map((i) => i.url),
          price: unit,
          inStock: p.inStock,
          brand: settings.business.name,
          category: p.category?.name,
          rating: p.rating,
          weightGrams: p.weightGrams,
        })}
      />
    </>
  );
}
