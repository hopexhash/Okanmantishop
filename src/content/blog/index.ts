import type { Locale } from "@/i18n/config";
import { localizePath } from "@/i18n/routing";
import watIsManti from "./wat-is-manti";
import mantiBereiden from "./manti-bereiden";
import watIsHingel from "./wat-is-hingel";
import mantiVsDumplings from "./manti-vs-dumplings";
import populaireTurkseGerechten from "./populaire-turkse-gerechten";
import diepvriesproductenBewaren from "./diepvriesproducten-bewaren";

/** One language version of an article. `body` is Markdown (rendered with the site's sanitizing renderer). */
export type ArticleLocale = {
  slug: string;
  title: string; // H1
  seoTitle: string; // <title> (without the " | Okan Foods" suffix)
  description: string; // meta description, 120–160 characters
  intro: string; // lead paragraph under the H1
  body: string; // Markdown, starts at ## (H2)
  faqs: { q: string; a: string }[];
  imageAlt: string;
};

export type Article = {
  id: string;
  datePublished: string; // ISO date
  dateModified?: string;
  image: string; // public path, e.g. /images/site/hero-manti.jpg
  /** Product slugs to show and link from the article. */
  relatedProducts: string[];
  locales: Partial<Record<Locale, ArticleLocale>>;
};

/** Filled by the article files in this folder. */
export const ARTICLES: Article[] = [
  watIsManti,
  mantiBereiden,
  watIsHingel,
  mantiVsDumplings,
  populaireTurkseGerechten,
  diepvriesproductenBewaren,
];

export function getArticle(slug: string, locale: Locale) {
  const a = ARTICLES.find((x) => x.locales[locale]?.slug === slug);
  return a ? { article: a, content: a.locales[locale]! } : null;
}

/** Public URL path of each language version that exists ({ nl: "/blog/wat-is-manti", en: "/en/blog/what-is-manti" }). */
export function articlePaths(a: Article): Partial<Record<Locale, string>> {
  return Object.fromEntries(
    (Object.entries(a.locales) as [Locale, ArticleLocale][]).map(([l, c]) => [l, localizePath(`/blog/${c.slug}`, l)]),
  ) as Partial<Record<Locale, string>>;
}
