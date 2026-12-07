import { requireAdmin } from "@/lib/auth";
import { getBaseSettings } from "@/lib/settings";
import { CONTENT_SECTIONS } from "@/lib/settings-fields";
import { PageHeader } from "@/components/admin/ui";
import { SettingsSectionForm } from "@/components/admin/settings-form";

export const metadata = { title: "Homepage & website" };

export default async function ContentPage() {
  await requireAdmin();
  const s = await getBaseSettings();
  return (
    <>
      <PageHeader title="Homepage & website" description="Wijzigingen zijn direct zichtbaar in de webshop. Bestsellers en uitgelichte producten stel je in per product." />
      <nav className="mb-6 flex flex-wrap gap-2 text-sm" aria-label="Secties">
        {CONTENT_SECTIONS.map((c) => <a key={c.key} href={`#${c.key}`} className="rounded-full border border-line px-3 py-1 hover:border-ink">{c.title}</a>)}
      </nav>
      <div className="space-y-6">
        {CONTENT_SECTIONS.map((spec) => <SettingsSectionForm key={spec.key} spec={spec} value={s[spec.key] as unknown as Record<string, unknown>} />)}
      </div>
    </>
  );
}
