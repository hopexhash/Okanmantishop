import Image from "next/image";
import Link from "@/i18n/link";
import { getBestsellers, getContentPage, getFeatured, getRangeCategories } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { renderMarkdown } from "@/lib/markdown";
import { splitSections } from "@/lib/sections";
import { IconArrow } from "@/components/icons";
import { ProductCard } from "@/components/store/product-card";
import { RecentlyViewed } from "@/components/store/recently-viewed";
import { OkanMascot } from "@/components/mascot/okan-mascot";
import { HomeFaqMascot } from "@/components/mascot/home-faq-mascot";
import { DEFAULT_PACK, PACKS } from "@/components/mascot/rig";
import { getT } from "@/i18n/server";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo-meta";

/**
 * Homepage: banner-led e-commerce layout (photo banners with overlaid text, scrolling shop tiles,
 * product row, side-by-side promo banners, about banner, story block and FAQ accordions).
 * All texts and images are Okan Foods's own and admin-editable.
 */
export async function generateMetadata(): Promise<Metadata> {
  const [t, s] = await Promise.all([getT(), getSettings()]);
  return pageMetadata({
    path: "/",
    title: t("seo.homeTitle"),
    description: t("seo.homeDescription"),
    images: [{ url: s.hero.image, alt: s.hero.imageAlt }],
  });
}

export default async function HomePage() {
  const [s, rangeCategories, bestsellers, featured, faq] = await Promise.all([
    getSettings(),
    getRangeCategories(),
    getBestsellers(8),
    getFeatured(4),
    getContentPage("veelgestelde-vragen"),
  ]);
  const t = await getT();
  const h = s.hero;
  const home = s.home;
  const products = bestsellers.length ? bestsellers : featured;

  // Range tiles: every active category in admin order (Mantı, Poğaça, Lahmacun, Simit, Börek, Baklava, Desserts).
  const tiles = rangeCategories.map((c) => ({ href: `/categorie/${c.slug}`, label: c.name, image: c.image }));
  const faqItems = faq ? splitSections(faq.body).sections.slice(0, 6) : [];

  return (
    <div className="space-y-6 pb-6 pt-5 sm:space-y-8 sm:pt-6">
      {/* ───────── HERO BANNER ───────── */}
      <section className="container-x" aria-labelledby="hero-title">
        <div className="enter-reveal relative flex min-h-[19rem] items-center justify-center overflow-hidden rounded-sm bg-ink sm:min-h-[22rem] lg:min-h-[clamp(26rem,28vw,40rem)]">
          <Image src={h.image} alt={h.imageAlt} fill loading="eager" fetchPriority="high" sizes="(min-width:3000px) 2600px, (min-width:2200px) 2100px, (min-width:1280px) 94vw, 100vw" quality={85} data-hero className="enter-zoom object-cover object-center" />
          <span className="enter-fade absolute inset-0 bg-ink/40" aria-hidden />
          {/* Soft darker glow behind the centred text, so it stays readable over the bright centre of the photo. */}
          <span className="enter-fade absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_50%_50%,rgb(29_27_26/0.5),transparent_75%)]" aria-hidden />
          <div className="relative z-10 max-w-2xl px-6 py-12 text-center text-white">
            <h1 id="hero-title" className="text-[clamp(2rem,4.6vw,3.6rem)] leading-[1.08] text-balance" aria-label={h.title}>
              {h.title.split(" ").map((w, i, all) => (
                <span key={i} aria-hidden>
                  <span className="enter-word" style={{ ["--d" as string]: `${250 + i * 70}ms` }}>{w}</span>
                  {i < all.length - 1 ? " " : ""}
                </span>
              ))}
            </h1>
            <p className="enter-rise mx-auto mt-4 max-w-xl text-base text-white/90 sm:text-lg" style={{ ["--d" as string]: "650ms" }}>{h.text}</p>
            <div className="enter-rise mt-7 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center" style={{ ["--d" as string]: "800ms" }}>
              <Link href={h.secondaryHref} className="btn btn-primary btn-sm">{h.secondaryCta}</Link>
              <Link href={h.primaryHref} className="btn btn-sm border-[1.5px] border-white text-white hover:bg-white hover:text-ink">{h.primaryCta}</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── SHOP TILES (scrolling row) ───────── */}
      {home.showCategories && tiles.length > 1 && (
        <section aria-label={t("home.shopAria")} className="container-x">
          <ul
            className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:px-0 lg:grid lg:gap-4 lg:overflow-visible lg:[grid-template-columns:repeat(var(--tiles),minmax(0,1fr))] [&::-webkit-scrollbar]:hidden"
            style={{ ["--tiles" as string]: Math.min(tiles.length, 7) }}
          >
            {tiles.slice(0, 7).map((t, i) => (
              <li key={t.href} className="enter-rise w-[42%] flex-none snap-start sm:w-[30%] lg:w-auto" style={{ ["--d" as string]: `${950 + i * 70}ms` }}>
                <Link href={t.href} className="group relative block aspect-[16/11] overflow-hidden rounded-sm bg-ivory">
                  {t.image && <Image quality={85} src={t.image} alt="" aria-hidden fill sizes="(min-width:1024px) 15vw, (min-width:640px) 30vw, 42vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
                  <span className="absolute inset-0 bg-ink/30 transition-colors group-hover:bg-ink/40" aria-hidden />
                  <span className="absolute inset-0 flex items-center justify-center p-2 text-center text-sm font-semibold uppercase tracking-[0.1em] text-white sm:text-base lg:text-[0.8rem] xl:text-sm">{t.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ───────── FAVOURITES ───────── */}
      {home.showBestsellers && products.length > 0 && (
        <section className="container-x pt-6" aria-labelledby="fav-title">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 id="fav-title" className="text-[clamp(1.8rem,3.2vw,2.6rem)]">{t("home.favouritesTitle")}</h2>
              <p className="mt-1 text-sm text-stone">{t("home.favouritesSubtitle")}</p>
            </div>
            <div className="flex items-end gap-5">
              <Link href="/producten" className="mb-2 hidden items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-red sm:inline-flex">
                {t("home.viewAll")} <IconArrow size={14} />
              </Link>
              <OkanMascot size="clamp(6rem, 8vw, 9rem)" hiddenUntilIntro intro={["enter", "wave"]} ambient={["look", "pinch", "jump"]} ambientEvery={[11000, 18000]} interactive />
            </div>
          </div>
          <div className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 [&::-webkit-scrollbar]:hidden">
            {products.slice(0, 4).map((p, i) => (
              <div key={p.id} className="w-[46%] flex-none snap-start sm:w-auto">
                <ProductCard p={p} index={i} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ───────── TWO PROMO BANNERS ───────── */}
      {home.showFeatured && featured.length > 0 && (
        <section className="container-x grid gap-4 pt-4 sm:grid-cols-2" aria-label={t("home.featuredAria")}>
          {featured.slice(0, 2).map((p) => {
            const img = p.hoverImage ?? p.image;
            return (
              <Link key={p.id} href={`/product/${p.slug}`} className="group relative flex min-h-[15rem] items-start overflow-hidden rounded-sm bg-ink sm:min-h-[18rem] lg:min-h-[20rem]">
                {img && <Image quality={85} src={img} alt="" aria-hidden fill sizes="(min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
                <span className="absolute inset-0 bg-gradient-to-br from-ink/65 via-ink/25 to-transparent" aria-hidden />
                <span className="relative z-10 p-7 text-white sm:p-9">
                  <span className="block text-[clamp(1.8rem,3.4vw,2.7rem)] font-semibold leading-tight tracking-[-0.02em]">{p.name}</span>
                  {p.subtitle && <span className="mt-1 block text-white/90">{p.subtitle}</span>}
                  <span className="btn btn-primary btn-sm mt-5">{t("home.view")}</span>
                </span>
              </Link>
            );
          })}
        </section>
      )}

      {/* ───────── ABOUT BANNER ───────── */}
      {home.showStory && (
        <section className="container-x pt-4" aria-labelledby="about-title">
          <Link href="/over-ons" className="group relative flex min-h-[18rem] items-start overflow-hidden rounded-sm bg-ink sm:min-h-[24rem] lg:min-h-[28rem]">
            <Image quality={85} src={home.storyImage} alt="" aria-hidden fill sizes="(min-width:2200px) 2600px, (min-width:1280px) 94vw, 100vw" className="object-cover object-[72%_50%] transition-transform duration-[1200ms] group-hover:scale-[1.03]" />
            <span className="absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/30 to-transparent" aria-hidden />
            <span className="relative z-10 p-7 text-white sm:p-12">
              <span id="about-title" className="block text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-tight tracking-[-0.025em]">{t("home.aboutTitle")}</span>
              <span className="mt-1 block text-lg text-white/90">{t("home.aboutSubtitle", { year: s.business.foundedYear })}</span>
              <span className="btn btn-primary btn-sm mt-6">{t("home.readOurStory")}</span>
            </span>
          </Link>
        </section>
      )}

      {/* ───────── PHOTO STRIP WITH CTA ───────── */}
      {home.showPromo && s.promo.enabled && (
        <section className="container-x pt-4" aria-labelledby="promo-title">
          <div className="relative flex min-h-[16rem] items-start overflow-hidden rounded-sm bg-ink sm:min-h-[20rem] lg:min-h-[clamp(26rem,24vw,36rem)]">
            <Image quality={85} src={s.promo.image} alt="" aria-hidden fill sizes="(min-width:2200px) 2600px, (min-width:1280px) 94vw, 100vw" className="object-cover object-[58%_50%]" />
            <span className="absolute inset-0 bg-gradient-to-r from-ink/65 to-transparent" aria-hidden />
            <div className="relative z-10 px-6 py-10 text-white sm:px-10 sm:py-14 lg:px-14">
              <h2 id="promo-title" className="max-w-md text-[clamp(1.7rem,3vw,2.4rem)] leading-tight">{s.promo.title}</h2>
              <Link href={s.promo.href} className="btn btn-primary btn-sm mt-5">{s.promo.cta}</Link>
            </div>
            <div className="absolute bottom-3 right-4 z-10 sm:right-[6%]">
              <OkanMascot pose="present" product={PACKS[s.promo.href.split("/").pop() ?? ""] ?? DEFAULT_PACK} size="clamp(9rem, 24vw, 21rem)" hiddenUntilIntro intro={["enter", "lift", "wave"]} ambient={["lift", "pinch"]} ambientEvery={[9000, 15000]} interactive className="om-on-dark" />
            </div>
          </div>
        </section>
      )}

      {/* ───────── STORY TEXT ───────── */}
      {home.showStory && (
        <section className="container-x py-10 text-center sm:py-14" aria-labelledby="story-title">
          <p className="text-xs font-bold uppercase tracking-[0.14em]">{t("home.sinceEyebrow", { year: s.business.foundedYear })}</p>
          <h2 id="story-title" className="mx-auto mt-4 max-w-2xl text-[clamp(1.8rem,3.4vw,2.6rem)] text-balance">{home.storyTitle}</h2>
          <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-ink-soft">{home.storyText}</p>
          <Link href="/over-ons" className="btn btn-dark btn-sm mt-8">{t("home.readMore")}</Link>
        </section>
      )}

      {/* ───────── WHY + FAQ ACCORDIONS ───────── */}
      {home.showWhy && (home.whyItems.length > 0 || faqItems.length > 0) && (
        <section className="container-x pb-6" aria-labelledby="faq-title">
          <div className="mx-auto max-w-3xl text-center">
            <h2 id="faq-title" className="text-[clamp(1.7rem,3.2vw,2.5rem)] text-red text-balance">{t("home.faqTitle")}</h2>
            <p className="mt-3 italic text-stone">{home.whyTitle} {t("home.whyIntroSuffix")}</p>
          </div>
          <div id="home-faq" className="relative mx-auto mt-28 max-w-3xl space-y-3 lg:mt-36">
            <HomeFaqMascot listId="home-faq" />
            {home.whyItems.map((w) => (
              <details key={w.title} className="group rounded-sm border border-line bg-paper px-5 open:bg-white">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                  {w.title}
                  <span aria-hidden className="text-xl leading-none text-red transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="pb-5 text-[0.95rem] leading-relaxed text-stone">{w.text}</p>
              </details>
            ))}
            {faqItems.map((f) => (
              <details key={f.title} className="group rounded-sm border border-line bg-paper px-5 open:bg-white">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                  {f.title}
                  <span aria-hidden className="text-xl leading-none text-red transition-transform group-open:rotate-45">+</span>
                </summary>
                <div className="prose-okan pb-5 text-[0.95rem]" dangerouslySetInnerHTML={{ __html: renderMarkdown(f.body) }} />
              </details>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-2xl text-center text-sm italic text-stone">“{s.footer.slogan}”</p>
        </section>
      )}

      <RecentlyViewed />
    </div>
  );
}
