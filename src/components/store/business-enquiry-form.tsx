"use client";

import Link from "@/i18n/link";
import { startTransition, useActionState, useEffect } from "react";
import { submitBusinessEnquiry, type FormState } from "@/app/actions/public";
import { BUSINESS_COUNTRIES, BUSINESS_TYPES } from "@/lib/business-enquiry-options";
import { CelebratingMascot } from "../mascot/scenes";
import { useT } from "@/i18n/client";
import { track } from "@/lib/track";

/** Business / wholesale enquiry form (/zakelijk). Success is shown only after the server action succeeded. */
export function BusinessEnquiryForm() {
  const t = useT();
  const [state, action, pending] = useActionState<FormState, FormData>(submitBusinessEnquiry, null);
  useEffect(() => {
    if (state?.ok) track("generate_lead", { form: "business" });
  }, [state]);

  if (state?.ok)
    return (
      <div role="status" className="mt-8 flex items-center gap-5 rounded-sm bg-white p-6 animate-fade-up">
        <CelebratingMascot size="8rem" />
        <p className="font-semibold">{state.message}</p>
      </div>
    );

  const err = (k: string) => state?.errors?.[k];
  const val = (k: string) => state?.values?.[k] ?? "";
  // Submitting via onSubmit (instead of <form action>) keeps the typed values when validation fails.
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => action(fd));
  };
  const field = (name: string, label: string, opts: { type?: string; autoComplete?: string; required?: boolean } = {}) => (
    <div>
      <label className="field-label" htmlFor={`b-${name}`}>{label}{opts.required ? " *" : ""}</label>
      <input
        id={`b-${name}`}
        name={name}
        type={opts.type ?? "text"}
        className="field"
        autoComplete={opts.autoComplete}
        required={opts.required}
        defaultValue={val(name)}
        aria-invalid={!!err(name)}
        aria-describedby={err(name) ? `b-${name}-err` : undefined}
      />
      {err(name) && <p id={`b-${name}-err`} className="field-error">{err(name)}</p>}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-5 sm:grid-cols-2" data-form="business">
      <div aria-hidden className="absolute -left-[9999px]"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      {field("companyName", t("business.companyName"), { autoComplete: "organization", required: true })}
      {field("contactName", t("business.contactName"), { autoComplete: "name", required: true })}
      {field("email", t("business.email"), { type: "email", autoComplete: "email", required: true })}
      {field("phone", t("business.phone"), { type: "tel", autoComplete: "tel" })}
      <div>
        <label className="field-label" htmlFor="b-businessType">{t("business.businessType")} *</label>
        <select id="b-businessType" name="businessType" className="field" required defaultValue={val("businessType")} aria-invalid={!!err("businessType")}>
          <option value="" disabled>{t("business.businessTypePlaceholder")}</option>
          {BUSINESS_TYPES.map((k) => <option key={k} value={k}>{t(`business.type_${k}`)}</option>)}
        </select>
        {err("businessType") && <p className="field-error">{err("businessType")}</p>}
      </div>
      <div>
        <label className="field-label" htmlFor="b-country">{t("business.country")} *</label>
        <select id="b-country" name="country" className="field" required defaultValue={val("country")} aria-invalid={!!err("country")}>
          <option value="" disabled>{t("business.countryPlaceholder")}</option>
          {BUSINESS_COUNTRIES.map((k) => <option key={k} value={k}>{t(`business.country_${k}`)}</option>)}
        </select>
        {err("country") && <p className="field-error">{err("country")}</p>}
      </div>
      <div className="sm:col-span-2">{field("city", t("business.city"), { autoComplete: "address-level2" })}</div>
      <div className="sm:col-span-2">
        <label className="field-label" htmlFor="b-message">{t("business.message")} *</label>
        <textarea id="b-message" name="message" className="field" required placeholder={t("business.messagePlaceholder")} defaultValue={val("message")} aria-invalid={!!err("message")} />
        {err("message") && <p className="field-error">{err("message")}</p>}
      </div>
      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 text-sm text-stone">
          <input type="checkbox" name="privacy" className="checkbox" required aria-invalid={!!err("privacy")} />
          <span>{t("business.privacyConsent")}<Link href="/privacy" className="link-red">{t("business.privacyPolicy")}</Link>{t("business.privacyConsentAfter")}</span>
        </label>
        {err("privacy") && <p className="field-error">{err("privacy")}</p>}
      </div>
      {state && !state.ok && <p role="alert" className="text-sm font-semibold text-red sm:col-span-2">{state.message}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="btn btn-primary">{pending ? t("business.sending") : t("business.send")}</button>
      </div>
    </form>
  );
}
