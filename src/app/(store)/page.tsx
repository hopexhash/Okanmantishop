import Image from "next/image";
import Link from "next/link";
import { getBestsellers, getFeatured, getNavCategories } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { formatPrice } from "@/lib/money";
import { effectiveUnitPrice } from "@/lib/pricing";
import { IconArrow, IconHand, IconLeaf, IconPot, IconShield, IconSnow } from "@/components/icons";
import { LogoMark } from "@/components/logo";
import { ProductCard } from "@/components/store/product-card";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { RecentlyViewed } from "@/components/store/recently-viewed";
import { SectionHeading } from "@/components/store/section-heading";
import { Stamp } from "@/components/store/stamp";
import { OkanMascot } from "@/components/mascot/okan-mascot";
import { HeadingHop, HeroMascot, PeekMascot, SitOnEdge } from "@/components/mascot/scenes";
import { SignaturePromo } from "@/components/mascot/signature-promo";
import { PACKS, DEFAULT_PACK } from "@/components/mascot/rig";

export default async function HomePage() {
  const [s, categories, bestsellers, featured] = await Promise.all([getSettings(), getNavCategories(), getBestsellers(8), getFeatured(3)]);
  const h = s.hero;
  const home = s.home;
  const whyIcons = [IconPot, IconHand, IconShield, IconLeaf];

  return (
    <>
      {/* ───────── HERO ───────── */}
      <section className="relative overflow-hidden" aria-labelledby="hero-title">
        {/* Mobile/tablet: full-bleed photo behind the text */}
        <div className="absolute inset-0 lg:hidden" aria-hidden>
          <Image src={h.image} alt="" fill priority sizes="(min-width:1024px) 1px, 100vw" quality={80} className="object-cover object-[50%_75%]" />
          <span className="absolute inset-0 bg-gradient-to-b from-ink/10 via-ink/5 to-ink/45" />
        </div>
        <div className="container-x relative grid items-center gap-12 pb-5 pt-[24svh] max-lg:min-h-[calc(100svh-7.5rem)] max-lg:content-end lg:grid-cols-12 lg:gap-8 lg:pb-24 lg:pt-14">
          <div className="relative z-10 max-lg:rounded-sm max-lg:border max-lg:border-white/50 max-lg:bg-paper/72 max-lg:p-5 max-lg:shadow-[0_24px_60px_-20px_rgba(29,27,26,0.45)] max-lg:backdrop-blur-xl max-lg:backdrop-saturate-150 sm:max-lg:p-9 lg:col-span-6 xl:col-span-6">
            <div className="lg:hidden">
              <SitOnEdge size="5.25rem" className="right-4" bubble="Merhaba!" bubbleSide="left" />
            </div>
            <p className="eyebrow eyebrow-rule hero-eyebrow animate-fade-up max-lg:text-[0.66rem] max-lg:tracking-[0.22em]">{h.eyebrow}</p>
            <h1 id="hero-title" className="display-xl mt-3 animate-fade-up text-balance [animation-delay:80ms] max-lg:text-[clamp(2.05rem,9.2vw,3.4rem)] lg:mt-6">
              {renderHeroTitle(h.title)}
            </h1>
            <p className="mt-3 max-w-xl animate-fade-up text-[1.02rem] leading-relaxed text-ink-soft [animation-delay:160ms] sm:text-xl lg:mt-7 lg:text-lg">{h.text}</p>
            <div className="mt-5 flex animate-fade-up flex-col gap-2.5 [animation-delay:240ms] sm:flex-row lg:mt-10 lg:gap-3">
              <Link href={h.primaryHref} className="btn btn-primary group" data-mascot-cta>
                {h.primaryCta} <IconArrow size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href={h.secondaryHref} className="btn btn-outline" data-mascot-cta>{h.secondaryCta}</Link>
            </div>
            <dl className="mt-12 hidden max-w-lg animate-fade-up grid-cols-3 gap-6 border-t border-line pt-6 [animation-delay:320ms] lg:grid">
              <div>
                <dt className="text-xs uppercase tracking-[0.16em] text-stone">Sinds</dt>
                <dd className="font-display text-3xl">{s.business.foundedYear}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.16em] text-stone">Ons vak</dt>
                <dd className="font-display text-3xl">Mantı</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.16em] text-stone">Principe</dt>
                <dd className="font-display text-3xl">Helal</dd>
              </div>
            </dl>
          </div>

          <div className="relative hidden lg:col-span-6 lg:block xl:col-span-6">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[34rem]">
              {/* offset red outline arch */}
              <span aria-hidden className="absolute inset-0 translate-x-4 -translate-y-4 rounded-t-full border-[1.5px] border-red sm:translate-x-6 sm:-translate-y-6" />
              <div className="arch absolute inset-0 animate-fade-in bg-ivory">
                <Image src={h.image} alt={h.imageAlt} fill priority sizes="(min-width:1024px) 34rem, 1px" quality={85} className="object-cover" />
              </div>
              {h.packshot && (
                <div className="absolute -bottom-6 -left-4 w-[42%] max-w-[13rem] animate-fade-up drop-shadow-[0_24px_30px_rgba(29,27,26,0.28)] [animation-delay:350ms] sm:-left-12">
                  <Image src={h.packshot} alt="Verpakking Okan Mantı" width={780} height={900} sizes="(min-width:1024px) 13rem, 1px" className="h-auto w-full -rotate-6" />
                </div>
              )}
              <Stamp className="absolute -right-2 top-6 h-24 w-24 sm:-right-8 sm:top-10 sm:h-32 sm:w-32" text={`${s.footer.slogan.toUpperCase()} • `} />
              <div className="absolute bottom-[4%] right-0 sm:-right-6">
                <HeroMascot headlineId="hero-title" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── MARQUEE ───────── */}
      <div className="overflow-hidden border-y border-line bg-paper py-4" aria-hidden>
        <div className="marquee-track flex w-max gap-10 whitespace-nowrap font-display text-2xl italic text-ink-soft">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex gap-10">
              {["Kayseri mantısı", "Patatesli hingel", `Sinds ${s.business.foundedYear}`, "Ek işimiz değil, tek işimiz mantı", "Recept van onze moeders", "Helal", "Diepvriesvers"].map((t) => (
                <span key={t} className="flex items-center gap-10">
                  {t}
                  <LogoMark className="h-5 w-auto" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ───────── CATEGORIES ───────── */}
      {home.showCategories && categories.length > 0 && (
        <section className="container-x py-20 lg:py-28" aria-labelledby="cat-title">
          <SectionHeading id="cat-title" index="01" eyebrow="Shop per categorie" title="Uit onze keuken" link={{ href: "/winkel", label: "Alle producten" }} />
          {categories.length === 1 ? (
            <SingleCategory c={categories[0]} products={bestsellers.filter((p) => p.categorySlug === categories[0].slug)} />
          ) : (
            <ul className={`grid gap-5 sm:grid-cols-2 ${categories.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
              {categories.map((c, i) => (
                <li key={c.slug} data-reveal style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}>
                  <Link href={`/categorie/${c.slug}`} className="group block">
                    <span className="arch relative block aspect-[3/4] bg-ivory">
                      {c.image && <Image src={c.image} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.06]" />}
                      <span className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent opacity-80" />
                      <span className="absolute inset-x-0 bottom-0 p-6 text-white">
                        <span className="block font-display text-3xl">{c.name}</span>
                        <span className="mt-1 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em]">Ontdek <IconArrow size={14} className="transition-transform group-hover:translate-x-1" /></span>
                      </span>
                    </span>
                    {c.description && <span className="mt-3 block text-sm text-stone">{c.description}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* ───────── BESTSELLERS ───────── */}
      {home.showBestsellers && bestsellers.length > 0 && (
        <section className="bg-ivory py-20 lg:py-28" aria-labelledby="best-title">
          <div className="container-x">
            <SectionHeading id="best-title" index="02" eyebrow="Favorieten" title="Onze bestsellers" link={{ href: "/winkel?sort=popular", label: "Bekijk alles" }} />
            <div className={`grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 ${bestsellers.length >= 3 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
              {bestsellers.map((p, i) => (
                <ProductCard key={p.id} p={p} index={i} />
              ))}
              {bestsellers.length % 4 !== 0 && bestsellers.length < 4 && (
                <div className="relative col-span-2 sm:col-span-1">
                  <PeekMascot className="absolute bottom-full left-1/2 -translate-x-1/2" size="clamp(5rem, 16vw, 7rem)" />
                  <DiscoverTile index={bestsellers.length} />
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ───────── BRAND STORY ───────── */}
      {home.showStory && (
        <section className="container-x py-20 lg:py-32" aria-labelledby="story-title">
          <div className="grid items-center gap-14 lg:grid-cols-12">
            <div className="relative lg:col-span-5">
              <div className="arch relative aspect-[4/5] bg-ivory" data-reveal="image">
                <Image src={home.storyImage} alt="Kayseri mantısı met yoghurt en paprikasaus" fill sizes="(min-width:1024px) 40vw, 92vw" className="object-cover" />
              </div>
              <div className="absolute -bottom-8 -right-4 hidden bg-red px-7 py-6 text-white shadow-[var(--shadow-lift)] sm:block lg:-right-10">
                <SitOnEdge size="6.5rem" className="right-3" />
                <p className="font-display text-5xl leading-none">{s.business.foundedYear}</p>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em]">Sindsdien maken wij mantı</p>
              </div>
            </div>
            <div className="lg:col-span-6 lg:col-start-7" data-reveal>
              <p className="eyebrow eyebrow-rule">{home.storyEyebrow}</p>
              <h2 id="story-title" className="display-lg mt-5 text-balance">{home.storyTitle}</h2>
              <p className="mt-7 text-lg leading-relaxed text-ink-soft">{home.storyText}</p>
              <dl className="relative mt-10 grid grid-cols-2 gap-8 border-t border-line pt-8">
                <SitOnEdge size="4.75rem" className="right-2 sm:hidden" intro={["enter", "wave"]} />
                <div>
                  <dt className="sr-only">Soorten mantı</dt>
                  <dd className="font-display text-6xl text-red">100+</dd>
                  <p className="mt-2 text-sm text-stone">soorten mantı langs de Zijderoute, van China tot Anatolië</p>
                </div>
                <div>
                  <dt className="sr-only">Landen</dt>
                  <dd className="font-display text-6xl text-red">12</dd>
                  <p className="mt-2 text-sm text-stone">landen waar mantı op eigen wijze wordt gegeten</p>
                </div>
              </dl>
              <Link href="/over-ons" className="btn btn-dark mt-10">Ons verhaal</Link>
            </div>
          </div>
        </section>
      )}

      {/* ───────── FEATURED (editorial spotlight) ───────── */}
      {home.showFeatured && featured.length > 0 && (
        <section className="border-t border-line py-20 lg:py-28" aria-labelledby="feat-title">
          <div className="container-x">
            <SectionHeading id="feat-title" index="03" eyebrow="Uitgelicht" title="Klaar om te koken" />
            <div className="space-y-20 lg:space-y-28">
              {featured.map((p, i) => {
                const unit = effectiveUnitPrice(p);
                return (
                  <article key={p.id} className={`grid items-center gap-10 lg:grid-cols-12 ${i % 2 ? "" : ""}`}>
                    <div className={`relative lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}>
                    <Link href={`/product/${p.slug}`} className="group relative block aspect-[5/4] overflow-hidden rounded-sm bg-ivory" data-reveal="image">
                      {p.hoverImage && <Image src={p.hoverImage} alt={p.imageAlt} fill sizes="(min-width:1024px) 58vw, 92vw" className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] group-hover:scale-105" />}
                      {p.image && (
                        <span className="absolute bottom-6 right-6 w-[34%] max-w-[12rem] drop-shadow-[0_20px_24px_rgba(0,0,0,0.3)] transition-transform duration-700 group-hover:-translate-y-2 group-hover:rotate-2">
                          <Image src={p.image} alt="" width={780} height={900} sizes="12rem" className="h-auto w-full" />
                        </span>
                      )}
                    </Link>
                    {i === 0 && p.image && (
                      <div className="pointer-events-none absolute bottom-4 right-[calc(min(34%,12rem)+0.5rem)] sm:bottom-6">
                        <div className="pointer-events-auto">
                          <OkanMascot flip size="clamp(4.5rem, 15vw, 8.5rem)" hiddenUntilIntro intro={["enter", "point", "ok"]} ambient={["point", "look", "jump"]} ambientEvery={[10000, 16000]} interactive />
                        </div>
                      </div>
                    )}
                    </div>
                    <div className={`lg:col-span-5 ${i % 2 ? "lg:order-1 lg:pr-10" : "lg:pl-6"}`} data-reveal>
                      <p className="font-display text-7xl text-sand">{String(i + 1).padStart(2, "0")}</p>
                      <p className="eyebrow mt-2">{p.categoryName}</p>
                      <h3 className="display-md mt-3">{p.name}</h3>
                      {p.subtitle && <p className="mt-2 font-display text-xl italic text-ink-soft">{p.subtitle}</p>}
                      {p.shortDescription && <p className="mt-5 text-lg text-ink-soft">{p.shortDescription}</p>}
                      <ul className="mt-6 flex flex-wrap gap-2 text-xs font-semibold">
                        {p.temperature === "frozen" && (
                          <li className="badge badge-outline"><IconSnow size={13} className="text-red" /> Diepvries</li>
                        )}
                        {p.packageSize && <li className="badge badge-outline">{p.packageSize}</li>}
                      </ul>
                      <div className="mt-8 flex items-center gap-6">
                        <Link href={`/product/${p.slug}`} className="btn btn-primary">Bekijk product</Link>
                        <span className="font-display text-2xl">{unit != null ? formatPrice(unit) : <span className="text-base text-stone">Prijs volgt</span>}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ───────── WHY OKAN MANTI ───────── */}
      {home.showWhy && home.whyItems.length > 0 && (
        <section className="bg-ivory py-20 lg:py-28" aria-labelledby="why-title">
          <div className="container-x">
            <div className="mb-14 max-w-2xl" data-reveal>
              <p className="eyebrow eyebrow-rule">04 — Onze belofte</p>
              <HeadingHop>
                <h2 id="why-title" className="display-lg mt-5">{home.whyTitle}</h2>
              </HeadingHop>
            </div>
            <ul className="grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
              {home.whyItems.map((w, i) => {
                const Icon = whyIcons[i % whyIcons.length];
                return (
                  <li key={w.title} className="group bg-paper p-8 transition-colors duration-500 hover:bg-white lg:p-10" data-reveal style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}>
                    <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-line text-red transition-colors duration-500 group-hover:border-red group-hover:bg-red group-hover:text-white">
                      <Icon size={26} />
                    </span>
                    <h3 className="mt-6 font-display text-2xl">{w.title}</h3>
                    <p className="mt-3 text-[0.95rem] leading-relaxed text-stone">{w.text}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* ───────── PROMO ───────── */}
      {home.showPromo && s.promo.enabled && (
        <section className="container-x py-20 lg:py-28" aria-labelledby="promo-title">
          <SignaturePromo
            eyebrow={s.promo.eyebrow}
            title={s.promo.title}
            text={s.promo.text}
            cta={s.promo.cta}
            href={s.promo.href}
            image={s.promo.image}
            pack={PACKS[s.promo.href.split("/").pop() ?? ""] ?? DEFAULT_PACK}
            packAlt="Verpakking Okan Mantı"
          />
        </section>
      )}

      <RecentlyViewed />

      {/* ───────── NEWSLETTER ───────── */}
      {home.showNewsletter && (
        <section className="container-x pb-8 pt-8" aria-labelledby="nl-title">
          <div className="grid items-center gap-10 border-y border-line py-16 lg:grid-cols-2 lg:py-20">
            <div data-reveal>
              <p className="eyebrow eyebrow-rule">Bizi takip edin · Volg ons</p>
              <h2 id="nl-title" className="display-md mt-5 text-balance">{s.newsletter.title}</h2>
              <p className="mt-4 max-w-lg text-lg text-stone">{s.newsletter.text}</p>
            </div>
            <div data-reveal>
              <NewsletterForm consentText={s.newsletter.consentText} source="home" />
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function renderHeroTitle(title: string) {
  // Emphasise the final word in italic red, e.g. "…van <em>Turkije.</em>"
  const words = title.trim().split(" ");
  if (words.length < 3) return title;
  const last = words.pop();
  return (
    <>
      {words.join(" ")} <em className="font-display italic text-red">{last}</em>
    </>
  );
}

function SingleCategory({
  c,
  products,
}: {
  c: { slug: string; name: string; description: string | null; image: string | null; productCount: number };
  products: { slug: string; name: string; subtitle: string | null; image: string | null; imageAlt: string }[];
}) {
  return (
    <div className="grid items-stretch gap-6 lg:grid-cols-12">
      <Link href={`/categorie/${c.slug}`} className="group relative block min-h-[26rem] overflow-hidden rounded-sm bg-ink text-white lg:col-span-7" data-reveal>
        {c.image && <Image src={c.image} alt="" fill sizes="(min-width:1024px) 58vw, 92vw" className="object-cover opacity-85 transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] group-hover:scale-105" />}
        <span className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
        <span className="absolute inset-x-0 bottom-0 p-8 sm:p-10">
          <span className="block text-xs font-bold uppercase tracking-[0.2em] text-white/80">{c.productCount} {c.productCount === 1 ? "product" : "producten"}</span>
          <span className="mt-2 block font-display text-5xl sm:text-6xl">{c.name}</span>
          {c.description && <span className="mt-3 block max-w-md text-white/85">{c.description}</span>}
          <span className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em]">Ontdek {c.name} <IconArrow size={16} className="transition-transform group-hover:translate-x-1" /></span>
        </span>
      </Link>
      <ul className="grid gap-6 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
        {products.slice(0, 2).map((p, i) => (
          <li key={p.slug} data-reveal style={{ ["--reveal-delay" as string]: `${(i + 1) * 100}ms` }}>
            <Link href={`/product/${p.slug}`} className="group flex h-full items-center gap-6 rounded-sm bg-ivory p-6 transition-colors hover:bg-sand">
              <span className="relative block aspect-[4/5] w-28 flex-none sm:w-32">
                {p.image && <Image src={p.image} alt={p.imageAlt} fill sizes="128px" className="object-contain transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-105" />}
              </span>
              <span>
                <span className="block font-display text-2xl leading-tight group-hover:text-red">{p.name}</span>
                {p.subtitle && <span className="mt-1 block text-sm text-stone">{p.subtitle}</span>}
                <span className="mt-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-red">Bekijk <IconArrow size={14} /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DiscoverTile({ index }: { index: number }) {
  return (
    <Link href="/winkel" className="group relative flex h-full min-h-[18rem] flex-col items-center justify-center overflow-hidden rounded-t-full border border-line bg-paper p-10 text-center transition-colors hover:border-red sm:col-span-1" data-reveal style={{ ["--reveal-delay" as string]: `${index * 80}ms` }}>
      <LogoMark className="h-16 w-auto transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" />
      <span className="mt-6 font-display text-3xl leading-tight">Ontdek ons hele assortiment</span>
      <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-red">Naar de winkel <IconArrow size={14} className="transition-transform group-hover:translate-x-1" /></span>
    </Link>
  );
}
