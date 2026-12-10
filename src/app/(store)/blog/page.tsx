import type { Metadata } from "next";
import Link from "@/i18n/link";
import { ARTICLES, articlePaths } from "@/content/blog";
import { blogIndexJsonLd } from "@/content/blog/schema";
import { ArticleCard } from "@/components/store/article-card";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { JsonLd } from "@/lib/seo";
import { OG_LOCALE, pageAlternates } from "@/lib/seo-meta";
import { localizePath } from "@/i18n/routing";
import { getLocale, getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  return {
    title: t("blog.metaTitle"),
    description: t("blog.metaDescription"),
    alternates: await pageAlternates("/blog"),
    openGraph: {
      type: "website",
      title: t("blog.metaTitle"),
      description: t("blog.metaDescription"),
      locale: OG_LOCALE[locale],
      url: localizePath("/blog", locale),
      images: [{ url: "/images/site/turkse-tafel-manti-simit-baklava.jpg" }],
    },
  };
}

export default async function BlogIndexPage() {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const indexPath = localizePath("/blog", locale);
  const items = ARTICLES.flatMap((a) => {
    const content = a.locales[locale];
    const path = articlePaths(a)[locale];
    return content && path ? [{ article: a, content, path }] : [];
  });

  return (
    <div className="container-x pb-16 pt-8">
      <JsonLd
        data={blogIndexJsonLd({
          name: t("blog.title"),
          description: t("blog.metaDescription"),
          path: indexPath,
          locale,
          items: items.map((i) => ({ name: i.content.title, path: i.path, image: i.article.image })),
        })}
      />
      <Breadcrumbs items={[{ name: t("blog.breadcrumb"), path: indexPath }]} />
      <header className="mb-14 mt-8 max-w-3xl">
        <p className="eyebrow eyebrow-rule">{t("blog.eyebrow")}</p>
        <h1 className="display-lg mt-4 text-balance">{t("blog.title")}</h1>
        <p className="mt-4 text-lg text-stone">{t("blog.intro")}</p>
      </header>

      {items.length === 0 ? (
        <p className="text-stone">{t("blog.empty")}</p>
      ) : (
        <ul aria-label={t("blog.listLabel")} className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 3xl:grid-cols-4">
          {items.map((it, i) => (
            <li key={it.article.id} className="flex">
              <ArticleCard article={it.article} content={it.content} path={it.path} priority={i === 0} />
            </li>
          ))}
        </ul>
      )}

      <section className="mt-20 bg-ink px-8 py-12 text-white sm:px-12">
        <h2 className="font-display text-3xl">{t("blog.ctaTitle")}</h2>
        <p className="mt-3 max-w-xl text-white/75">{t("blog.ctaText")}</p>
        <Link href="/producten" className="btn btn-primary mt-7">{t("blog.ctaButton")}</Link>
      </section>
    </div>
  );
}
