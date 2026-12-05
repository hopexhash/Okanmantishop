"use client";

import Link from "next/link";
import { useActionState } from "react";
import { submitContact, type FormState } from "@/app/actions/public";
import { IconCheck } from "../icons";

export function ContactForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(submitContact, null);
  if (state?.ok)
    return (
      <div role="status" className="mt-8 flex items-start gap-3 rounded-sm bg-white p-6 animate-fade-up">
        <span className="inline-flex h-8 w-8 flex-none items-center justify-center rounded-full bg-red text-white"><IconCheck size={18} /></span>
        <p className="font-semibold">{state.message}</p>
      </div>
    );
  const err = (k: string) => state?.errors?.[k];
  return (
    <form action={action} noValidate className="mt-8 grid gap-5 sm:grid-cols-2">
      <div aria-hidden className="absolute -left-[9999px]"><input name="company" tabIndex={-1} autoComplete="off" /></div>
      <div className="sm:col-span-1">
        <label className="field-label" htmlFor="c-name">Naam *</label>
        <input id="c-name" name="name" className="field" autoComplete="name" required aria-invalid={!!err("name")} />
        {err("name") && <p className="field-error">{err("name")}</p>}
      </div>
      <div>
        <label className="field-label" htmlFor="c-email">E-mailadres *</label>
        <input id="c-email" name="email" type="email" className="field" autoComplete="email" required aria-invalid={!!err("email")} />
        {err("email") && <p className="field-error">{err("email")}</p>}
      </div>
      <div>
        <label className="field-label" htmlFor="c-phone">Telefoonnummer</label>
        <input id="c-phone" name="phone" type="tel" className="field" autoComplete="tel" />
      </div>
      <div>
        <label className="field-label" htmlFor="c-subject">Onderwerp</label>
        <input id="c-subject" name="subject" className="field" />
      </div>
      <div className="sm:col-span-2">
        <label className="field-label" htmlFor="c-msg">Bericht *</label>
        <textarea id="c-msg" name="message" className="field" required aria-invalid={!!err("message")} />
        {err("message") && <p className="field-error">{err("message")}</p>}
      </div>
      <label className="flex items-start gap-3 text-sm text-stone sm:col-span-2">
        <input type="checkbox" name="privacy" className="checkbox" required aria-invalid={!!err("privacy")} />
        <span>Ik ga akkoord met de verwerking van mijn gegevens om mijn vraag te beantwoorden, zoals beschreven in het <Link href="/privacy" className="link-red">privacybeleid</Link>.</span>
      </label>
      {state && !state.ok && <p role="alert" className="text-sm font-semibold text-red sm:col-span-2">{state.message}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="btn btn-primary">{pending ? "Versturen…" : "Verstuur bericht"}</button>
      </div>
    </form>
  );
}
