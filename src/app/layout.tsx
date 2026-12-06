import { headers } from "next/headers";
import { shouldNoindex } from "@/lib/indexing";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getSettings } from "@/lib/settings";
import { appUrl } from "@/lib/url";
import "./globals.css";

const fraunces = localFont({
  src: [
    { path: "../fonts/fraunces-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "../fonts/fraunces-latin-ext-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "../fonts/fraunces-latin-wght-italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-fraunces",
  display: "swap",
  preload: false,
});

const manrope = localFont({
  src: [
    { path: "../fonts/manrope-latin-wght-normal.woff2", weight: "200 800", style: "normal" },
    { path: "../fonts/manrope-latin-ext-wght-normal.woff2", weight: "200 800", style: "normal" },
  ],
  variable: "--font-manrope",
  display: "swap",
  preload: true,
});

export async function generateMetadata(): Promise<Metadata> {
  const [s, h] = await Promise.all([getSettings(), headers()]);
  const noindex = shouldNoindex(h.get("x-forwarded-host") ?? h.get("host"));
  return {
    ...(noindex ? { robots: { index: false, follow: false, googleBot: { index: false, follow: false } } } : {}),
    metadataBase: new URL(appUrl()),
    title: { default: s.seo.defaultTitle, template: s.seo.titleTemplate },
    description: s.seo.defaultDescription,
    applicationName: s.business.name,
    openGraph: {
      type: "website",
      locale: "nl_NL",
      siteName: s.business.name,
      images: s.seo.ogImage ? [{ url: s.seo.ogImage }] : undefined,
    },
    twitter: { card: "summary_large_image" },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#FBF9F5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={`${fraunces.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        {/* Enables progressive scroll-reveal styles only when JS runs */}
        <script dangerouslySetInnerHTML={{ __html: "(function(){var d=document.documentElement;d.classList.add('js');try{if(location.pathname==='/'&&!sessionStorage.getItem('om_intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('om-intro');sessionStorage.setItem('om_intro','1')}}catch(e){}})()" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
