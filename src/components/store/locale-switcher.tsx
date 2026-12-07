"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LOCALES, LOCALE_LABELS } from "@/i18n/config";
import { useLocale } from "@/i18n/client";
import { setLocale } from "@/i18n/actions";

/** NL / EN / TR switcher. `tone` = colours for the red header ("light") or light surfaces ("dark"). */
export function LocaleSwitcher({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  const current = useLocale();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div role="group" aria-label="Language / Taal / Dil" className={`flex items-center gap-0.5 text-[0.72rem] font-bold tracking-[0.12em] ${pending ? "opacity-60" : ""} ${className}`}>
      {LOCALES.map((l) => {
        const on = l === current;
        return (
          <button
            key={l}
            type="button"
            lang={l}
            aria-pressed={on}
            title={LOCALE_LABELS[l].name}
            onClick={() => {
              if (on) return;
              start(async () => {
                await setLocale(l);
                router.refresh();
              });
            }}
            className={`rounded-sm px-1.5 py-1 transition-colors ${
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
