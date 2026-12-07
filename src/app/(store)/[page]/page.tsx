import type { Metadata } from "next";
import { canonicalUrl, noindexRobots, pageMetadata } from "@/lib/seo-meta";
import { notFound } from "next/navigation";
import { getContentPage } from "@/lib/catalog";
import { ContentPageView } from "@/components/store/content-page";
import { AboutStory } from "@/components/mascot/about-story";
import { FaqAccordion } from "@/components/mascot/faq-accordion";
import { renderMarkdown } from "@/lib/markdown";
import { splitSections } from "@/lib/sections";
import { getSettings } from "@/lib/settings";
import { JsonLd, faqPageJsonLd, webPageJsonLd } from "@/lib/seo";
import { isContentPageSlug } from "@/lib/content-pages";
import { markdownToText, trimDescription } from "@/lib/seo-text";
import { getLocale, getT } from "@/i18n/server";

/** Admin-editable pages: over-ons, veelgestelde-vragen, verzending, retourneren, privacy, cookies, algemene-voorwaarden. */

type Page = NonNullable<Awaited<ReturnType<typeof getContentPage>>>;

/** Title/description with fallbacks: admin SEO fields → (FAQ) dictionary → page title / intro / body. */
async function seoFor(p: Page) {
  const t = await getT();
  const faq = p.slug === "veelgestelde-vragen";
  return {
    title: p.seoTitle || (faq ? t("seo.faqTitle") : p.title),
    description:
      p.seoDescription ||
      (faq ? t("seo.faqDescription") : "") ||
      // Body text without headings and quotes (the draft notice of unverified legal pages is a quote).
      trimDescription([p.intro, markdownToText(p.body.replace(/^\s*[>#].*$/gm, ""))].filter(Boolean).join(" ")) ||
      t("seo.pageDescription", { title: p.title }),
  };
}

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const { page } = await params;
  if (!isContentPageSlug(page)) return {};
  const p = await getContentPage(page);
  if (!p) return {};
  const { title, description } = await seoFor(p);
  const meta = await pageMetadata({ path: `/${p.slug}`, title, description });
  // Unverified legal drafts stay out of the index (only set when needed: an explicit
  // `robots: undefined` would cancel the root layout's preview-host noindex).
  return p.isDraft ? { ...meta, robots: await noindexRobots() } : meta;
}

export default async function ContentPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  if (!isContentPageSlug(page)) notFound();
  const p = await getContentPage(page);
  if (!p) notFound();
  const [{ title, description }, locale, url] = await Promise.all([seoFor(p), getLocale(), canonicalUrl(`/${p.slug}`)]);
  const base = { url, name: title, description, locale, dateModified: p.updatedAt };

  if (page === "over-ons")
    return (
      <>
        <JsonLd data={webPageJsonLd("AboutPage", base)} />
        <AboutStory page={p} foundedYear={(await getSettings()).business.foundedYear} />
      </>
    );
  if (page === "veelgestelde-vragen") {
    const { intro, sections } = splitSections(p.body);
    const items = sections.map((s) => ({ title: s.title, html: renderMarkdown(s.body) }));
    return (
      <>
        {/* Every question and answer below is rendered on the page (accordion), as FAQPage requires. */}
        <JsonLd data={faqPageJsonLd(base, sections.map((s) => ({ question: s.title, answer: markdownToText(s.body) })))} />
        <ContentPageView page={{ ...p, body: intro }} wide>
          <FaqAccordion items={items} />
        </ContentPageView>
      </>
    );
  }
  return (
    <>
      <JsonLd data={webPageJsonLd("WebPage", base)} />
      <ContentPageView page={p} />
    </>
  );
}
