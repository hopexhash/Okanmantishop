/**
 * Localized URLs. Dutch is the default language and lives at the root (/producten, /over-ons);
 * English and Turkish get their own prefix and translated path segments (/en/products,
 * /tr/urunler). The app's routes are the Dutch ones: proxy.ts rewrites /en/… and /tr/… to them
 * and passes the language on in a request header. Slugs (products, categories, articles) are not
 * translated by this map; articles carry their own per-language slug.
 *
 * Edge-safe: no Node APIs, used by proxy.ts as well as server and client code.
 */
import { DEFAULT_LOCALE, LOCALES, type Locale } from "./config";

export const LOCALE_HEADER = "x-om-locale";
/** Original public path (before the proxy rewrite), for canonicals and the language switcher. */
export const PATH_HEADER = "x-om-path";

type Prefixed = Exclude<Locale, "nl">;

/** Dutch path segment → translated segment. */
const SEGMENTS: Record<Prefixed, Record<string, string>> = {
  en: {
    producten: "products",
    product: "product",
    categorie: "category",
    "over-ons": "about-us",
    contact: "contact",
    zakelijk: "business",
    blog: "blog",
    winkelwagen: "cart",
    afrekenen: "checkout",
    account: "account",
    inloggen: "login",
    registreren: "register",
    "wachtwoord-vergeten": "forgot-password",
    "wachtwoord-herstellen": "reset-password",
    adressen: "addresses",
    nieuw: "new",
    bestellingen: "orders",
    gegevens: "details",
    bestelling: "order",
    zoeken: "search",
    verlanglijst: "wishlist",
    "veelgestelde-vragen": "faq",
    verzending: "shipping",
    retourneren: "returns",
    privacy: "privacy",
    cookies: "cookies",
    "algemene-voorwaarden": "terms-and-conditions",
    allergenen: "allergens",
    nieuwsbrief: "newsletter",
    afmelden: "unsubscribe",
  },
  tr: {
    producten: "urunler",
    product: "urun",
    categorie: "kategori",
    "over-ons": "hakkimizda",
    contact: "iletisim",
    zakelijk: "kurumsal",
    blog: "blog",
    winkelwagen: "sepet",
    afrekenen: "odeme",
    account: "hesap",
    inloggen: "giris",
    registreren: "kayit",
    "wachtwoord-vergeten": "sifremi-unuttum",
    "wachtwoord-herstellen": "sifre-sifirla",
    adressen: "adresler",
    nieuw: "yeni",
    bestellingen: "siparisler",
    gegevens: "bilgiler",
    bestelling: "siparis",
    zoeken: "arama",
    verlanglijst: "istek-listesi",
    "veelgestelde-vragen": "sss",
    verzending: "kargo",
    retourneren: "iade",
    privacy: "gizlilik",
    cookies: "cerezler",
    "algemene-voorwaarden": "kullanim-kosullari",
    allergenen: "alerjenler",
    nieuwsbrief: "bulten",
    afmelden: "abonelikten-cik",
  },
};

const REVERSE: Record<Prefixed, Record<string, string>> = {
  en: Object.fromEntries(Object.entries(SEGMENTS.en).map(([a, b]) => [b, a])),
  tr: Object.fromEntries(Object.entries(SEGMENTS.tr).map(([a, b]) => [b, a])),
};

/** After these segments comes a slug/token/id that is never translated. */
const SLUG_PARENTS = new Set(["product", "categorie", "blog", "bestelling", "afmelden", "wachtwoord-herstellen", "bestellingen"]);

function splitPath(path: string): [string, string] {
  const i = path.search(/[?#]/);
  return i === -1 ? [path, ""] : [path.slice(0, i), path.slice(i)];
}

function mapSegments(pathname: string, map: Record<string, string>, slugParents: (seg: string) => boolean) {
  const segs = pathname.split("/");
  return segs
    .map((seg, i) => {
      if (!seg) return seg;
      const prev = segs[i - 1];
      if (prev && slugParents(prev)) return seg;
      return map[seg] ?? seg;
    })
    .join("/");
}

/** Internal (Dutch) path → public path in `locale`. "/producten?x=1" → "/en/products?x=1". */
export function localizePath(path: string, locale: Locale): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  if (locale === DEFAULT_LOCALE || /^\/(en|tr)(\/|$|\?|#)/.test(path)) return path; // already public
  if (/^\/(admin|api|media|binnenkort|feeds|mascot-lab)(\/|$|\?|#)/.test(path)) return path; // not localized
  const [pathname, rest] = splitPath(path);
  const mapped = mapSegments(pathname, SEGMENTS[locale as Prefixed], (s) => SLUG_PARENTS.has(s));
  return `/${locale}${mapped === "/" ? "" : mapped}${rest}`;
}

/** Public path → { locale, internal Dutch path }. "/en/products" → { en, "/producten" }. */
export function parsePath(pathname: string): { locale: Locale; internal: string } {
  const m = pathname.match(/^\/(en|tr)(?=\/|$)/);
  if (!m) return { locale: DEFAULT_LOCALE, internal: pathname || "/" };
  const locale = m[1] as Prefixed;
  const rest = pathname.slice(m[0].length) || "/";
  const rev = REVERSE[locale];
  // A segment is a slug when its (translated) parent is a slug parent.
  const internal = mapSegments(rest, rev, (s) => SLUG_PARENTS.has(rev[s] ?? s));
  return { locale, internal };
}

/** All public URLs of one internal path, per language (for hreflang and the switcher). */
export function alternatesFor(internalPath: string): Record<Locale, string> {
  return Object.fromEntries(LOCALES.map((l) => [l, localizePath(internalPath, l)])) as Record<Locale, string>;
}

/** hreflang values used in <link rel="alternate"> and the sitemap. */
export const HREFLANG: Record<Locale, string> = { nl: "nl", en: "en", tr: "tr" };
