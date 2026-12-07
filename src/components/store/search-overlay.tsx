"use client";

import Image from "next/image";
import Link from "@/i18n/link";
import { useLocalizedRouter } from "@/i18n/link";
import { useEffect, useId, useRef, useState } from "react";
import { formatPrice } from "@/lib/money";
import { IconArrow, IconClose, IconSearch } from "../icons";
import { useT } from "@/i18n/client";

type Suggestion = { slug: string; name: string; image: string | null; price: number | null; category: string | null; packageSize: string | null };

export function SearchOverlay({
  open,
  onClose,
  categories,
}: {
  open: boolean;
  onClose: () => void;
  categories: { slug: string; name: string }[];
}) {
  const tr = useT();
  const router = useLocalizedRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 30);
      document.body.style.overflow = "hidden";
    } else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d: { results: Suggestion[] }) => {
          setResults(d.results ?? []);
          setActive(-1);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 160);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (active >= 0 && results[active]) router.push(`/product/${results[active].slug}`);
    else if (q.trim()) router.push(`/zoeken?q=${encodeURIComponent(q.trim())}`);
    onClose();
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={tr("search.dialogLabel")}>
      <div className="absolute inset-0 animate-fade-in bg-ink/45 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative animate-fade-up bg-paper shadow-[var(--shadow-lift)]">
        <div className="container-x py-5 sm:py-8">
          <form onSubmit={submit} role="search" className="flex items-center gap-3 border-b-2 border-ink pb-3">
            <IconSearch className="text-red" />
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") onClose();
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActive((a) => Math.min(results.length - 1, a + 1));
                }
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActive((a) => Math.max(-1, a - 1));
                }
              }}
              type="search"
              placeholder={tr("search.placeholder")}
              className="min-w-0 flex-1 bg-transparent font-display text-2xl outline-none placeholder:text-stone/60 sm:text-4xl"
              role="combobox"
              aria-expanded={results.length > 0}
              aria-controls={listId}
              aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
              aria-autocomplete="list"
              autoComplete="off"
              enterKeyHint="search"
            />
            <button type="button" onClick={onClose} className="inline-flex h-11 w-11 items-center justify-center" aria-label={tr("search.close")}>
              <IconClose />
            </button>
          </form>

          <div className="max-h-[65vh] overflow-y-auto pt-6">
            {q.trim().length < 2 ? (
              <div>
                <p className="eyebrow mb-3">{tr("search.quickLinks")}</p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <Link key={c.slug} href={`/categorie/${c.slug}`} onClick={onClose} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold transition-colors hover:border-ink">
                      {c.name}
                    </Link>
                  ))}
                  {["Kayseri", "Hingel", "Aardappel", "Rundvlees"].map((t) => (
                    <button key={t} type="button" onClick={() => setQ(t)} className="rounded-full border border-line px-4 py-2 text-sm text-stone transition-colors hover:border-ink hover:text-ink">
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            ) : loading && results.length === 0 ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {[0, 1].map((i) => (
                  <li key={i} className="flex items-center gap-4">
                    <span className="skeleton h-20 w-16 rounded-sm" />
                    <span className="flex-1 space-y-2"><span className="skeleton block h-4 w-2/3" /><span className="skeleton block h-3 w-1/3" /></span>
                  </li>
                ))}
              </ul>
            ) : results.length === 0 ? (
              <div className="py-4">
                <p className="font-display text-2xl">{tr("search.noResults", { q })}</p>
                <p className="mt-2 text-stone">{tr("search.tryAnother")}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <Link key={c.slug} href={`/categorie/${c.slug}`} onClick={onClose} className="btn btn-outline btn-sm">
                      {c.name}
                    </Link>
                  ))}
                  <Link href="/producten" onClick={onClose} className="btn btn-primary btn-sm">{tr("search.allProducts")}</Link>
                </div>
              </div>
            ) : (
              <>
                <ul id={listId} role="listbox" className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
                  {results.map((r, i) => (
                    <li key={r.slug} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                      <Link
                        href={`/product/${r.slug}`}
                        onClick={onClose}
                        className={`group flex items-center gap-4 rounded-sm p-2 transition-colors hover:bg-ivory ${i === active ? "bg-ivory" : ""}`}
                      >
                        <span className="relative h-20 w-16 flex-none overflow-hidden rounded-sm bg-ivory">
                          {r.image && <Image src={r.image} alt="" aria-hidden fill sizes="64px" className="object-contain p-1" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs uppercase tracking-[0.14em] text-stone">{r.category}</span>
                          <span className="block font-display text-xl leading-tight group-hover:text-red">{r.name}</span>
                          <span className="text-sm text-stone">{r.price != null ? formatPrice(r.price) : tr("search.priceTba")}{r.packageSize ? ` · ${r.packageSize}` : ""}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={`/zoeken?q=${encodeURIComponent(q.trim())}`} onClick={onClose} className="mt-6 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-red">
                  {tr("search.viewAll")} <IconArrow size={16} />
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
