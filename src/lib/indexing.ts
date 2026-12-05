/**
 * Search-engine indexing guard. Preview/hosting domains (*.up.railway.app, *.vercel.app, localhost)
 * are never indexed, so the shop can't be found there and there's no duplicate content after launch.
 * Set SITE_NOINDEX=1 to block indexing on every domain (e.g. a staging site on its own domain).
 */
export const NOINDEX_HOST = /(\.up\.railway\.app|\.railway\.app|\.vercel\.app|^localhost|^127\.0\.0\.1)(:\d+)?$/i;

export function shouldNoindex(host: string | null | undefined): boolean {
  if (process.env.SITE_NOINDEX === "1" || process.env.SITE_NOINDEX === "true") return true;
  return !!host && NOINDEX_HOST.test(host.split(",")[0].trim());
}
