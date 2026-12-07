import type { Metadata } from "next";
import Image from "next/image";
import { pageAlternates } from "@/lib/seo-meta";
import Link from "@/i18n/link";
import { notFound } from "next/navigation";
import { getContentPage } from "@/lib/catalog";
import { ContentPageView } from "@/components/store/content-page";
import { AboutStory } from "@/components/mascot/about-story";
import { FaqAccordion } from "@/components/mascot/faq-accordion";
import { renderMarkdown } from "@/lib/markdown";
import { splitSections } from "@/lib/sections";
import { getSettings } from "@/lib/settings";
import { JsonLd } from "@/lib/seo";
import { getT } from "@/i18n/server";

/** Admin-editable pages: over-ons, veelgestelde-vragen, verzending, retourneren, privacy, cookies, algemene-voorwaarden. */
const ALLOWED = new Set(["over-ons", "veelgestelde-vragen", "verzending", "retourneren", "privacy", "cookies", "algemene-voorwaarden"]);

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const { page } = await params;
  if (!ALLOWED.has(page)) return {};
  const p = await getContentPage(page);
  if (!p) return {};
  return {
    title: p.seoTitle || p.title,
    description: p.seoDescription || p.intro || undefined,
    alternates: await pageAlternates(`/${p.slug}`),
    robots: p.isDraft ? { index: false, follow: true } : undefined,
  };
}

export default async function ContentPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  if (!ALLOWED.has(page)) notFound();
  const p = await getContentPage(page);
  if (!p) notFound();
  if (page === "over-ons") return <AboutStory page={p} foundedYear={(await getSettings()).business.foundedYear} />;
  if (page === "veelgestelde-vragen") {
    const { intro, sections } = splitSections(p.body);
    const items = sections.map((s) => ({ title: s.title, html: renderMarkdown(s.body) }));
    return (
      <>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: sections.map((s) => ({ "@type": "Question", name: s.title, acceptedAnswer: { "@type": "Answer", text: s.body.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") } })),
          }}
        />
        <ContentPageView page={{ ...p, body: intro }} wide>
          <FaqAccordion items={items} />
        </ContentPageView>
      </>
    );
  }
  const t = await getT();
  const aside =
    page === "over-ons" ? (
      <div className="lg:sticky lg:top-28">
        <div className="arch relative aspect-[4/5] bg-ivory">
          <Image quality={85} src="/images/products/kayseri-mantisi-3.jpg" alt={t("pages.aboutImageAlt")} fill sizes="(min-width:1024px) 40vw, 92vw" className="object-cover" />
        </div>
        <div className="mt-8 bg-ink p-8 text-white">
          <p className="font-display text-2xl italic">“Türkiye'nin lezzetleri, sofranıza.”</p>
          <p className="mt-2 text-sm text-white/70">{t("pages.aboutQuoteSub")}</p>
          <Link href="/producten" className="btn btn-primary mt-6">{t("pages.discoverProducts")}</Link>
        </div>
      </div>
    ) : undefined;
  return <ContentPageView page={p} aside={aside} />;
}
