"use client";

import { useActionState, useEffect, useState } from "react";
import { OkanMascot } from "@/components/mascot/okan-mascot";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { unlock, type UnlockState } from "./actions";

export function ComingSoon({ consentText, email }: { consentText: string; email: string }) {
  const [state, action, pending] = useActionState<UnlockState, FormData>(unlock, null);
  const [next, setNext] = useState("/");
  const [showCode, setShowCode] = useState(false);
  useEffect(() => setNext(window.location.pathname + window.location.search), []);

  return (
    <div className="container-x grid flex-1 items-center gap-6 pb-10 pt-4 lg:grid-cols-2 lg:gap-10">
      {/* Big animated mascot */}
      <div className="order-1 flex justify-center pt-8 lg:order-2 lg:pt-0">
        <OkanMascot
          size="clamp(15rem, 62vw, 30rem)"
          eager
          priority
          cssEnter
          autoplay
          intro={["wave", "pinch"]}
          ambient={["wave", "pinch", "jump", "look", "celebrate"]}
          ambientEvery={[3200, 5600]}
          bubble="Merhaba!"
          bubbleSide="left"
          interactive
          className="om-on-dark"
        />
      </div>

      <div className="order-2 text-center lg:order-1 lg:text-left">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-white/80">Binnenkort open</p>
        <h1 className="mt-4 text-[clamp(2.2rem,6vw,4.4rem)] leading-[1.05] text-balance">We zijn bijna klaar om te openen!</h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-white/90 lg:mx-0">
          Okan Foods opent binnenkort de webwinkel met authentieke Turkse specialiteiten. Meld je aan en we laten het je als eerste weten.
        </p>

        <div className="mx-auto mt-8 max-w-xl text-left lg:mx-0">
          <NewsletterForm consentText={consentText} source="binnenkort" tone="dark" />
        </div>

        <div className="mx-auto mt-8 max-w-xl lg:mx-0">
          {showCode ? (
            <form action={action} className="flex flex-col gap-2 sm:flex-row">
              <input type="hidden" name="next" value={next} />
              <label htmlFor="code" className="sr-only">Toegangscode</label>
              <input
                id="code"
                name="password"
                type="password"
                autoFocus
                autoComplete="off"
                placeholder="Toegangscode"
                className="h-12 flex-1 rounded-sm border border-white/40 bg-white/10 px-4 text-white placeholder:text-white/70 outline-none focus:border-white"
                aria-invalid={!!state?.error}
              />
              <button type="submit" disabled={pending} className="btn h-12 bg-white text-red hover:bg-ink hover:text-white">
                {pending ? "Bezig…" : "Naar de webwinkel"}
              </button>
            </form>
          ) : (
            <button type="button" onClick={() => setShowCode(true)} className="text-sm font-semibold text-white/80 underline underline-offset-4 hover:text-white">
              Heb je een toegangscode?
            </button>
          )}
          {state?.error && <p role="alert" className="mt-2 text-sm font-semibold text-white">{state.error}</p>}
        </div>

        <p className="mt-10 text-sm text-white/75">
          Vragen? Mail ons op <a href={`mailto:${email}`} className="font-semibold text-white underline underline-offset-4">{email}</a>
        </p>
      </div>
    </div>
  );
}
