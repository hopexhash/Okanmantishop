/**
 * Structured data (JSON-LD) for the blog: Article, FAQPage and the blog index
 * (CollectionPage + ItemList). Rendered with <JsonLd> from "@/lib/seo".
 */
import type { Locale } from "@/i18n/config";
import { absoluteUrl, appUrl } from "@/lib/url";
import type { Article, ArticleLocale } from "./index";

const organizationRef = () => ({ "@type": "Organization", "@id": `${appUrl()}/#organization`, name: "Okan Foods", url: appUrl() });

/** Markdown links → their text, for plain-text fields. */
export const stripMarkdown = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*(.+?)\*\*/g, "$1");

/** `path` is the public path of this language version (e.g. "/en/blog/what-is-manti"). */
export function articleJsonLd(article: Article, content: ArticleLocale, locale: Locale, path: string) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: content.title,
    description: content.description,
    image: [absoluteUrl(article.image)],
    datePublished: article.datePublished,
    dateModified: article.dateModified ?? article.datePublished,
    author: organizationRef(),
    publisher: { ...organizationRef(), logo: { "@type": "ImageObject", url: absoluteUrl("/brand/okan-foods-logo.svg") } },
    inLanguage: locale,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
  };
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: stripMarkdown(f.a) },
    })),
  };
}

/** Blog index: `items` carry the public path of each article in the current language. */
export function blogIndexJsonLd(opts: {
  name: string;
  description: string;
  path: string;
  locale: Locale;
  items: { name: string; path: string; image: string }[];
}) {
  const url = absoluteUrl(opts.path);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    name: opts.name,
    description: opts.description,
    url,
    inLanguage: opts.locale,
    isPartOf: { "@type": "WebSite", url: appUrl() },
    publisher: organizationRef(),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: opts.items.length,
      itemListElement: opts.items.map((it, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absoluteUrl(it.path),
        name: it.name,
        image: absoluteUrl(it.image),
      })),
    },
  };
}
