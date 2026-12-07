export const LOCALES = ["nl", "en", "tr"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "nl";
export const LOCALE_COOKIE = "om_locale";
export const LOCALE_LABELS: Record<Locale, { short: string; name: string }> = {
  nl: { short: "NL", name: "Nederlands" },
  en: { short: "EN", name: "English" },
  tr: { short: "TR", name: "Türkçe" },
};
/** BCP-47 tags for Intl date/number formatting. */
export const INTL_LOCALE: Record<Locale, string> = { nl: "nl-NL", en: "en-GB", tr: "tr-TR" };
export const isLocale = (v: unknown): v is Locale => typeof v === "string" && (LOCALES as readonly string[]).includes(v);

export type Vars = Record<string, string | number>;
export type Dict = Record<string, string>;
/** One namespace: the same keys in every language. Dutch is the source text. */
export type Namespace = { nl: Dict; en: Dict; tr: Dict };

export function format(str: string, vars?: Vars) {
  if (!vars) return str;
  return str.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

export function makeT(dict: Dict, fallback: Dict) {
  return (key: string, vars?: Vars) => format(dict[key] ?? fallback[key] ?? key, vars);
}
export type TFn = ReturnType<typeof makeT>;
