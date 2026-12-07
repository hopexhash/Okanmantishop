import type { Locale } from "./config";

type WithTranslations = { translations?: Partial<Record<string, Record<string, string>>> | null };

/** Overlays the translated text fields of a DB row (non-empty values only) for the given language. */
export function localize<T extends WithTranslations>(row: T, locale: Locale): T {
  if (locale === "nl" || !row.translations) return row;
  const tr = row.translations[locale];
  if (!tr) return row;
  const out: Record<string, unknown> = { ...row };
  for (const [k, v] of Object.entries(tr)) if (typeof v === "string" && v.trim() && k in out) out[k] = v;
  return out as T;
}
