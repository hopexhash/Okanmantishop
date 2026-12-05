"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";

/**
 * GDPR cookie consent. Necessary storage is always on; analytics only loads when the visitor
 * opts in AND a measurement ID is configured. Choice is stored for 12 months in a first-party cookie.
 */
type Consent = { necessary: true; analytics: boolean; marketing: boolean; v: 1; at: string };
const COOKIE = "om_consent";
const EVENT = "om:open-cookie-settings";

function readConsent(): Consent | null {
  const m = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]*)`));
  if (!m) return null;
  try {
    return JSON.parse(decodeURIComponent(m[1])) as Consent;
  } catch {
    return null;
  }
}
function writeConsent(c: Omit<Consent, "necessary" | "v" | "at">) {
  const value: Consent = { necessary: true, v: 1, at: new Date().toISOString(), ...c };
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(value))}; Max-Age=${60 * 60 * 24 * 365}; Path=/; SameSite=Lax${secure}`;
  return value;
}

export function CookieConsent({ gaId }: { gaId?: string }) {
  const [consent, setConsent] = useState<Consent | null>(null);
  const [visible, setVisible] = useState(false);
  const [details, setDetails] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const c = readConsent();
    setConsent(c);
    if (!c) setVisible(true);
    else {
      setAnalytics(c.analytics);
      setMarketing(c.marketing);
    }
    const open = () => {
      setDetails(true);
      setVisible(true);
    };
    window.addEventListener(EVENT, open);
    return () => window.removeEventListener(EVENT, open);
  }, []);

  const save = (a: boolean, m: boolean) => {
    setConsent(writeConsent({ analytics: a, marketing: m }));
    setVisible(false);
  };

  return (
    <>
      {gaId && consent?.analytics && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(gaId)},{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {visible && (
        <div role="dialog" aria-modal="false" aria-labelledby="cookie-title" className="fixed inset-x-3 bottom-3 z-[70] animate-fade-up sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-[26rem]">
          <div className="rounded-sm border border-line bg-paper p-6 shadow-[var(--shadow-lift)]">
            <p id="cookie-title" className="font-display text-2xl">Cookies & privacy</p>
            <p className="mt-2 text-sm text-stone">
              We gebruiken noodzakelijke cookies om de webshop te laten werken. Met jouw toestemming gebruiken we ook analytische cookies om de site te verbeteren.{" "}
              <Link href="/cookies" className="link-red">Meer informatie</Link>
            </p>
            {details && (
              <div className="mt-4 space-y-3 border-t border-line pt-4 text-sm">
                <label className="flex items-start gap-3 opacity-70">
                  <input type="checkbox" checked disabled className="checkbox" />
                  <span><strong>Noodzakelijk</strong><br />Inloggen, winkelwagen en je cookievoorkeur. Altijd actief.</span>
                </label>
                <label className="flex items-start gap-3">
                  <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="checkbox" />
                  <span><strong>Analytisch</strong><br />Anonieme statistieken over het gebruik van de website.</span>
                </label>
                <label className="flex items-start gap-3">
                  <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="checkbox" />
                  <span><strong>Marketing</strong><br />Gepersonaliseerde aanbiedingen (momenteel niet in gebruik).</span>
                </label>
              </div>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary btn-sm flex-1" onClick={() => save(true, true)}>Alles accepteren</button>
              {details ? (
                <button type="button" className="btn btn-outline btn-sm flex-1" onClick={() => save(analytics, marketing)}>Keuze opslaan</button>
              ) : (
                <button type="button" className="btn btn-outline btn-sm flex-1" onClick={() => save(false, false)}>Alleen noodzakelijk</button>
              )}
            </div>
            {!details && (
              <button type="button" onClick={() => setDetails(true)} className="mt-3 text-xs font-semibold text-stone underline underline-offset-2">
                Voorkeuren instellen
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(EVENT))}>
      Cookie-instellingen
    </button>
  );
}
