import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, accessToken } from "@/lib/access";
import { LOCALE_COOKIE } from "@/i18n/config";
import { LOCALE_HEADER, PATH_HEADER, localizePath, parsePath } from "@/i18n/routing";

/**
 * 1. Languages: /en/… and /tr/… are rewritten to the (Dutch) app routes with the language in a
 *    request header; /nl/… permanently redirects to the unprefixed Dutch URL. Untranslated
 *    segments (/en/producten) redirect to the canonical translated URL (/en/products).
 * 2. Pre-launch gate: while SITE_PASSWORD is set, visitors without the access cookie see the
 *    "binnenkort" (coming soon) screen at whatever URL they open. Admin, payment webhooks, cron and
 *    static assets stay reachable.
 */
const OPEN = [/^\/binnenkort/, /^\/admin/, /^\/api\/webhooks\//, /^\/api\/cron\//, /^\/media\//, /^\/robots\.txt$/, /^\/sitemap\.xml$/, /^\/feeds\//];
const UNLOCALIZED = /^\/(api|admin|media|_next|binnenkort|robots\.txt|sitemap\.xml|feeds|mascot-lab)(\/|$)/;

const PUBLIC_HOST = (() => {
  try {
    const u = new URL(process.env.APP_URL ?? "");
    return u.protocol === "https:" ? u.host : null;
  } catch {
    return null;
  }
})();

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // HTTPS only, and only for the public domain (APP_URL): health checks and internal requests
  // arrive over plain http on other host names and must get a normal response.
  const host = req.headers.get("host") ?? "";
  if (req.headers.get("x-forwarded-proto") === "http" && host && host === PUBLIC_HOST) {
    return NextResponse.redirect(`https://${host}${pathname}${search}`, 308);
  }

  // /nl/... is the root
  if (/^\/nl(\/|$)/.test(pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  const localized = !UNLOCALIZED.test(pathname);
  const { locale, internal } = localized ? parsePath(pathname) : { locale: null, internal: pathname };

  // Canonicalise /en/producten → /en/products (one URL per page and language).
  if (locale && locale !== "nl") {
    const canonical = localizePath(internal, locale);
    if (canonical !== pathname) {
      const url = req.nextUrl.clone();
      url.pathname = canonical;
      return NextResponse.redirect(url, 308);
    }
  }

  // Gate
  const pw = process.env.SITE_PASSWORD;
  if (pw && !OPEN.some((r) => r.test(internal)) && req.cookies.get(ACCESS_COOKIE)?.value !== (await accessToken(pw))) {
    if (internal.startsWith("/api/")) return NextResponse.json({ error: "Binnenkort beschikbaar" }, { status: 401 });
    const url = req.nextUrl.clone();
    url.pathname = "/binnenkort";
    url.search = "";
    const gateHeaders = withLocale(req, locale ?? "nl", pathname);
    gateHeaders.set("x-om-gate", "1");
    const res = NextResponse.rewrite(url, { request: { headers: gateHeaders } });
    res.headers.set("X-Robots-Tag", "noindex");
    return res;
  }

  if (!locale) return NextResponse.next();

  const headers = withLocale(req, locale, pathname);
  const res =
    internal === pathname
      ? NextResponse.next({ request: { headers } })
      : NextResponse.rewrite(new URL(internal + search, req.url), { request: { headers } });
  // Remember the language for API calls made from this page (cart quotes, search).
  if (req.cookies.get(LOCALE_COOKIE)?.value !== locale && req.method === "GET") {
    res.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  }
  return res;
}

function withLocale(req: NextRequest, locale: string, publicPath: string) {
  const h = new Headers(req.headers);
  h.set(LOCALE_HEADER, locale);
  h.set(PATH_HEADER, publicPath);
  return h;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|images/|mascot/|brand/|fonts/|icon|apple-icon|favicon|.*\\.(?:png|jpg|jpeg|webp|avif|svg|ico|txt|xml|woff2?)$).*)"],
};
