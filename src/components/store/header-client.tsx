"use client";

import Image from "next/image";
import Link from "@/i18n/link";
import { useInternalPathname, useLhref } from "@/i18n/link";
import { useEffect, useRef, useState } from "react";
import { formatPrice } from "@/lib/money";
import { IconArrow, IconBag, IconChevronDown, IconClose, IconHeart, IconMail, IconMenu, IconPhone, IconSearch, IconUser } from "../icons";
import { Logo } from "../logo";
import { useShop } from "./shop-state";
import { SearchOverlay } from "./search-overlay";
import { LocaleSwitcher } from "./locale-switcher";
import { coverScreen, preloadCurtain, scrollToTop } from "./brand-curtain";
import { useT } from "@/i18n/client";

export type NavData = {
  categories: { slug: string; name: string; description: string | null; image: string | null; showInNav: boolean; count: number }[];
  popular: { slug: string; name: string; subtitle: string | null; image: string | null; imageAlt: string; price: number | null }[];
  promo: { title: string; href: string; image: string; cta: string } | null;
};

export function HeaderClient({ nav, isLoggedIn, phone, email }: { nav: NavData; isLoggedIn: boolean; phone: string; email: string }) {
  const t = useT();
  const pathname = useInternalPathname();
  const lhref = useLhref();
  const { cartCount, wishlist, setDrawerOpen, lastAdded, ready } = useShop();
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [bump, setBump] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    setMega(false);
    setMobile(false);
    setSearch(false);
  }, [pathname]);
  useEffect(() => {
    if (!lastAdded) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 500);
    return () => clearTimeout(t);
  }, [lastAdded]);
  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobile]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMega(false);
        setMobile(false);
      }
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement))) {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const navCats = nav.categories.filter((c) => c.showInNav);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const openMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMega(true);
  };
  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setMega(false), 140);
  };

  const navLink = "relative whitespace-nowrap py-2 text-[0.8rem] font-semibold uppercase tracking-[0.1em] xl:tracking-[0.14em] transition-opacity hover:opacity-75";
  const activeBar = (on: boolean) => (
    <span aria-hidden className={`absolute -bottom-0.5 left-0 h-[1.5px] bg-white transition-all duration-300 ${on ? "w-full" : "w-0"}`} />
  );

  return (
    <>
      <header
        className={`sticky top-0 z-40 bg-red text-white transition-shadow duration-300 ${scrolled || mega ? "shadow-[0_8px_24px_-12px_rgb(0_0_0/0.35)]" : ""}`}
        onMouseLeave={scheduleClose}
      >
        <div className="container-x flex h-[4.25rem] items-center justify-between gap-2 sm:gap-6 lg:h-[5rem]">
          {/* Logo (left) */}
          <Link
            href="/"
            aria-label={t("nav.logoLabel")}
            className="block flex-none"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              // Back to the top first, then the brand curtain, then a fresh homepage that opens with the banner.
              e.preventDefault();
              (async () => {
                if ("scrollRestoration" in history) history.scrollRestoration = "manual";
                await scrollToTop();
                await coverScreen();
                if (pathname === "/") window.location.reload();
                else window.location.assign(lhref("/"));
              })();
            }}
            onPointerEnter={preloadCurtain}
          >
            <Logo variant="white" className="h-6 w-auto min-[380px]:h-7 min-[400px]:h-8 sm:h-9 lg:h-11" priority />
          </Link>

          {/* Desktop navigation (centre) */}
          <div className="hidden flex-1 items-center justify-center lg:flex">
            <nav aria-label={t("nav.mainMenu")} className="hidden items-center gap-4 lg:flex xl:gap-7">
              <Link href="/" className={navLink} aria-current={isActive("/") ? "page" : undefined}>
                {t("nav.home")}{activeBar(pathname === "/")}
              </Link>
              <div onMouseEnter={openMega} className="relative">
                <button
                  type="button"
                  className={`${navLink} inline-flex items-center gap-1`}
                  aria-expanded={mega}
                  aria-controls="mega-menu"
                  onClick={() => setMega((v) => !v)}
                  onFocus={openMega}
                >
                  {t("nav.shop")} <IconChevronDown size={14} className={`transition-transform duration-300 ${mega ? "rotate-180" : ""}`} />
                  {activeBar(isActive("/producten") || isActive("/categorie") || isActive("/product"))}
                </button>
              </div>
              {navCats.slice(0, 3).map((c) => (
                <Link key={c.slug} href={`/categorie/${c.slug}`} className={navLink} onMouseEnter={scheduleClose}>
                  {c.name}
                  {activeBar(isActive(`/categorie/${c.slug}`))}
                </Link>
              ))}
              <Link href="/over-ons" className={navLink} onMouseEnter={scheduleClose}>
                {t("nav.about")}{activeBar(isActive("/over-ons"))}
              </Link>
              <Link href="/blog" className={navLink} onMouseEnter={scheduleClose}>
                {t("nav.blog")}{activeBar(isActive("/blog"))}
              </Link>
              <Link href="/contact" className={navLink} onMouseEnter={scheduleClose}>
                {t("nav.contact")}{activeBar(isActive("/contact"))}
              </Link>
            </nav>
          </div>


          {/* Right: actions */}
          <div className="flex flex-none items-center justify-end gap-0.5 sm:gap-1.5">
            <LocaleSwitcher className="mr-0.5 lg:mr-2" />
            <button type="button" className="inline-flex h-11 w-9 items-center justify-center transition-opacity hover:opacity-75 min-[380px]:w-10 sm:w-11" aria-label={t("nav.searchShortcut")} onClick={() => setSearch(true)}>
              <IconSearch />
            </button>
            <Link href={isLoggedIn ? "/account" : "/account/inloggen"} className="hidden h-11 w-11 items-center justify-center transition-opacity hover:opacity-75 sm:inline-flex" aria-label={isLoggedIn ? t("nav.myAccount") : t("nav.login")}>
              <IconUser />
            </Link>
            <Link href="/verlanglijst" className="relative hidden h-11 w-11 items-center justify-center transition-opacity hover:opacity-75 sm:inline-flex" aria-label={t("nav.wishlistCount", { n: wishlist.length })}>
              <IconHeart />
              {ready && wishlist.length > 0 && <Count n={wishlist.length} />}
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative inline-flex h-11 w-9 items-center justify-center transition-opacity hover:opacity-75 min-[380px]:w-10 sm:w-11 lg:-mr-2"
              aria-label={t("nav.openCart", { n: cartCount })}
            >
              <IconBag />
              {ready && cartCount > 0 && <Count n={cartCount} bump={bump} />}
            </button>
            <button
              type="button"
              className="-mr-2 inline-flex h-11 w-9 items-center justify-center min-[380px]:w-10 sm:w-11 lg:hidden"
              aria-label={t("nav.openMenu")}
              aria-expanded={mobile}
              aria-controls="mobile-nav"
              onClick={() => setMobile(true)}
            >
              <IconMenu />
            </button>
          </div>
        </div>

        {/* Mega menu */}
        <div
          id="mega-menu"
          onMouseEnter={openMega}
          className={`absolute inset-x-0 top-full hidden origin-top border-b border-line bg-paper text-ink shadow-[var(--shadow-lift)] transition-[opacity,transform,visibility] duration-300 lg:block ${
            mega ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
          }`}
        >
          <div className="container-x grid grid-cols-12 gap-10 py-10">
            <div className="col-span-4">
              <p className="eyebrow mb-5">{t("nav.categories")}</p>
              <ul className="space-y-1">
                {nav.categories.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/categorie/${c.slug}`} className="group flex items-center gap-4 rounded-sm py-2.5 pr-3 transition-colors hover:bg-ivory">
                      <span className="arch relative block h-16 w-14 flex-none bg-ivory">
                        {c.image && <Image src={c.image} alt="" aria-hidden fill sizes="56px" className="object-cover transition-transform duration-500 group-hover:scale-110" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-display text-2xl leading-tight transition-colors group-hover:text-red">{c.name}</span>
                        <span className="block text-sm text-stone">{c.count} {c.count === 1 ? t("nav.productSingular") : t("nav.productPlural")}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/producten" className="mt-6 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-red">
                {t("nav.viewAllProducts")} <IconArrow size={16} />
              </Link>
            </div>
            <div className="col-span-5 border-l border-line pl-10">
              <p className="eyebrow mb-5">{t("nav.popular")}</p>
              <ul className="grid grid-cols-3 gap-5">
                {nav.popular.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/product/${p.slug}`} className="group block">
                      <span className="relative mb-3 block aspect-[4/5] overflow-hidden rounded-sm bg-ivory">
                        {p.image && <Image quality={85} src={p.image} alt={p.imageAlt} fill sizes="160px" className="object-contain p-3 transition-transform duration-500 group-hover:scale-105" />}
                      </span>
                      <span className="block font-display text-lg leading-tight group-hover:text-red">{p.name}</span>
                      {p.price != null && <span className="text-sm text-stone">{formatPrice(p.price)}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            {nav.promo && (
              <Link href={nav.promo.href} className="group relative col-span-3 block min-h-[15rem] overflow-hidden rounded-sm bg-ink text-white">
                <Image quality={85} src={nav.promo.image} alt="" aria-hidden fill sizes="320px" className="object-cover opacity-70 transition-transform duration-700 group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-6">
                  <span className="mb-2 block font-display text-2xl leading-tight">{nav.promo.title}</span>
                  <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em]">
                    {nav.promo.cta} <IconArrow size={14} />
                  </span>
                </span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile navigation */}
      <div className={`fixed inset-0 z-50 lg:hidden ${mobile ? "" : "pointer-events-none"}`} aria-hidden={!mobile} inert={!mobile}>
        <div className={`absolute inset-0 bg-ink/40 transition-opacity duration-300 ${mobile ? "opacity-100" : "opacity-0"}`} onClick={() => setMobile(false)} />
        <div
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label={t("nav.menu")}
          className={`absolute inset-y-0 left-0 flex w-[min(88vw,24rem)] flex-col bg-paper transition-transform duration-[450ms] ease-[var(--ease-out-soft)] ${mobile ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex h-[4.5rem] items-center justify-between border-b border-line px-5">
            <Logo className="h-8 w-auto" />
            <button type="button" className="-mr-2 inline-flex h-11 w-11 items-center justify-center" aria-label={t("nav.closeMenu")} onClick={() => setMobile(false)}>
              <IconClose />
            </button>
          </div>
          <nav aria-label={t("nav.mobileMenu")} className="flex-1 overflow-y-auto px-5 py-6">
            <button type="button" onClick={() => setSearch(true)} className="mb-6 flex w-full items-center gap-3 rounded-sm border border-line bg-white px-4 py-3 text-left text-stone">
              <IconSearch size={18} /> {t("nav.searchPlaceholder")}
            </button>
            <p className="eyebrow mb-3">{t("nav.shop")}</p>
            <ul className="mb-8 grid grid-cols-2 gap-3">
              {nav.categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/categorie/${c.slug}`} className="group block">
                    <span className="arch relative mb-2 block aspect-[4/5] bg-ivory">
                      {c.image && <Image quality={85} src={c.image} alt="" aria-hidden fill sizes="45vw" className="object-cover" />}
                    </span>
                    <span className="font-display text-xl">{c.name}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/producten" className="flex aspect-[4/5] flex-col items-center justify-center rounded-t-full border border-dashed border-line text-center">
                  <span className="font-display text-xl">{t("nav.all")}</span>
                  <span className="text-xs uppercase tracking-[0.14em] text-stone">{t("nav.view")}</span>
                </Link>
              </li>
            </ul>
            <ul className="divide-y divide-line border-y border-line">
              {[
                ["/", t("nav.home")],
                ["/producten", t("nav.allProducts")],
                ["/over-ons", t("nav.about")],
                ["/blog", t("nav.blog")],
                ["/zakelijk", t("nav.business")],
                ["/veelgestelde-vragen", t("nav.faq")],
                ["/contact", t("nav.contact")],
                [isLoggedIn ? "/account" : "/account/inloggen", isLoggedIn ? t("nav.myAccount") : t("nav.loginRegister")],
                ["/verlanglijst", wishlist.length ? t("nav.wishlistCount", { n: wishlist.length }) : t("nav.wishlist")],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="flex items-center justify-between py-4 text-[0.95rem] font-semibold" aria-current={isActive(href) ? "page" : undefined}>
                    {label}
                    <IconArrow size={16} className="text-stone" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-2 border-t border-line bg-ivory px-5 py-5 text-sm">
            <a href={`tel:${phone.replace(/\s/g, "")}`} className="flex items-center gap-3"><IconPhone size={18} className="text-red" /> {phone}</a>
            <a href={`mailto:${email}`} className="flex items-center gap-3"><IconMail size={18} className="text-red" /> {email}</a>
          </div>
        </div>
      </div>

      <SearchOverlay open={search} onClose={() => setSearch(false)} categories={nav.categories} />
    </>
  );
}

function Count({ n, bump }: { n: number; bump?: boolean }) {
  return (
    <span
      className={`absolute right-0.5 top-1 inline-flex h-[1.15rem] min-w-[1.15rem] items-center justify-center rounded-full bg-white px-1 text-[0.65rem] font-bold leading-none text-red ${bump ? "animate-pop" : ""}`}
      aria-hidden
    >
      {n > 99 ? "99+" : n}
    </span>
  );
}
