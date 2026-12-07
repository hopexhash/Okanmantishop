import "server-only";
import type { Metadata } from "next";
import { LOCALES, type Locale } from "@/i18n/config";
import { HREFLANG, localizePath } from "@/i18n/routing";
import { getLocale } from "@/i18n/server";
import { absoluteUrl } from "./url";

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
