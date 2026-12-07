/** Admin-editable pages served by app/(store)/[page] (internal path = "/" + slug). */
export const CONTENT_PAGE_SLUGS = ["over-ons", "veelgestelde-vragen", "verzending", "retourneren", "privacy", "cookies", "algemene-voorwaarden"] as const;
export const isContentPageSlug = (s: string): s is (typeof CONTENT_PAGE_SLUGS)[number] => (CONTENT_PAGE_SLUGS as readonly string[]).includes(s);
