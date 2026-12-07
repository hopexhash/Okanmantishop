import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { saveContentPage } from "@/app/admin/_actions/content";
import { AdminForm, Submit } from "@/components/admin/form";
import { Card, Checkbox, PageHeader, TextArea, TextField } from "@/components/admin/ui";
import { TranslationsCard } from "@/components/admin/translations-card";

export const metadata = { title: "Pagina bewerken" };

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [p] = await db.select().from(schema.contentPages).where(eq(schema.contentPages.id, id));
  if (!p) notFound();
  return (
    <>
      <PageHeader title={p.title} back={{ href: "/admin/paginas", label: "Pagina's" }} actions={<a href={`/${p.slug}`} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">Bekijk ↗</a>} />
      <AdminForm action={saveContentPage} className="grid gap-6 xl:grid-cols-3">
        <input type="hidden" name="id" value={p.id} />
        <Card className="xl:col-span-2">
          <div className="space-y-5">
            <TextField label="Titel" name="title" defaultValue={p.title} />
            <TextArea label="Intro" name="intro" defaultValue={p.intro ?? ""} rows={2} />
            <TextArea label="Inhoud" name="body" defaultValue={p.body} rows={28} className="font-mono" hint="Opmaak: ## Kop, ### Subkop, **vet**, *cursief*, - lijst, 1. genummerd, [linktekst](/pagina), lege regel = nieuwe alinea." />
          </div>
        </Card>
        <div className="xl:col-span-2">
          <TranslationsCard
            value={p.translations}
            fields={[{ key: "title", label: "Titel" }, { key: "intro", label: "Intro", textarea: true, rows: 2 }, { key: "body", label: "Inhoud", textarea: true, rows: 20 }, { key: "seoTitle", label: "SEO-titel" }, { key: "seoDescription", label: "Meta-omschrijving", textarea: true, rows: 2 }]}
          />
        </div>
        <div className="space-y-6">
          <Card title="Publicatie">
            <div className="space-y-4">
              <Checkbox label="Concept (controle nodig)" name="isDraft" defaultChecked={p.isDraft} hint="Toont een duidelijke melding boven de pagina." />
              <Submit className="btn btn-primary btn-block">Opslaan</Submit>
            </div>
          </Card>
          <Card title="SEO">
            <div className="space-y-4">
              <TextField label="SEO-titel" name="seoTitle" defaultValue={p.seoTitle ?? ""} />
              <TextArea label="Meta-omschrijving" name="seoDescription" defaultValue={p.seoDescription ?? ""} rows={3} />
            </div>
          </Card>
        </div>
      </AdminForm>
    </>
  );
}
