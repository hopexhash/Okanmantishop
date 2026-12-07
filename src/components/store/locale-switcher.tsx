"use client";

import { useState } from "react";
import { LOCALES, LOCALE_COOKIE, LOCALE_LABELS, type Locale } from "@/i18n/config";
import { useLocale } from "@/i18n/client";
import { coverScreen, preloadCurtain } from "./brand-curtain";
import { useInternalPathname } from "@/i18n/link";
import { HREFLANG, localizePath } from "@/i18n/routing";

/** "Language" in the language being switched to (shown on the transition screen). */
const EYEBROW: Record<Locale, string> = { nl: "Taal", en: "Language", tr: "Dil" };

/**
 * NL / EN / TR switcher. Switching plays the brand curtain (like the opening animation) with the
 * new language's name, then opens the same page at its URL in that language (/en/…, /tr/…).
 * `tone` = colours for the red header ("light") or light surfaces ("dark").
 */
export function LocaleSwitcher({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  const current = useLocale();
  const [busy, setBusy] = useState(false);
  const internal = useInternalPathname();
  /** Same page in language `l`: the page's own hreflang link (articles have per-language slugs), else the mapped path. */
  const targetFor = (l: Locale) => {
    const alt = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${HREFLANG[l]}"]`)?.href;
    const base = alt ? new URL(alt).pathname : localizePath(internal, l);
    return base + window.location.search;
  };
  const choose = async (l: Locale) => {
    if (l === current || busy) return;
    setBusy(true);
    // Set the language cookie in the browser (no server round-trip that would re-render the page under the curtain).
    document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
    await coverScreen({ eyebrow: EYEBROW[l], name: LOCALE_LABELS[l].name });
    window.location.assign(targetFor(l));
  };
  return (
    <div role="group" aria-label="Language / Taal / Dil" className={`flex items-center gap-0.5 text-[0.72rem] font-bold tracking-[0.12em] ${className}`} onPointerEnter={preloadCurtain}>
      {LOCALES.map((l) => {
        const on = l === current;
        return (
          <button
            key={l}
            type="button"
            lang={l}
            aria-pressed={on}
            title={LOCALE_LABELS[l].name}
            onClick={() => choose(l)}
            className={`rounded-sm px-0.5 py-1 transition-colors min-[380px]:px-1 sm:px-1.5 ${
              tone === "light" ? (on ? "bg-white text-red" : "text-white/80 hover:text-white") : on ? "bg-ink text-white" : "text-stone hover:text-ink"
            }`}
          >
            {LOCALE_LABELS[l].short}
          </button>
        );
      })}
    </div>
  );
}
