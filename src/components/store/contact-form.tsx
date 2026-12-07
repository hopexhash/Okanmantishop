"use client";

import Link from "@/i18n/link";
import { useActionState, useEffect } from "react";
import { track } from "@/lib/track";
import { submitContact, type FormState } from "@/app/actions/public";
import { CelebratingMascot } from "../mascot/scenes";
import { useT } from "@/i18n/client";

export function ContactForm() {
  const t = useT();
  const [state, action, pending] = useActionState<FormState, FormData>(submitContact, null);
  // generate_lead only after the server confirmed the message was stored.
  useEffect(() => {
    if (state?.ok) track("generate_lead", { form: "contact" });
  }, [state]);
  if (state?.ok)
    return (
      <div role="status" className="mt-8 flex items-center gap-5 rounded-sm bg-white p-6 animate-fade-up">
        <CelebratingMascot size="8rem" />
        <p className="font-semibold">{state.message}</p>
      </div>
    );
  const err = (k: string) => state?.errors?.[k];
  return (
    <form action={action} noValidate className="mt-8 grid gap-5 sm:grid-cols-2">
      <div aria-hidden className="absolute -left-[9999px]"><input name="company" tabIndex={-1} autoComplete="off" /></div>
      <div className="sm:col-span-1">
        <label className="field-label" htmlFor="c-name">{t("contact.name")} *</label>
        <input id="c-name" name="name" className="field" autoComplete="name" required aria-invalid={!!err("name")} />
        {err("name") && <p className="field-error">{err("name")}</p>}
      </div>
      <div>
        <label className="field-label" htmlFor="c-email">{t("contact.email")} *</label>
        <input id="c-email" name="email" type="email" className="field" autoComplete="email" required aria-invalid={!!err("email")} />
        {err("email") && <p className="field-error">{err("email")}</p>}
      </div>
      <div>
        <label className="field-label" htmlFor="c-phone">{t("contact.phone")}</label>
        <input id="c-phone" name="phone" type="tel" className="field" autoComplete="tel" />
      </div>
      <div>
        <label className="field-label" htmlFor="c-subject">{t("contact.subject")}</label>
        <input id="c-subject" name="subject" className="field" />
      </div>
      <div className="sm:col-span-2">
        <label className="field-label" htmlFor="c-msg">{t("contact.message")} *</label>
        <textarea id="c-msg" name="message" className="field" required aria-invalid={!!err("message")} />
        {err("message") && <p className="field-error">{err("message")}</p>}
      </div>
      <label className="flex items-start gap-3 text-sm text-stone sm:col-span-2">
        <input type="checkbox" name="privacy" className="checkbox" required aria-invalid={!!err("privacy")} />
        <span>{t("contact.privacyConsent")}<Link href="/privacy" className="link-red">{t("contact.privacyPolicy")}</Link>{t("contact.privacyConsentAfter")}</span>
      </label>
      {state && !state.ok && <p role="alert" className="text-sm font-semibold text-red sm:col-span-2">{state.message}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="btn btn-primary">{pending ? t("contact.sending") : t("contact.send")}</button>
      </div>
    </form>
  );
}
