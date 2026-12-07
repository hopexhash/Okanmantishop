"use client";

import { CelebratingMascot } from "../mascot/scenes";

import Link from "@/i18n/link";
import { useActionState, useEffect, useId } from "react";
import { track } from "@/lib/track";
import { subscribeNewsletter, type FormState } from "@/app/actions/public";
import { IconArrow } from "../icons";
import { useT } from "@/i18n/client";

export function NewsletterForm({ consentText, source = "website", tone = "light" }: { consentText: string; source?: string; tone?: "light" | "dark" }) {
  const [state, action, pending] = useActionState<FormState, FormData>(subscribeNewsletter, null);
  const id = useId();
  const t = useT();
  const dark = tone === "dark";
  // Only after the server action actually succeeded.
  useEffect(() => {
    if (state?.ok) track("newsletter_signup", { source });
  }, [state, source]);
  if (state?.ok) {
    return (
      <div role="status" className={`flex items-center gap-4 rounded-sm p-5 ${dark ? "bg-white/10" : "bg-white"} animate-fade-up`}>
        <CelebratingMascot size="6rem" className={dark ? "om-on-dark" : ""} />
        <p className="font-semibold">{state.message}</p>
      </div>
    );
  }
  return (
    <form action={action} noValidate className="w-full">
      <input type="hidden" name="source" value={source} />
      <div aria-hidden className="absolute -left-[9999px]"><label>{t("newsletter.honeypot")}<input name="company" tabIndex={-1} autoComplete="off" /></label></div>
      <div className={`flex items-stretch border-b-2 ${dark ? "border-white/70 focus-within:border-white" : "border-ink focus-within:border-red"} transition-colors`}>
        <label htmlFor={`${id}-email`} className="sr-only">{t("newsletter.emailLabel")}</label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={t("newsletter.emailPlaceholder")}
          aria-invalid={!!state?.errors?.email}
          aria-describedby={state?.errors?.email ? `${id}-err` : undefined}
          className={`min-w-0 flex-1 bg-transparent py-3 text-lg outline-none ${dark ? "placeholder:text-white/95" : "placeholder:text-stone"}`}
        />
        <button type="submit" disabled={pending} className={`inline-flex items-center gap-2 pl-4 text-xs font-bold uppercase tracking-[0.16em] transition-colors ${dark ? "hover:text-white/95" : "text-red hover:text-ink"}`}>
          {pending ? t("newsletter.busy") : t("newsletter.subscribe")} <IconArrow size={16} />
        </button>
      </div>
      <label className={`mt-4 flex items-start gap-3 text-[0.82rem] leading-relaxed ${dark ? "text-white/95" : "text-stone"}`}>
        <input type="checkbox" name="consent" className={`checkbox ${dark ? "accent-white" : ""}`} required aria-invalid={!!state?.errors?.consent} />
        <span>
          {consentText} {t("newsletter.readOur")}<Link href="/privacy" className="underline underline-offset-2">{t("newsletter.privacyPolicy")}</Link>{t("newsletter.readOurAfter")}
        </span>
      </label>
      {state && !state.ok && (
        <p id={`${id}-err`} role="alert" className={`mt-3 text-sm font-semibold ${dark ? "text-white" : "text-red"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
