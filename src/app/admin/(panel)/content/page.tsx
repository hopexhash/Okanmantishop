import { requireAdmin } from "@/lib/auth";
import Link from "next/link";
import { getBaseSettings, getSettingsFor } from "@/lib/settings";
import { CONTENT_SECTIONS } from "@/lib/settings-fields";
import { PageHeader } from "@/components/admin/ui";
import { SettingsSectionForm } from "@/components/admin/settings-form";

export const metadata = { title: "Homepage & website" };

const LANGS = [
  { code: "nl", label: "Nederlands" },
  { code: "en", label: "English" },
  { code: "tr", label: "Türkçe" },
] as const;

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ taal?: string }> }) {
  await requireAdmin();
  const taal = (await searchParams).taal;
  const lang = taal === "en" || taal === "tr" ? taal : undefined;
  const s = lang ? await getSettingsFor(lang) : await getBaseSettings();
  return (
    <>
      <PageHeader title="Homepage & website" description="Wijzigingen zijn direct zichtbaar in de webshop. Bestsellers en uitgelichte producten stel je in per product." />
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm" role="tablist" aria-label="Taal">
        {LANGS.map((l) => {
          const on = (lang ?? "nl") === l.code;
          return (
            <Link key={l.code} href={l.code === "nl" ? "/admin/content" : `/admin/content?taal=${l.code}`} role="tab" aria-selected={on} className={`rounded-full px-4 py-1.5 font-semibold ${on ? "bg-ink text-white" : "border border-line hover:border-ink"}`}>
              {l.label}
            </Link>
          );
        })}
        {lang && <span className="text-stone">Alleen teksten worden vertaald; afbeeldingen, links en schakelaars gelden voor alle talen. Leeg laten = Nederlandse tekst.</span>}
      </div>
      <nav className="mb-6 flex flex-wrap gap-2 text-sm" aria-label="Secties">
        {CONTENT_SECTIONS.map((c) => <a key={c.key} href={`#${c.key}`} className="rounded-full border border-line px-3 py-1 hover:border-ink">{c.title}</a>)}
      </nav>
      <div className="space-y-6">
        {CONTENT_SECTIONS.map((spec) => <SettingsSectionForm key={`${lang ?? "nl"}-${spec.key}`} spec={spec} value={s[spec.key] as unknown as Record<string, unknown>} lang={lang} />)}
      </div>
    </>
  );
}
