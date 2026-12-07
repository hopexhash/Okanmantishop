import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Link from "@/i18n/link";
import { ARTICLES, articlePaths, getArticle } from "@/content/blog";
import { articleJsonLd, faqJsonLd } from "@/content/blog/schema";
import { ArticleCard, readingMinutes } from "@/components/store/article-card";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { ProductCard } from "@/components/store/product-card";
import { getProductBySlug, getProductsByIds } from "@/lib/catalog";
import { renderMarkdown } from "@/lib/markdown";
import { JsonLd } from "@/lib/seo";
import { OG_LOCALE, pageAlternates } from "@/lib/seo-meta";
import { localizePath } from "@/i18n/routing";
import { getIntlLocale, getLocale, getT } from "@/i18n/server";

type Params = { params: Promise<{ slug: string }> };

/** Article bodies are written from ## (H2) down; the renderer maps the text's top level to <h2> but
 * styles "##" as a sub-heading, so lift one level to get full-size H2s and H3s. */
const shiftHeadings = (md: string) => md.replace(/^(#{2,3})(?=\s)/gm, (h) => h.slice(1));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const found = getArticle(slug, locale);
  if (!found) return { title: (await getT())("blog.notFound"), robots: { index: false } };
  const { article, content } = found;
  const paths = articlePaths(article);
  return {
    title: content.seoTitle,
    description: content.description,
    alternates: await pageAlternates(`/blog/${content.slug}`, paths),
    openGraph: {
      type: "article",
      title: content.title,
      description: content.description,
      url: paths[locale],
      locale: OG_LOCALE[locale],
      publishedTime: article.datePublished,
      modifiedTime: article.dateModified ?? article.datePublished,
      authors: ["Okan Foods"],
      images: [{ url: article.image, alt: content.imageAlt }],
    },
  };
}

export default async function ArticlePage({ params }: Params) {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const found = getArticle(slug, locale);
  if (!found) notFound();
  const { article, content } = found;
  const [t, intl] = await Promise.all([getT(), getIntlLocale()]);
  const path = articlePaths(article)[locale]!;
  const blogPath = localizePath("/blog", locale);

  // Related products by slug (only active products are returned).
  const ids = (await Promise.all(article.relatedProducts.map((s) => getProductBySlug(s)))).flatMap((p) => (p ? [p.id] : []));
  const products = await getProductsByIds(ids);

  const others = ARTICLES.filter((a) => a.id !== article.id && a.locales[locale])
    .slice(0, 3)
    .map((a) => ({ article: a, content: a.locales[locale]!, path: articlePaths(a)[locale]! }));

  const fmt = (d: string) => new Date(d).toLocaleDateString(intl, { day: "numeric", month: "long", year: "numeric" });
  const modified = article.dateModified && article.dateModified !== article.datePublished ? article.dateModified : null;

  return (
    <div className="pb-16 pt-8">
      <JsonLd data={articleJsonLd(article, content, locale, path)} />
      {content.faqs.length > 0 && <JsonLd data={faqJsonLd(content.faqs)} />}

      <article className="container-x">
        <Breadcrumbs
          items={[
            { name: t("blog.breadcrumb"), path: blogPath },
            { name: content.title, path },
          ]}
        />
        <header className="mx-auto mb-10 mt-10 max-w-3xl text-center">
          <p className="eyebrow">{t("blog.eyebrow")}</p>
          <h1 className="display-lg mt-4 text-balance">{content.title}</h1>
          <p className="mx-auto mt-5 max-w-2xl font-display text-xl italic text-ink-soft">{content.intro}</p>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-stone">
            {t("blog.byline")} · <time dateTime={article.datePublished}>{fmt(article.datePublished)}</time> · {t("blog.readingTime", { n: readingMinutes(content) })}
          </p>
          <span className="mx-auto mt-8 block h-[1.5px] w-12 bg-red" aria-hidden />
        </header>

        <figure className="relative mx-auto aspect-[16/10] max-w-5xl overflow-hidden rounded-sm bg-ivory sm:aspect-[2/1]">
          <Image src={article.image} alt={content.imageAlt} fill loading="eager" fetchPriority="high" quality={85} sizes="(min-width:1100px) 1024px, 94vw" className="object-cover" />
        </figure>

        <div className="mx-auto mt-14 max-w-3xl">
          <div className="prose-okan" dangerouslySetInnerHTML={{ __html: renderMarkdown(shiftHeadings(content.body)) }} />

          {content.faqs.length > 0 && (
            <section aria-labelledby="faq-title" className="mt-16">
              <h2 id="faq-title" className="font-display text-[clamp(1.5rem,2.4vw,2rem)] text-ink">{t("blog.faqTitle")}</h2>
              <div className="mt-6 divide-y divide-line border-y border-line">
                {content.faqs.map((f, i) => (
                  <details key={i} className="group py-1" open={i === 0}>
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-xl marker:hidden [&::-webkit-details-marker]:hidden">
                      <h3 className="text-xl font-normal">{f.q}</h3>
                      <span aria-hidden className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-full border border-line text-red transition-transform duration-300 group-open:rotate-45">+</span>
                    </summary>
                    <div className="prose-okan pb-6" dangerouslySetInnerHTML={{ __html: renderMarkdown(f.a) }} />
                  </details>
                ))}
              </div>
            </section>
          )}

          {modified && <p className="mt-12 text-xs text-stone">{t("blog.updated", { date: fmt(modified) })}</p>}
        </div>
      </article>

      {products.length > 0 && (
        <section aria-labelledby="related-products" className="mt-20 bg-ivory py-16">
          <div className="container-x">
            <p className="eyebrow eyebrow-rule">{t("blog.relatedEyebrow")}</p>
            <h2 id="related-products" className="display-md mt-3">{t("blog.relatedTitle")}</h2>
            <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
              {products.map((p, i) => (
                <ProductCard key={p.id} p={p} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section aria-labelledby="more-articles" className="container-x mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow eyebrow-rule">{t("blog.moreEyebrow")}</p>
              <h2 id="more-articles" className="display-md mt-3">{t("blog.moreTitle")}</h2>
            </div>
            <Link href={blogPath} className="link-underline text-sm font-semibold">{t("blog.allArticles")} →</Link>
          </div>
          <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((o) => (
              <li key={o.article.id} className="flex">
                <ArticleCard article={o.article} content={o.content} path={o.path} headingLevel={3} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
