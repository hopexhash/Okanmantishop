import Image from "next/image";
import { asc, count, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { deleteCategory, saveCategory } from "@/app/admin/_actions/products";
import { ActionButton, AdminForm, Submit } from "@/components/admin/form";
import { Card, Checkbox, PageHeader, Pill, TextArea, TextField } from "@/components/admin/ui";
import { TranslationsCard } from "@/components/admin/translations-card";

export const metadata = { title: "Categorieën" };
type C = typeof schema.categories.$inferSelect;

function CategoryForm({ c }: { c?: C }) {
  return (
    <AdminForm action={saveCategory} resetOnSuccess={!c} className="grid gap-4 sm:grid-cols-2">
      {c && <input type="hidden" name="id" value={c.id} />}
      {c?.image && <input type="hidden" name="currentImage" value={c.image} />}
      <TextField label="Naam" name="name" defaultValue={c?.name} />
      <TextField label="URL-naam" name="slug" defaultValue={c?.slug} hint="Leeg = automatisch" />
      <TextArea label="Omschrijving" name="description" defaultValue={c?.description ?? ""} rows={2} className="sm:col-span-2" />
      <TextField label="SEO-titel" name="seoTitle" defaultValue={c?.seoTitle ?? ""} />
      <TextField label="Meta-omschrijving" name="seoDescription" defaultValue={c?.seoDescription ?? ""} />
      <div>
        <label htmlFor={`img-${c?.id ?? "new"}`} className="field-label">Afbeelding</label>
        <input id={`img-${c?.id ?? "new"}`} name="image" type="file" accept="image/*" className="text-sm" />
      </div>
      <TextField label="Volgorde" name="sortOrder" defaultValue={c?.sortOrder ?? 0} />
      <div className="sm:col-span-2">
        <TranslationsCard value={c?.translations} fields={[{ key: "name", label: "Naam" }, { key: "description", label: "Omschrijving", textarea: true, rows: 2 }, { key: "seoTitle", label: "SEO-titel" }, { key: "seoDescription", label: "Meta-omschrijving" }]} />
      </div>
      <div className="flex flex-wrap items-end gap-5 sm:col-span-2">
        <Checkbox label="Actief" name="isActive" defaultChecked={c?.isActive ?? true} hint="Alleen zichtbaar als er ook actieve producten in zitten." />
        <Checkbox label="In menu" name="showInNav" defaultChecked={c?.showInNav ?? true} />
        <Submit>{c ? "Opslaan" : "Categorie toevoegen"}</Submit>
      </div>
    </AdminForm>
  );
}

export default async function CategoriesPage() {
  const user = await requireAdmin();
  const cats = await db
    .select({ c: schema.categories, n: count(schema.products.id) })
    .from(schema.categories)
    .leftJoin(schema.products, eq(schema.products.categoryId, schema.categories.id))
    .groupBy(schema.categories.id)
    .orderBy(asc(schema.categories.sortOrder));
  return (
    <>
      <PageHeader title="Categorieën" description="Categorieën verschijnen pas in de webshop en het menu als ze actief zijn én minstens één actief product bevatten." />
      <div className="mb-6 space-y-3">
        {cats.map(({ c, n }) => (
          <details key={c.id} className="admin-card p-5">
            <summary className="flex cursor-pointer items-center gap-4">
              <span className="relative h-10 w-10 overflow-hidden rounded-sm bg-ivory">{c.image && <Image src={c.image} alt="" fill sizes="40px" className="object-cover" />}</span>
              <span className="font-semibold">{c.name}</span>
              <span className="text-sm text-stone">/{c.slug} · {n} product(en)</span>
              <span className="ml-auto"><Pill tone={c.isActive ? "good" : "neutral"}>{c.isActive ? "Actief" : "Inactief"}</Pill></span>
            </summary>
            <div className="mt-5 border-t border-line pt-5">
              <CategoryForm c={c} />
              {user.role === "admin" && <div className="mt-3"><ActionButton action={deleteCategory} fields={{ id: c.id }} className="text-sm font-semibold text-red link-underline" confirm="Categorie verwijderen? Producten blijven bestaan zonder categorie.">Verwijderen</ActionButton></div>}
            </div>
          </details>
        ))}
      </div>
      <Card title="Nieuwe categorie"><CategoryForm /></Card>
    </>
  );
}
