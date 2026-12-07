import { headers } from "next/headers";
import { shouldNoindex } from "@/lib/indexing";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getSettings } from "@/lib/settings";
import { absoluteUrl, appUrl } from "@/lib/url";
import { DEFAULT_OG_IMAGE, OG_LOCALE } from "@/lib/seo-meta";
import { LOCALES } from "@/i18n/config";
import "./globals.css";
import { Logo } from "@/components/logo";
import { I18nProvider } from "@/i18n/client";
import { getLocale, getPublicPath } from "@/i18n/server";
import { messages } from "@/i18n/messages";

// Manrope (variable). Two subsets with unicode-range so a page only downloads what it uses:
// basic Latin (Dutch/English, also ı) is preloaded; the Latin Extended file (ş, ğ, ...) loads only on
// pages that contain those letters (mainly Turkish). Same metrics, so no layout shift between them.
const manrope = localFont({
  src: [{ path: "../fonts/manrope-latin-wght-normal.woff2", weight: "200 800", style: "normal" }],
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
  variable: "--font-manrope",
  display: "swap",
  preload: true,
});
const manropeExt = localFont({
  src: [{ path: "../fonts/manrope-latin-ext-wght-normal.woff2", weight: "200 800", style: "normal" }],
  declarations: [{ prop: "unicode-range", value: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF" }],
  variable: "--font-manrope-ext",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const [s, h, locale, publicPath] = await Promise.all([getSettings(), headers(), getLocale(), getPublicPath()]);
  const noindex = shouldNoindex(h.get("x-forwarded-host") ?? h.get("host"));
  // Fallback canonical (the request's own public URL without query) so no page renders without
  // one; indexable pages override it with canonical + hreflang via pageMetadata()/pageAlternates().
  const canonical = publicPath ? absoluteUrl(publicPath) : undefined;
  const ogImage = absoluteUrl(s.seo.ogImage || DEFAULT_OG_IMAGE);
  return {
    ...(noindex ? { robots: { index: false, follow: false, googleBot: { index: false, follow: false } } } : {}),
    metadataBase: new URL(appUrl()),
    title: { default: s.seo.defaultTitle, template: s.seo.titleTemplate },
    description: s.seo.defaultDescription,
    applicationName: s.business.name,
    ...(canonical ? { alternates: { canonical } } : {}),
    openGraph: {
      type: "website",
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      siteName: s.business.name,
      url: canonical,
      title: s.seo.defaultTitle,
      description: s.seo.defaultDescription,
      images: [{ url: ogImage, alt: s.business.name }],
    },
    twitter: { card: "summary_large_image", title: s.seo.defaultTitle, description: s.seo.defaultDescription, images: [ogImage] },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#FBF9F5",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  // Pre-launch "coming soon" page (served at any URL by proxy.ts): it has its own mascot entrance, no curtain.
  const gate = (await headers()).get("x-om-gate") === "1";
  const dict = { ...messages.nl, ...messages[locale] };
  return (
    <html lang={locale} className={`${manrope.variable} ${manropeExt.variable}`} data-gate={gate || undefined} suppressHydrationWarning>
      <head>
        {/* Enables progressive scroll-reveal styles only when JS runs */}
        {/* Fresh loads (typed URL, link from elsewhere, reload) always start at the top: Safari otherwise
            restores an old scroll position. Back/forward and #anchors keep the browser's behaviour, and a
            visitor who already started scrolling is never moved. */}
        <script dangerouslySetInnerHTML={{ __html: "(function(){try{var n=(performance.getEntriesByType('navigation')[0]||{}).type;if(n==='back_forward'||location.hash)return;var h=history;if('scrollRestoration' in h)h.scrollRestoration='manual';var moved=false;['wheel','touchstart','keydown'].forEach(function(e){addEventListener(e,function(){moved=true},{once:true,passive:true})});function top(){if(!moved&&!location.hash&&window.scrollY)window.scrollTo(0,0)}addEventListener('DOMContentLoaded',top);addEventListener('pageshow',top);addEventListener('load',function(){top();setTimeout(top,300);setTimeout(function(){if('scrollRestoration' in h)h.scrollRestoration='auto'},400)})}catch(e){}})()" }} />
        <script dangerouslySetInnerHTML={{ __html: "(function(){var d=document.documentElement;d.classList.add('js');try{var sw=null;try{sw=JSON.parse(sessionStorage.getItem('om_switch')||'null');sessionStorage.removeItem('om_switch')}catch(e){}if(matchMedia('(prefers-reduced-motion: reduce)').matches||d.hasAttribute('data-gate')||(location.pathname!=='/'&&!sw))return;d.classList.add('om-intro');d.style.backgroundColor='#BD1E2C';var th=function(c){var m=document.querySelectorAll('meta[name=theme-color]');for(var i=0;i<m.length;i++)m[i].setAttribute('content',c)};th('#BD1E2C');document.addEventListener('DOMContentLoaded',function(){if(!d.classList.contains('om-go'))th('#BD1E2C')});if(sw)d.classList.add('om-cont');if(sw&&sw.name){d.classList.add('om-switch');d.style.setProperty('--om-switch-eyebrow',JSON.stringify(String(sw.eyebrow||'')));d.style.setProperty('--om-switch-name',JSON.stringify(String(sw.name||'')))}var t0=Date.now(),done=false;function go(){if(done)return;done=true;setTimeout(function(){d.classList.add('om-go');d.style.backgroundColor='';th('#FBF9F5')},Math.max(0,(sw?900:700)-(Date.now()-t0)))}setTimeout(go,4500);function fonts(){(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(go,go)}function check(){var img=document.querySelector('img[data-hero]');if(!img){if(document.readyState==='complete'){fonts();return}setTimeout(check,40);return}if(img.complete&&img.naturalWidth){fonts()}else{img.addEventListener('load',fonts,{once:true});img.addEventListener('error',go,{once:true})}}check()}catch(e){d.classList.add('om-go')}})()" }} />
      </head>
      <body>
        {/* Homepage brand curtain: doubles as loading screen until the hero is ready (see script above) */}
        <div className="om-curtain" aria-hidden>
          <Logo variant="white" className="om-curtain-logo" priority />
          <span className="om-curtain-label" />
        </div>
        <I18nProvider locale={locale} dict={dict}>{children}</I18nProvider>
      </body>
    </html>
  );
}
