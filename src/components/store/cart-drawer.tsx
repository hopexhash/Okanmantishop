"use client";

import Image from "next/image";
import Link from "@/i18n/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { formatPrice } from "@/lib/money";
import { IconClose, IconSnow, IconTrash } from "../icons";
import { OkanMascot } from "../mascot/okan-mascot";
import { QuantityStepper } from "./quantity";
import { useShop } from "./shop-state";
import { useQuote } from "./use-quote";
import { useT } from "@/i18n/client";
import { euros, toItem, track } from "@/lib/track";

export function CartDrawer() {
  const { drawerOpen, setDrawerOpen, cart, setQuantity, removeFromCart, cartCount, lastAdded } = useShop();
  const { quote, loading } = useQuote({}, drawerOpen);
  const t = useT();
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => setDrawerOpen(false), [pathname, setDrawerOpen]);
  // GA4 view_cart when the visitor opens the drawer themselves (not the automatic open after add-to-cart).
  useEffect(() => {
    if (!drawerOpen || cart.length === 0 || (lastAdded && Date.now() - lastAdded.at < 1500)) return;
    track("view_cart", {
      currency: "EUR",
      value: euros(cart.reduce((s, l) => s + l.unitPrice * l.quantity, 0)),
      items: cart.map((l) => toItem({ slug: l.slug, id: l.productId, name: l.name, variant: l.packageSize, priceCents: l.unitPrice, quantity: l.quantity })),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawerOpen]);
  useEffect(() => {
    if (!drawerOpen) return;
    document.body.style.overflow = "hidden";
    const prev = document.activeElement as HTMLElement | null;
    setTimeout(() => panelRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [drawerOpen, setDrawerOpen]);

  const recentlyAdded = lastAdded && Date.now() - lastAdded.at < 4000;
  const subtotal = quote?.totals.subtotal ?? cart.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const hasFrozen = quote?.lines.some((l) => l.temperature === "frozen");

  return (
    <div className={`fixed inset-0 z-[55] ${drawerOpen ? "" : "pointer-events-none"}`} aria-hidden={!drawerOpen} inert={!drawerOpen}>
      <div className={`absolute inset-0 bg-ink/40 transition-opacity duration-300 ${drawerOpen ? "opacity-100" : "opacity-0"}`} onClick={() => setDrawerOpen(false)} />
      <aside
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={t("cart.title")}
        className={`absolute inset-y-0 right-0 flex w-full max-w-[28rem] flex-col bg-paper shadow-[var(--shadow-lift)] outline-none transition-transform duration-[450ms] ease-[var(--ease-out-soft)] ${drawerOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <p className="font-display text-2xl">
            {t("cart.title")} <span className="text-base text-stone">({cartCount})</span>
          </p>
          <button type="button" onClick={() => setDrawerOpen(false)} className="-mr-2 inline-flex h-11 w-11 items-center justify-center" aria-label={t("cart.close")}>
            <IconClose />
          </button>
        </div>

        {recentlyAdded && (
          <div className="flex animate-fade-in items-center gap-3 border-b border-line bg-ivory px-6 py-2">
            <OkanMascot key={lastAdded.at} size="4.5rem" hiddenUntilIntro autoplay intro={["enter", "celebrate"]} />
            <p role="status" className="text-sm">
              {t("cart.addedBefore")}<span className="font-semibold">{lastAdded.name}</span>{t("cart.addedAfter")}
            </p>
          </div>
        )}

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <OkanMascot pose="rest" size="9rem" interactive label={t("cart.mascotNap")} className="mb-6" />
            <p className="font-display text-3xl">{t("cart.empty")}</p>
            <p className="mt-2 text-stone">{t("cart.emptyText")}</p>
            <Link href="/producten" className="btn btn-primary mt-8">{t("cart.discoverProducts")}</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {cart.map((item) => {
                const line = quote?.lines.find((l) => l.productId === item.productId && (l.variantId ?? null) === (item.variantId ?? null));
                return (
                  <li key={`${item.productId}-${item.variantId ?? 0}`} className="flex gap-4 py-5">
                    <Link href={`/product/${item.slug}`} className="relative h-28 w-24 flex-none overflow-hidden rounded-sm bg-ivory">
                      {item.image && <Image src={item.image} alt={item.name} fill sizes="96px" className="object-contain p-1.5" />}
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <Link href={`/product/${item.slug}`} className="font-display text-lg leading-tight hover:text-red">{item.name}</Link>
                        <button type="button" onClick={() => removeFromCart(item.productId, item.variantId)} className="-mr-1 -mt-1 inline-flex h-8 w-8 flex-none items-center justify-center text-stone hover:text-red" aria-label={t("cart.removeItem", { name: item.name })}>
                          <IconTrash size={18} />
                        </button>
                      </div>
                      {item.packageSize && <p className="text-sm text-stone">{item.packageSize}</p>}
                      {line?.issue && <p className="mt-1 text-xs font-semibold text-red">{line.issue}</p>}
                      <div className="mt-auto flex items-end justify-between pt-3">
                        <QuantityStepper size="sm" value={item.quantity} max={line?.maxQuantity ?? 99} onChange={(n) => setQuantity(item.productId, item.variantId, n)} label={t("cart.quantityOf", { name: item.name })} />
                        <p className="font-semibold">{formatPrice((line?.unitPrice ?? item.unitPrice) * item.quantity)}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            {quote?.removed.map((r) => (
              <p key={r.productId} className="border-t border-line bg-ivory px-6 py-2 text-xs text-red">{r.reason}</p>
            ))}
            <div className="border-t border-line bg-white px-6 py-6">
              {hasFrozen && (
                <p className="mb-4 flex items-center gap-2 text-xs text-stone">
                  <IconSnow size={16} className="text-red" /> {t("cart.frozenNotice")}
                </p>
              )}
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold uppercase tracking-[0.14em]">{t("cart.subtotal")}</span>
                <span className={`font-display text-2xl transition-opacity ${loading ? "opacity-50" : ""}`}>{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-stone">{t("cart.drawerVatNote")}</p>
              <div className="mt-5 grid gap-2">
                <Link href="/afrekenen" className="btn btn-primary btn-block">{t("cart.checkout")}</Link>
                <Link href="/winkelwagen" className="btn btn-outline btn-block">{t("cart.viewCart")}</Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
