import "server-only";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { LOCALES, type Locale } from "@/i18n/config";
import { HREFLANG, localizePath } from "@/i18n/routing";
import { getLocale } from "@/i18n/server";
import { getSettings } from "./settings";
import { shouldNoindex } from "./indexing";
import { brandedTitle, fullTitle, trimDescription } from "./seo-text";
import { absoluteUrl } from "./url";

/** Fallback social image when neither the page nor the settings provide one. */
export const DEFAULT_OG_IMAGE = "/images/site/turkse-tafel-manti-simit-baklava.jpg";

/**
 * Canonical + hreflang for one page. `internalPath` is the Dutch app path ("/product/x");
 * `paths` overrides the path per language (articles have their own slug per language) and limits
 * the alternates to the languages that exist.
 */
export async function pageAlternates(internalPath: string, paths?: Partial<Record<Locale, string>>): Promise<Metadata["alternates"]> {
  const locale = await getLocale();
  const urlFor = (l: Locale) => absoluteUrl(paths ? (paths[l] ?? "") : localizePath(internalPath, l));
  const available = LOCALES.filter((l) => !paths || paths[l]);
  const languages: Record<string, string> = Object.fromEntries(available.map((l) => [HREFLANG[l], urlFor(l)]));
  if (available.includes("nl")) languages["x-default"] = urlFor("nl");
  return { canonical: urlFor(available.includes(locale) ? locale : "nl"), languages };
}

/** Open Graph locale per language. */
export const OG_LOCALE: Record<Locale, string> = { nl: "nl_NL", en: "en_GB", tr: "tr_TR" };

/** Absolute canonical URL of an internal path in the current language. */
export async function canonicalUrl(internalPath: string) {
  return absoluteUrl(localizePath(internalPath, await getLocale()));
}

type ImageInput = { url: string; alt?: string | null };

/**
 * Complete metadata for an indexable page: title (brand never duplicated), trimmed description,
 * canonical + hreflang, Open Graph (url = canonical) and Twitter card. Leaves `robots` unset so the
 * root layout's preview-host noindex keeps applying.
 */
export async function pageMetadata(o: {
  path: string;
  paths?: Partial<Record<Locale, string>>;
  title: string;
  description?: string | null;
  images?: ImageInput[] | null;
  type?: "website" | "article";
}): Promise<Metadata> {
  const [s, locale, alternates] = await Promise.all([getSettings(), getLocale(), pageAlternates(o.path, o.paths)]);
  const title = brandedTitle(o.title, s.business.name);
  const ogTitle = fullTitle(title, s.seo.titleTemplate);
  const description = trimDescription(o.description, 160) || trimDescription(s.seo.defaultDescription, 160);
  const imgs: ImageInput[] = o.images?.length ? o.images : [{ url: s.seo.ogImage || DEFAULT_OG_IMAGE, alt: s.business.name }];
  const images = imgs.slice(0, 4).map((i) => ({ url: absoluteUrl(i.url), alt: i.alt || o.title }));
  const available = o.paths ? LOCALES.filter((l) => o.paths![l]) : [...LOCALES];
  return {
    title,
    description,
    alternates,
    openGraph: {
      type: o.type ?? "website",
      siteName: s.business.name,
      locale: OG_LOCALE[locale],
      alternateLocale: available.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      url: (alternates?.canonical as string) ?? undefined,
      title: ogTitle,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title: ogTitle, description, images: images.map((i) => i.url) },
  };
}

/**
 * robots for pages that must never be indexed (account, cart, checkout, search, …):
 * "noindex, follow", or "noindex, nofollow" on preview hosts (same rule as the root layout).
 */
export async function noindexRobots(follow = true): Promise<Metadata["robots"]> {
  let preview = false;
  try {
    const h = await headers();
    preview = shouldNoindex(h.get("x-forwarded-host") ?? h.get("host"));
  } catch {}
  return preview ? { index: false, follow: false, googleBot: { index: false, follow: false } } : { index: false, follow };
}
