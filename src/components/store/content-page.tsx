import { renderMarkdown } from "@/lib/markdown";
import { Breadcrumbs } from "./breadcrumbs";
import { IconInfo } from "../icons";
import { getIntlLocale, getT } from "@/i18n/server";

export async function ContentPageView({
  page,
  children,
  aside,
  wide,
}: {
  page: { slug: string; title: string; intro: string | null; body: string; isDraft: boolean; updatedAt: Date };
  children?: React.ReactNode;
  aside?: React.ReactNode;
  wide?: boolean;
}) {
  const [t, intl] = await Promise.all([getT(), getIntlLocale()]);
  return (
    <article className="container-x pb-10 pt-8">
      <Breadcrumbs items={[{ name: page.title, path: `/${page.slug}` }]} />
      <header className="mx-auto mb-12 mt-10 max-w-3xl text-center">
        <p className="eyebrow">Okan Foods</p>
        <h1 className="display-lg mt-4 text-balance">{page.title}</h1>
        {page.intro && <p className="mx-auto mt-5 max-w-2xl font-display text-xl italic text-ink-soft">{page.intro}</p>}
        <span className="mx-auto mt-8 block h-[1.5px] w-12 bg-red" aria-hidden />
      </header>
      {page.isDraft && (
        <div role="note" className="mx-auto mb-10 flex max-w-3xl gap-3 border-l-2 border-red bg-ivory p-5 text-sm">
          <IconInfo size={20} className="flex-none text-red" />
          <p><strong>{t("pages.draftTitle")}</strong> {t("pages.draftText")}</p>
        </div>
      )}
      <div className={`mx-auto ${aside ? "grid max-w-6xl gap-14 lg:grid-cols-12" : wide ? "max-w-5xl" : "max-w-3xl"}`}>
        <div className={aside ? "lg:col-span-7" : ""}>
          {page.body && <div className="prose-okan" dangerouslySetInnerHTML={{ __html: renderMarkdown(page.body.replace(/^>\s*Concepttekst:.*$/m, "")) }} />}
          {children}
          <p className="mt-12 text-xs text-stone">{t("pages.lastUpdated")} {page.updatedAt.toLocaleDateString(intl, { day: "numeric", month: "long", year: "numeric" })}</p>
        </div>
        {aside && <aside className="lg:col-span-5">{aside}</aside>}
      </div>
    </article>
  );
}
