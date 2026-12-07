import Image from "next/image";
import Link from "@/i18n/link";
import { renderMarkdown } from "@/lib/markdown";
import { splitSections } from "@/lib/sections";
import { Breadcrumbs } from "../store/breadcrumbs";
import { OkanMascot } from "./okan-mascot";
import { SitOnEdge } from "./scenes";
import { getIntlLocale, getT } from "@/i18n/server";

type Page = { slug: string; title: string; intro: string | null; body: string; updatedAt: Date };

/**
 * About page as interactive brand storytelling: the mascot welcomes the visitor, points at the
 * founding year, sits on the story cards and waves goodbye at the end. Content stays admin-editable
 * (chapters are the "## " sections of the page).
 */
export async function AboutStory({ page, foundedYear }: { page: Page; foundedYear: string }) {
  const [t, intl] = await Promise.all([getT(), getIntlLocale()]);
  const { intro, sections } = splitSections(page.body);
  return (
    <article className="pb-10 pt-8">
      <div className="container-x">
        <Breadcrumbs items={[{ name: page.title, path: `/${page.slug}` }]} />
        <header className="mx-auto mt-10 flex max-w-4xl flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
          <div className="flex-1">
            <p className="eyebrow">{t("mascot.ourStory")}</p>
            <h1 className="display-lg mt-4 text-balance">{page.title}</h1>
            {page.intro && <p className="mt-5 max-w-2xl font-display text-xl italic text-ink-soft">{page.intro}</p>}
          </div>
          <OkanMascot size="clamp(9rem, 12vw, 15rem)" eager hiddenUntilIntro intro={["enter", "wave"]} bubble="Hoş geldin!" bubbleSide="left" ambient={["look", "ok", "wave"]} ambientEvery={[12000, 20000]} interactive />
        </header>
        {intro && <div className="prose-okan mx-auto mt-10 max-w-3xl" dangerouslySetInnerHTML={{ __html: renderMarkdown(intro) }} />}
      </div>

      <ol className="mt-16 space-y-6 sm:space-y-0">
        {sections.map((s, i) => {
          const year = s.title.match(/\b(19|20)\d{2}\b/)?.[0];
          const last = i === sections.length - 1;
          return (
            <li key={i} className={i % 2 ? "bg-ivory" : ""}>
              <div className="container-x grid items-center gap-10 py-14 lg:grid-cols-12 lg:py-20" suppressHydrationWarning data-reveal>
                <div className={`relative lg:col-span-5 ${i % 2 ? "lg:order-2 lg:col-start-8" : ""}`}>
                  {year ? (
                    <div className="flex items-end gap-4">
                      <p className="font-display text-[clamp(5rem,16vw,10rem)] leading-[0.85] text-red">{year}</p>
                      <OkanMascot flip size="clamp(7rem, 10vw, 12rem)" hiddenUntilIntro intro={["enter", "point"]} ambient={["point", "look"]} ambientEvery={[10000, 16000]} interactive className="-mb-2" />
                    </div>
                  ) : (
                    <div className="relative mt-10 bg-paper p-8 shadow-[var(--shadow-soft)] lg:mt-0">
                      {(i === 1 || last) && <SitOnEdge size="7rem" className={i % 2 ? "left-6" : "right-6"} intro={last ? ["enter", "wave"] : ["enter", "ok"]} />}
                      <p className="font-display text-6xl text-sand">{String(i + 1).padStart(2, "0")}</p>
                      <p className="mt-2 font-display text-2xl">{s.title}</p>
                    </div>
                  )}
                </div>
                <div className={`lg:col-span-6 ${i % 2 ? "lg:order-1 lg:col-start-1" : "lg:col-start-7"}`}>
                  <h2 className="display-md text-balance">{s.title}</h2>
                  <div className="prose-okan mt-5" dangerouslySetInnerHTML={{ __html: renderMarkdown(s.body) }} />
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="container-x mt-16">
        <div className="relative grid items-center gap-8 overflow-hidden rounded-sm bg-ink p-10 text-white sm:grid-cols-[auto_1fr] sm:p-14">
          <OkanMascot size="clamp(9rem, 12vw, 14rem)" hiddenUntilIntro intro={["enter", "wave"]} ambient={["wave", "jump"]} ambientEvery={[10000, 16000]} interactive className="om-on-dark mx-auto" />
          <div>
            <p className="font-display text-3xl italic">“Türkiye'nin lezzetleri, sofranıza.”</p>
            <p className="mt-2 text-white/70">{t("mascot.aboutTagline", { year: foundedYear })}</p>
            <Link href="/producten" className="btn btn-primary mt-6">{t("mascot.discoverProducts")}</Link>
          </div>
          <Image quality={85} src="/brand/okan-manti-icon-white.svg" alt="" aria-hidden width={800} height={790} className="pointer-events-none absolute -bottom-16 -right-10 h-64 w-auto opacity-[0.05]" unoptimized />
        </div>
        <p className="mt-10 text-center text-xs text-stone">{t("mascot.lastUpdated")} {page.updatedAt.toLocaleDateString(intl, { day: "numeric", month: "long", year: "numeric" })}</p>
      </div>
    </article>
  );
}
