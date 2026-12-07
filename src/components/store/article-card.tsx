import Image from "next/image";
import Link from "@/i18n/link";
import type { Article, ArticleLocale } from "@/content/blog";
import { getIntlLocale, getT } from "@/i18n/server";

/** Approximate reading time in minutes (≈200 words per minute). */
export function readingMinutes(c: ArticleLocale) {
  const words = [c.intro, c.body, ...c.faqs.flatMap((f) => [f.q, f.a])].join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Blog teaser card. `path` is the public path of the article in the current language. */
export async function ArticleCard({ article, content, path, priority, headingLevel = 2 }: { article: Article; content: ArticleLocale; path: string; priority?: boolean; headingLevel?: 2 | 3 }) {
  const [t, intl] = await Promise.all([getT(), getIntlLocale()]);
  const H = headingLevel === 2 ? "h2" : "h3";
  const date = new Date(article.datePublished);
  return (
    <article className="group relative flex w-full flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-ivory">
        <Image
          src={article.image}
          alt={content.imageAlt}
          fill
          loading={priority ? "eager" : "lazy"}
          quality={75}
          sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 92vw"
          className="object-cover transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex flex-1 flex-col pt-5">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-stone">
          <time dateTime={article.datePublished}>{date.toLocaleDateString(intl, { day: "numeric", month: "long", year: "numeric" })}</time>
          {" · "}
          {t("blog.readingTime", { n: readingMinutes(content) })}
        </p>
        <H className="mt-2 font-display text-[1.6rem] leading-[1.12] text-balance">
          <Link href={path} className="transition-colors after:absolute after:inset-0 after:content-[''] hover:text-red">
            {content.title}
          </Link>
        </H>
        <p className="mt-3 line-clamp-3 text-[0.95rem] text-stone">{content.description}</p>
        <span className="link-underline mt-auto self-start pt-5 text-sm font-semibold text-red" aria-hidden>
          {t("blog.readArticle")} →
        </span>
      </div>
    </article>
  );
}
