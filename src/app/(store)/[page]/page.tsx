import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContentPage } from "@/lib/catalog";
import { ContentPageView } from "@/components/store/content-page";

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
    alternates: { canonical: `/${p.slug}` },
    robots: p.isDraft ? { index: false, follow: true } : undefined,
  };
}

export default async function ContentPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  if (!ALLOWED.has(page)) notFound();
  const p = await getContentPage(page);
  if (!p) notFound();
  const aside =
    page === "over-ons" ? (
      <div className="lg:sticky lg:top-28">
        <div className="arch relative aspect-[4/5] bg-ivory">
          <Image src="/images/products/kayseri-mantisi-3.jpg" alt="Kayseri mantısı met yoghurt en paprikasaus" fill sizes="(min-width:1024px) 40vw, 92vw" className="object-cover" />
        </div>
        <div className="mt-8 bg-ink p-8 text-white">
          <p className="font-display text-2xl italic">“Ek işimiz değil, tek işimiz mantı.”</p>
          <p className="mt-2 text-sm text-white/70">Mantı is niet ons bijbaantje, het is ons enige vak.</p>
          <Link href="/winkel" className="btn btn-primary mt-6">Ontdek onze mantı</Link>
        </div>
      </div>
    ) : undefined;
  return <ContentPageView page={p} aside={aside} />;
}
