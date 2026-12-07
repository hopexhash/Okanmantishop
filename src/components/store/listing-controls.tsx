"use client";

import Link from "@/i18n/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { IconClose } from "../icons";
import { useT } from "@/i18n/client";

const SORT_OPTIONS = [
  ["popular", "sortPopular"],
  ["price-asc", "sortPriceAsc"],
  ["price-desc", "sortPriceDesc"],
  ["newest", "sortNewest"],
  ["name", "sortName"],
] as const;

const TYPE_OPTIONS = [
  ["frozen", "typeFrozen"],
  ["chilled", "typeChilled"],
  ["ambient", "typeAmbient"],
] as const;

export function ListingControls({
  basePath,
  categories,
  lockedCategory,
  dietaryOptions,
  priceBounds,
  resultCount,
  activeFilters,
}: {
  basePath: string;
  categories: { slug: string; name: string; count: number }[];
  lockedCategory?: string;
  dietaryOptions: string[];
  priceBounds: { min: number | null; max: number | null };
  resultCount: number;
  activeFilters: number;
}) {
  const t = useT();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [min, setMin] = useState(sp.get("min") ?? "");
  const [max, setMax] = useState(sp.get("max") ?? "");

  useEffect(() => {
    setMin(sp.get("min") ?? "");
    setMax(sp.get("max") ?? "");
  }, [sp]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) (v == null || v === "" ? next.delete(k) : next.set(k, v));
    start(() => router.replace(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false }));
  };
  const hasPrices = priceBounds.min != null;

  const filters = (
    <div className="space-y-9">
      {!lockedCategory && categories.length > 0 && (
        <fieldset>
          <legend className="eyebrow mb-4 text-ink!">{t("shop.categoryEyebrow")}</legend>
          <ul className="space-y-1">
            <li>
              <button type="button" onClick={() => update({ categorie: null })} className={`flex w-full items-center justify-between py-1.5 text-left text-[0.95rem] ${!sp.get("categorie") ? "font-bold text-red" : "hover:text-red"}`}>
                {t("shop.allProducts")}
              </button>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <button type="button" onClick={() => update({ categorie: c.slug })} className={`flex w-full items-center justify-between py-1.5 text-left text-[0.95rem] ${sp.get("categorie") === c.slug ? "font-bold text-red" : "hover:text-red"}`} aria-pressed={sp.get("categorie") === c.slug}>
                  {c.name} <span className="text-xs text-stone">{c.count}</span>
                </button>
              </li>
            ))}
          </ul>
        </fieldset>
      )}
      {lockedCategory && categories.length > 1 && (
        <div>
          <p className="eyebrow mb-4 text-ink!">{t("shop.categories")}</p>
          <ul className="space-y-1">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/categorie/${c.slug}`} className={`block py-1.5 text-[0.95rem] ${c.slug === lockedCategory ? "font-bold text-red" : "hover:text-red"}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <fieldset>
        <legend className="eyebrow mb-4 text-ink!">{t("shop.priceLegend")}</legend>
        {hasPrices ? (
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              update({ min, max });
            }}
          >
            <label className="sr-only" htmlFor="pmin">{t("shop.minPrice")}</label>
            <input id="pmin" inputMode="decimal" value={min} onChange={(e) => setMin(e.target.value)} placeholder={`${Math.floor((priceBounds.min ?? 0) / 100)}`} className="field min-h-10! py-2!" />
            <span className="text-stone">–</span>
            <label className="sr-only" htmlFor="pmax">{t("shop.maxPrice")}</label>
            <input id="pmax" inputMode="decimal" value={max} onChange={(e) => setMax(e.target.value)} placeholder={`${Math.ceil((priceBounds.max ?? 0) / 100)}`} className="field min-h-10! py-2!" />
            <button type="submit" className="btn btn-dark btn-sm px-3!">OK</button>
          </form>
        ) : (
          <p className="text-sm text-stone">{t("shop.pricesSoon")}</p>
        )}
      </fieldset>

      <fieldset>
        <legend className="eyebrow mb-4 text-ink!">{t("shop.availability")}</legend>
        <label className="flex cursor-pointer items-center gap-3 text-[0.95rem]">
          <input type="checkbox" className="checkbox mt-0!" checked={sp.get("voorraad") === "1"} onChange={(e) => update({ voorraad: e.target.checked ? "1" : null })} />
          {t("shop.inStockOnly")}
        </label>
      </fieldset>

      <fieldset>
        <legend className="eyebrow mb-4 text-ink!">{t("shop.productType")}</legend>
        <div className="flex flex-wrap gap-2">
          {TYPE_OPTIONS.map(([v, label]) => {
            const on = sp.get("type") === v;
            return (
              <button key={v} type="button" aria-pressed={on} onClick={() => update({ type: on ? null : v })} className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink"}`}>
                {t(`shop.${label}`)}
              </button>
            );
          })}
        </div>
      </fieldset>

      {dietaryOptions.length > 0 && (
        <fieldset>
          <legend className="eyebrow mb-4 text-ink!">{t("shop.diet")}</legend>
          <div className="flex flex-wrap gap-2">
            {dietaryOptions.map((d) => {
              const on = sp.get("dieet") === d;
              return (
                <button key={d} type="button" aria-pressed={on} onClick={() => update({ dieet: on ? null : d })} className={`rounded-full border px-3.5 py-1.5 text-sm capitalize transition-colors ${on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink"}`}>
                  {d}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {activeFilters > 0 && (
        <Link href={sp.get("q") ? `${basePath}?q=${encodeURIComponent(sp.get("q")!)}` : basePath} className="inline-flex items-center gap-2 text-sm font-semibold text-red">
          <IconClose size={16} /> {t("shop.clearAllFilters")}
        </Link>
      )}
    </div>
  );

  return (
    <>
      <aside className="hidden lg:row-span-2 lg:block" aria-label={t("shop.filters")}>
        <div className="sticky top-28">{filters}</div>
      </aside>

      {/* toolbar */}
      <div className="flex items-center justify-between gap-3 border-y border-line py-3 lg:col-start-2 lg:row-start-1 lg:-mb-4 lg:border-t-0 lg:pt-0">
        <p className={`text-sm text-stone transition-opacity ${pending ? "opacity-50" : ""}`} aria-live="polite">
          {t(resultCount === 1 ? "shop.productCountOne" : "shop.productCount", { n: resultCount })}
        </p>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setOpen(true)} className="btn btn-outline btn-sm lg:hidden">
            {t("shop.filters")}{activeFilters ? ` (${activeFilters})` : ""}
          </button>
          <label htmlFor="sort" className="sr-only">{t("shop.sort")}</label>
          <select id="sort" value={sp.get("sort") ?? "popular"} onChange={(e) => update({ sort: e.target.value === "popular" ? null : e.target.value })} className="field min-h-10! w-auto! py-2! text-sm">
            {SORT_OPTIONS.map(([v, l]) => (
              <option key={v} value={v}>{t(`shop.${l}`)}</option>
            ))}
          </select>
        </div>
      </div>

      {/* mobile filter sheet */}
      <div className={`fixed inset-0 z-[60] lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open} inert={!open}>
        <div className={`absolute inset-0 bg-ink/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
        <div role="dialog" aria-modal="true" aria-label={t("shop.filters")} className={`absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-paper p-6 pb-28 transition-transform duration-[450ms] ease-[var(--ease-out-soft)] ${open ? "translate-y-0" : "translate-y-full"}`}>
          <div className="mb-6 flex items-center justify-between">
            <p className="font-display text-2xl">{t("shop.filters")}</p>
            <button type="button" onClick={() => setOpen(false)} className="inline-flex h-11 w-11 items-center justify-center" aria-label={t("shop.closeFilters")}><IconClose /></button>
          </div>
          {filters}
          <div className="fixed inset-x-0 bottom-0 border-t border-line bg-paper p-4">
            <button type="button" onClick={() => setOpen(false)} className="btn btn-primary btn-block">{t(resultCount === 1 ? "shop.showProductsOne" : "shop.showProducts", { n: resultCount })}</button>
          </div>
        </div>
      </div>
    </>
  );
}
