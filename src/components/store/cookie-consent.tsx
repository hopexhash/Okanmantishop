"use client";

import Link from "@/i18n/link";
import { useEffect, useState } from "react";
import { useT } from "@/i18n/client";
import { configureTracking, track } from "@/lib/track";

/**
 * GDPR cookie consent + Google Consent Mode v2. Necessary storage is always on. Nothing from Google
 * loads until the visitor opts in AND an ID is configured in Admin → Instellingen → Analytics:
 * consent defaults (all denied) are set first, then on a choice `gtag('consent','update', …)` and
 * only then the scripts: GA4 / GTM after analytics consent, Google Ads after marketing consent.
 * Choice is stored for 12 months in a first-party cookie.
 */
type Consent = { necessary: true; analytics: boolean; marketing: boolean; v: 1; at: string };
const COOKIE = "om_consent";
const EVENT = "om:open-cookie-settings";

export type AnalyticsTags = { gaId?: string; gtmId?: string; adsId?: string; adsLabel?: string };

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

/* ───────── Google tags (loaded at most once per page life) ───────── */

type GWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
const loaded = { defaults: false, gtagJs: false, gtm: false, ga: false, ads: false };

function gtag(...args: unknown[]) {
  (window as GWindow).gtag?.(...args);
}

/** Defines dataLayer/gtag and sets the Consent Mode v2 defaults (all denied). Must run before any Google script. */
function ensureConsentDefaults() {
  if (loaded.defaults) return;
  const w = window as GWindow;
  w.dataLayer = w.dataLayer || [];
  if (typeof w.gtag !== "function") {
    // gtag.js and GTM need the real `arguments` object, not an array.
    w.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
  }
  gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied", wait_for_update: 500 });
  gtag("set", "ads_data_redaction", true);
  loaded.defaults = true;
}

function injectScript(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function applyTags(tags: AnalyticsTags, consent: Consent | null) {
  if (!tags.gaId && !tags.gtmId && !tags.adsId) return configureTracking(null);
  ensureConsentDefaults();
  if (!consent) return; // undecided: keep events queued, load nothing
  const a = !!consent.analytics;
  const m = !!consent.marketing;
  gtag("consent", "update", {
    analytics_storage: a ? "granted" : "denied",
    ad_storage: m ? "granted" : "denied",
    ad_user_data: m ? "granted" : "denied",
    ad_personalization: m ? "granted" : "denied",
  });
  if (tags.gtmId && (a || m) && !loaded.gtm) {
    (window as GWindow).dataLayer!.push({ "gtm.start": Date.now(), event: "gtm.js" });
    injectScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtmId)}`);
    loaded.gtm = true;
  }
  const loadGtag = (id: string) => {
    if (loaded.gtagJs) return;
    injectScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`);
    gtag("js", new Date());
    loaded.gtagJs = true;
  };
  if (tags.gaId && a && !loaded.ga) {
    loadGtag(tags.gaId);
    gtag("config", tags.gaId);
    loaded.ga = true;
  }
  if (tags.adsId && m && !loaded.ads) {
    loadGtag(tags.adsId);
    gtag("config", tags.adsId);
    loaded.ads = true;
  }
  configureTracking(
    (a || m) && (loaded.gtagJs || loaded.gtm)
      ? { gtag: loaded.gtagJs, gtm: loaded.gtm, adsSendTo: m && tags.adsId && tags.adsLabel ? `${tags.adsId}/${tags.adsLabel}` : undefined }
      : null,
  );
}

/** One delegated listener for click-to-call, mailto and WhatsApp links anywhere on the page. */
function onContactClick(e: MouseEvent) {
  const el = (e.target as Element | null)?.closest?.('a[href^="tel:"], a[href^="mailto:"], a[href*="wa.me"]') as HTMLAnchorElement | null;
  if (!el) return;
  const href = el.getAttribute("href") ?? "";
  const event = href.startsWith("tel:") ? "click_phone" : href.startsWith("mailto:") ? "click_email" : "click_whatsapp";
  track(event, { link_location: location.pathname });
}

export function CookieConsent({ tags = {} }: { tags?: AnalyticsTags }) {
  const t = useT();
  const [consent, setConsent] = useState<Consent | null>(null);
  const [initialised, setInitialised] = useState(false);
  const [visible, setVisible] = useState(false);
  const [details, setDetails] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const c = readConsent();
    setConsent(c);
    setInitialised(true);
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
    document.addEventListener("click", onContactClick);
    return () => {
      window.removeEventListener(EVENT, open);
      document.removeEventListener("click", onContactClick);
    };
  }, []);

  const { gaId, gtmId, adsId, adsLabel } = tags;
  useEffect(() => {
    if (initialised) applyTags({ gaId, gtmId, adsId, adsLabel }, consent);
  }, [initialised, consent, gaId, gtmId, adsId, adsLabel]);

  const save = (a: boolean, m: boolean) => {
    setConsent(writeConsent({ analytics: a, marketing: m }));
    setVisible(false);
  };

  return (
    <>
      {visible && (
        <div role="dialog" aria-modal="false" aria-labelledby="cookie-title" className="fixed inset-x-3 bottom-3 z-[70] animate-fade-up sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-[26rem]">
          <div className="rounded-sm border border-line bg-paper p-6 shadow-[var(--shadow-lift)]">
            <p id="cookie-title" className="font-display text-2xl">{t("cookies.title")}</p>
            <p className="mt-2 text-sm text-stone">
              {t("cookies.intro")}{" "}
              <Link href="/cookies" className="link-red">{t("cookies.moreInfo")}</Link>
            </p>
            {details && (
              <div className="mt-4 space-y-3 border-t border-line pt-4 text-sm">
                <label className="flex items-start gap-3 opacity-70">
                  <input type="checkbox" checked disabled className="checkbox" />
                  <span><strong>{t("cookies.necessary")}</strong><br />{t("cookies.necessaryDesc")}</span>
                </label>
                <label className="flex items-start gap-3">
                  <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="checkbox" />
                  <span><strong>{t("cookies.analytics")}</strong><br />{t("cookies.analyticsDesc")}</span>
                </label>
                <label className="flex items-start gap-3">
                  <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="checkbox" />
                  <span><strong>{t("cookies.marketing")}</strong><br />{t("cookies.marketingDesc")}</span>
                </label>
              </div>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary btn-sm flex-1" onClick={() => save(true, true)}>{t("cookies.acceptAll")}</button>
              {details ? (
                <button type="button" className="btn btn-outline btn-sm flex-1" onClick={() => save(analytics, marketing)}>{t("cookies.saveChoice")}</button>
              ) : (
                <button type="button" className="btn btn-outline btn-sm flex-1" onClick={() => save(false, false)}>{t("cookies.onlyNecessary")}</button>
              )}
            </div>
            {!details && (
              <button type="button" onClick={() => setDetails(true)} className="mt-3 text-xs font-semibold text-stone underline underline-offset-2">
                {t("cookies.preferences")}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export function CookieSettingsButton({ className }: { className?: string }) {
  const t = useT();
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(EVENT))}>
      {t("cookies.settings")}
    </button>
  );
}
