import "server-only";
import { parsePriceToCents } from "@/lib/money";

export type AdminState = { ok: boolean; message: string; errors?: Record<string, string> } | null;

export const str = (fd: FormData, k: string, max = 5000): string => String(fd.get(k) ?? "").trim().slice(0, max);
export const opt = (fd: FormData, k: string, max = 5000): string | null => str(fd, k, max) || null;
export const bool = (fd: FormData, k: string): boolean => fd.get(k) === "on" || fd.get(k) === "true";
export function int(fd: FormData, k: string, fallback: number | null = null): number | null {
  const v = str(fd, k);
  if (v === "") return fallback;
  const n = Number(v);
  return Number.isInteger(n) ? n : NaN;
}
/** Parses a euro amount ("12,50") to cents. Empty → null. Invalid → NaN. */
export function cents(fd: FormData, k: string): number | null {
  const v = str(fd, k);
  if (v === "") return null;
  const c = parsePriceToCents(v);
  return c == null || c < 0 ? NaN : c;
}
export const list = (fd: FormData, k: string): string[] =>
  str(fd, k)
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

export function fail(message: string, errors?: Record<string, string>): AdminState {
  return { ok: false, message, errors };
}

/** Reads translation inputs named `tr.<lang>.<field>` into { en: {...}, tr: {...} } (empty values dropped). */
export function translationsFrom(fd: FormData, fields: string[]): Partial<Record<"en" | "tr", Record<string, string>>> | null {
  const out: Partial<Record<"en" | "tr", Record<string, string>>> = {};
  for (const lang of ["en", "tr"] as const) {
    const o: Record<string, string> = {};
    for (const f of fields) {
      const v = String(fd.get(`tr.${lang}.${f}`) ?? "").trim().slice(0, 20000);
      if (v) o[f] = v;
    }
    if (Object.keys(o).length) out[lang] = o;
  }
  return Object.keys(out).length ? out : null;
}
