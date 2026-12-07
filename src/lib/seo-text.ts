/**
 * Pure text helpers for titles and meta descriptions (no server APIs, unit-tested).
 */

/** Markdown subset (see markdown.ts) → plain text on one line. */
export function markdownToText(md: string | null | undefined): string {
  if (!md) return "";
  return md
    .replace(/\r\n/g, "\n")
    .replace(/^\s*#{1,6}\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/^\s*(?:[-*]|\d+[.)])\s+/gm, "")
    .replace(/^-{3,}\s*$/gm, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Meta description: plain text, at most `max` characters, cut at a word boundary with an ellipsis.
 * Returns "" for empty input so callers can fall back with `||`.
 */
export function trimDescription(text: string | null | undefined, max = 155): string {
  const s = markdownToText(text);
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  // Only back up to a word boundary when it doesn't throw away too much text.
  const base = space > max * 0.6 ? cut.slice(0, space) : cut;
  return base.replace(/[\s,;:.\-–—(]+$/u, "") + "…";
}

/**
 * Page title for Next's metadata `title`. The root layout appends the brand via its template
 * ("%s | Okan Foods"); titles that already contain the brand are returned as `absolute` so the
 * brand is never repeated.
 */
export function brandedTitle(title: string, brand: string): string | { absolute: string } {
  const t = title.trim();
  return brand && t.toLowerCase().includes(brand.toLowerCase()) ? { absolute: t } : t;
}

/** The full <title> text as the browser will show it (for og:title / twitter:title). */
export function fullTitle(title: string | { absolute: string }, template: string): string {
  if (typeof title !== "string") return title.absolute;
  return template.includes("%s") ? template.replace("%s", title) : title;
}
