import "server-only";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { DEFAULT_LOCALE, INTL_LOCALE, isLocale, LOCALE_COOKIE, makeT, type Locale } from "./config";
import { messages } from "./messages";
import { LOCALE_HEADER, PATH_HEADER, localizePath } from "./routing";

/**
 * Current language: from the URL (set by proxy.ts for every page request: /en/… = English), else
 * the cookie the proxy sets on page views (API calls made from a page), else Dutch.
 */
export const getLocale = cache(async (): Promise<Locale> => {
  try {
    const h = (await headers()).get(LOCALE_HEADER);
    if (isLocale(h)) return h;
    const v = (await cookies()).get(LOCALE_COOKIE)?.value;
    return isLocale(v) ? v : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
});

/** Public path of the current request as the visitor sees it (e.g. "/en/products"). */
export async function getPublicPath(): Promise<string | null> {
  try {
    return (await headers()).get(PATH_HEADER);
  } catch {
    return null;
  }
}

/** Internal (Dutch) path → public URL path in the current language. */
export async function lhref(path: string) {
  return localizePath(path, await getLocale());
}

/** Translator for server components, route handlers and server actions: t("ns.key", { var }). */
export async function getT() {
  const locale = await getLocale();
  return makeT(messages[locale], messages[DEFAULT_LOCALE]);
}

export async function getIntlLocale() {
  return INTL_LOCALE[await getLocale()];
}
