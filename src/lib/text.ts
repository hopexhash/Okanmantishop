const TR_MAP: Record<string, string> = { ı: "i", İ: "i", ş: "s", Ş: "s", ğ: "g", Ğ: "g", ç: "c", Ç: "c", ö: "o", Ö: "o", ü: "u", Ü: "u" };

/** Lower-case and fold Turkish & other diacritics so "mantısı" matches "mantisi". */
export function foldText(input: string): string {
  return input
    .replace(/[ıİşŞğĞçÇöÖüÜ]/g, (c) => TR_MAP[c] ?? c)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

export function slugify(input: string): string {
  return foldText(input)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160);
}

export function buildSearchText(parts: (string | null | undefined | string[])[]): string {
  return foldText(
    parts
      .flat()
      .filter(Boolean)
      .join(" ")
      .replace(/\s+/g, " "),
  ).slice(0, 8000);
}

export function truncate(s: string, n: number) {
  return s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s;
}
