/**
 * Pure helpers for sitemap.xml and robots.txt (unit-tested).
 */
import type { MetadataRoute } from "next";
import { LOCALES, type Locale } from "@/i18n/config";
import { HREFLANG, localizePath } from "@/i18n/routing";
import { absoluteUrl } from "./url";

type Entry = MetadataRoute.Sitemap[number];

/** Public paths of an internal (Dutch) path in every language. */
export function allLanguagePaths(internalPath: string): Record<Locale, string> {
  return Object.fromEntries(LOCALES.map((l) => [l, localizePath(internalPath, l)])) as Record<Locale, string>;
}

/**
 * One sitemap entry per existing language version, each carrying the full hreflang map
 * (+ x-default = Dutch when it exists). `paths` are public paths ({ nl: "/x", en: "/en/x" }).
 */
export function localizedEntries(
  paths: Partial<Record<Locale, string>>,
  opts: { lastModified?: Date | string | null; changeFrequency?: Entry["changeFrequency"]; priority?: number; images?: string[] } = {},
): MetadataRoute.Sitemap {
  const available = LOCALES.filter((l) => paths[l]);
  const languages: Record<string, string> = Object.fromEntries(available.map((l) => [HREFLANG[l], absoluteUrl(paths[l]!)]));
  if (paths.nl) languages["x-default"] = absoluteUrl(paths.nl);
  return available.map((l) => ({
    url: absoluteUrl(paths[l]!),
    ...(opts.lastModified ? { lastModified: new Date(opts.lastModified) } : {}),
    ...(opts.changeFrequency ? { changeFrequency: opts.changeFrequency } : {}),
    ...(opts.priority != null ? { priority: opts.priority } : {}),
    ...(opts.images?.length ? { images: opts.images.map((i) => absoluteUrl(i)) } : {}),
    alternates: { languages },
  }));
}

/** Latest of several dates (null when none). */
export function latest(...dates: (Date | string | null | undefined)[]): Date | null {
  const ts = dates.filter(Boolean).map((d) => new Date(d!).getTime()).filter((n) => Number.isFinite(n));
  return ts.length ? new Date(Math.max(...ts)) : null;
}

/** Private, non-indexable app paths (internal Dutch form); localized for robots.txt. */
export const PRIVATE_PATHS = ["/account", "/afrekenen", "/winkelwagen", "/bestelling", "/verlanglijst", "/zoeken", "/nieuwsbrief/afmelden"];

/** Disallow list for robots.txt: private paths in every language plus admin/api. Assets stay crawlable. */
export function robotsDisallow(): string[] {
  const out = new Set<string>(["/admin", "/api"]);
  for (const p of PRIVATE_PATHS) for (const l of LOCALES) out.add(localizePath(p, l));
  return [...out];
}

/** robots.txt rules: everything blocked on preview/pre-launch hosts, otherwise only private paths. */
export function robotsRules(opts: { preview: boolean; sitemapUrl: string; host: string }): MetadataRoute.Robots {
  if (opts.preview) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: robotsDisallow() }],
    sitemap: opts.sitemapUrl,
    host: opts.host,
  };
}
