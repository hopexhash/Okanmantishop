import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { centsToInput, formatPrice } from "@/lib/money";
import {
  deleteProduct,
  deleteProductImage,
  deleteVariant,
  duplicateProduct,
  makePrimaryImage,
  saveVariant,
  updateProductImage,
  uploadProductImages,
} from "@/app/admin/_actions/products";
import { ActionButton, AdminForm, Submit } from "@/components/admin/form";
import { Card, Checkbox, PageHeader, TextField } from "@/components/admin/ui";
import { ProductEditor } from "@/components/admin/product-editor";

export const metadata = { title: "Product bewerken" };

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ nieuw?: string }> }) {
  const user = await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const sp = await searchParams;
  const [p, cats, methods, restrictions] = await Promise.all([
    db.query.products.findFirst({
      where: eq(schema.products.id, id),
      with: { images: { orderBy: (i, { asc }) => [asc(i.sortOrder)] }, variants: { orderBy: (v, { asc }) => [asc(v.sortOrder)] } },
    }),
    db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder)),
    db.select().from(schema.shippingMethods).orderBy(asc(schema.shippingMethods.sortOrder)),
    db.select().from(schema.shippingRestrictions).where(eq(schema.shippingRestrictions.productId, id)),
  ]);
  if (!p) notFound();
  return (
    <>
      <PageHeader
        title={p.name}
        back={{ href: "/admin/producten", label: "Producten" }}
        description={sp.nieuw ? "Product aangemaakt. Voeg hieronder foto's en eventuele varianten toe." : undefined}
        actions={
          <>
            {p.status === "active" && <Link href={`/product/${p.slug}`} target="_blank" className="btn btn-outline btn-sm">Bekijk ↗</Link>}
            <ActionButton action={duplicateProduct} fields={{ id: p.id }} className="btn btn-outline btn-sm">Dupliceren</ActionButton>
            {user.role === "admin" && (
              <ActionButton action={deleteProduct} fields={{ id: p.id }} className="btn btn-outline btn-sm text-red" confirm="Product verwijderen? Producten met bestellingen worden gearchiveerd.">Verwijderen</ActionButton>
            )}
          </>
        }
      />

      <Card title="Foto's" description="De eerste foto is de hoofdafbeelding. JPG/PNG/WebP, max. 10 MB; wordt automatisch geoptimaliseerd." className="mb-6">
        {p.images.length > 0 && (
          <ul className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {p.images.map((img, i) => (
              <li key={img.id} className="rounded-sm border border-line p-3">
                <div className="relative mb-3 aspect-square overflow-hidden rounded-sm bg-ivory">
                  <Image quality={85} src={img.url} alt={img.alt} fill sizes="240px" className="object-contain" />
                  {i === 0 && <span className="badge absolute left-2 top-2">Hoofdfoto</span>}
                </div>
                <AdminForm action={updateProductImage} className="space-y-2">
                  <input type="hidden" name="id" value={img.id} />
                  <TextField label="Alt-tekst" name="alt" defaultValue={img.alt} />
                  <TextField label="Volgorde" name="sortOrder" defaultValue={img.sortOrder} inputMode="numeric" />
                  <Submit className="btn btn-outline btn-sm">Opslaan</Submit>
                </AdminForm>
                <div className="mt-3 flex justify-between text-xs">
                  {i > 0 ? <ActionButton action={makePrimaryImage} fields={{ id: img.id }} className="font-semibold link-underline">Maak hoofdfoto</ActionButton> : <span />}
                  <ActionButton action={deleteProductImage} fields={{ id: img.id }} className="font-semibold text-red link-underline" confirm="Foto verwijderen?">Verwijderen</ActionButton>
                </div>
              </li>
            ))}
          </ul>
        )}
        <AdminForm action={uploadProductImages} resetOnSuccess className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="productId" value={p.id} />
          <div>
            <label htmlFor="images" className="field-label">Foto&apos;s toevoegen</label>
            <input id="images" name="images" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="text-sm" />
          </div>
          <Submit className="btn btn-dark btn-sm" pendingText="Uploaden…">Uploaden</Submit>
        </AdminForm>
      </Card>

      <ProductEditor product={p} categories={cats} methods={methods} restricted={restrictions.map((r) => r.methodId)} />

      <Card title="Varianten" description="Optioneel, bijv. verschillende verpakkingsgroottes. Een variant zonder prijs gebruikt de productprijs." className="mt-6">
        {p.variants.length > 0 && (
          <div className="-mx-6 mb-6 overflow-x-auto">
            <table className="admin-table">
              <thead><tr><th>Naam</th><th>SKU</th><th>Prijs</th><th>Voorraad</th><th>Actief</th><th /></tr></thead>
              <tbody>
                {p.variants.map((v) => (
                  <tr key={v.id}>
                    <td colSpan={6} className="p-0">
                      <AdminForm action={saveVariant} className="grid grid-cols-2 items-end gap-3 p-4 md:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto_auto_auto]">
                        <input type="hidden" name="id" value={v.id} />
                        <input type="hidden" name="productId" value={p.id} />
                        <TextField label="Naam" name="name" defaultValue={v.name} />
                        <TextField label="SKU" name="sku" defaultValue={v.sku ?? ""} />
                        <TextField label="Prijs (€)" name="price" defaultValue={centsToInput(v.price)} placeholder={formatPrice(p.price)} />
                        <TextField label="Actieprijs" name="salePrice" defaultValue={centsToInput(v.salePrice)} />
                        <TextField label="Voorraad" name="stockQuantity" defaultValue={v.stockQuantity} />
                        <input type="hidden" name="weightGrams" value={v.weightGrams ?? ""} />
                        <input type="hidden" name="sortOrder" value={v.sortOrder} />
                        <Checkbox label="Actief" name="isActive" defaultChecked={v.isActive} />
                        <Submit className="btn btn-outline btn-sm">Opslaan</Submit>
                      </AdminForm>
                      <div className="px-4 pb-3 text-right">
                        <ActionButton action={deleteVariant} fields={{ id: v.id }} className="text-xs font-semibold text-red link-underline" confirm="Variant verwijderen?">Verwijderen</ActionButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <AdminForm action={saveVariant} resetOnSuccess className="grid grid-cols-2 items-end gap-3 md:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto_auto]">
          <input type="hidden" name="productId" value={p.id} />
          <TextField label="Nieuwe variant" name="name" placeholder="Bijv. 1 kg" />
          <TextField label="SKU" name="sku" />
          <TextField label="Prijs (€)" name="price" />
          <TextField label="Gewicht (g)" name="weightGrams" />
          <TextField label="Voorraad" name="stockQuantity" defaultValue={0} />
          <input type="hidden" name="isActive" value="on" />
          <Submit className="btn btn-dark btn-sm">Toevoegen</Submit>
        </AdminForm>
      </Card>
    </>
  );
}
