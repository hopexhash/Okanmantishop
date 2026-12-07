import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { DEFAULT_LOCALE, INTL_LOCALE, isLocale, LOCALE_COOKIE, makeT, type Locale } from "./config";
import { messages } from "./messages";

/** Current visitor language (cookie), Dutch by default. */
export const getLocale = cache(async (): Promise<Locale> => {
  try {
    const v = (await cookies()).get(LOCALE_COOKIE)?.value;
    return isLocale(v) ? v : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
});

/** Translator for server components, route handlers and server actions: t("ns.key", { var }). */
export async function getT() {
  const locale = await getLocale();
  return makeT(messages[locale], messages[DEFAULT_LOCALE]);
}

export async function getIntlLocale() {
  return INTL_LOCALE[await getLocale()];
}
