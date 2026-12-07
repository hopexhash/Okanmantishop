import Image from "next/image";
import type { SectionSpec } from "@/lib/settings-fields";
import { saveSettingsSection } from "@/app/admin/_actions/content";
import { AdminForm, Submit } from "./form";
import { Card, Checkbox, Field, TextArea, TextField } from "./ui";

export function SettingsSectionForm({ spec, value, lang }: { spec: SectionSpec; value: Record<string, unknown>; lang?: "en" | "tr" }) {
  // When translating, only text fields are shown; toggles, links, images and numbers are shared with Dutch.
  const fields = lang ? spec.fields.filter((f) => ["text", "textarea", "list", "pairs"].includes(f.type)) : spec.fields;
  if (!fields.length) return null;
  return (
    <Card title={spec.title} description={spec.description}>
      <span id={spec.key} className="sr-only" />
      <AdminForm action={saveSettingsSection} className="grid gap-5 md:grid-cols-2">
        <input type="hidden" name="_section" value={spec.key} />
        {lang && <input type="hidden" name="_lang" value={lang} />}
        {fields.map((f) => {
          const v = value[f.key];
          const id = `${spec.key}-${f.key}`;
          switch (f.type) {
            case "bool":
              return <div key={f.key} className="md:col-span-1"><Checkbox label={f.label} name={f.key} defaultChecked={!!v} hint={f.hint} /></div>;
            case "textarea":
              return <TextArea key={f.key} label={f.label} name={f.key} defaultValue={String(v ?? "")} hint={f.hint} rows={4} className="md:col-span-2" id={id} />;
            case "list":
              return <TextArea key={f.key} label={f.label} name={f.key} defaultValue={((v as string[]) ?? []).join("\n")} hint={f.hint} rows={4} className="md:col-span-2" id={id} />;
            case "countries":
              return <TextField key={f.key} label={f.label} name={f.key} defaultValue={((v as string[]) ?? []).join(", ")} hint={f.hint} id={id} />;
            case "pairs": {
              const rows = ((v as Record<string, string>[]) ?? []).map((r) => Object.values(r).join(" | ")).join("\n");
              return <TextArea key={f.key} label={f.label} name={f.key} defaultValue={rows} hint={f.hint} rows={5} className="md:col-span-2" id={id} />;
            }
            case "image":
              return (
                <Field key={f.key} label={f.label} name={id} hint={f.hint} className="md:col-span-2">
                  <div className="flex flex-wrap items-center gap-4">
                    {typeof v === "string" && v && <span className="relative h-16 w-16 overflow-hidden rounded-sm bg-ivory"><Image src={v} alt="" fill sizes="64px" className="object-cover" /></span>}
                    <input id={id} name={f.key} defaultValue={String(v ?? "")} className="field max-w-md flex-1" />
                    <input name={`${f.key}__file`} type="file" accept="image/jpeg,image/png,image/webp" className="text-sm" aria-label={`${f.label} uploaden`} />
                  </div>
                </Field>
              );
            default:
              return <TextField key={f.key} label={f.label} name={f.key} defaultValue={String(v ?? "")} hint={f.hint} id={id} type={f.type === "number" ? "text" : "text"} inputMode={f.type === "number" ? "decimal" : undefined} />;
          }
        })}
        <div className="md:col-span-2"><Submit>Opslaan</Submit></div>
      </AdminForm>
    </Card>
  );
}
