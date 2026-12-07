import { schema } from "@/db";
import { centsToInput } from "@/lib/money";
import { saveProduct } from "@/app/admin/_actions/products";
import { AdminForm, Submit } from "./form";
import { Card, Checkbox, Select, TextArea, TextField } from "./ui";
import { TranslationsCard } from "./translations-card";

type Product = typeof schema.products.$inferSelect;
type Category = typeof schema.categories.$inferSelect;
type Method = typeof schema.shippingMethods.$inferSelect;

const NUTRITION: { key: string; label: string }[] = [
  { key: "per", label: "Per (bijv. 100 g)" },
  { key: "energyKj", label: "Energie (kJ)" },
  { key: "energyKcal", label: "Energie (kcal)" },
  { key: "fat", label: "Vetten (g)" },
  { key: "saturatedFat", label: "– waarvan verzadigd (g)" },
  { key: "carbohydrates", label: "Koolhydraten (g)" },
  { key: "sugars", label: "– waarvan suikers (g)" },
  { key: "fibre", label: "Vezels (g)" },
  { key: "protein", label: "Eiwitten (g)" },
  { key: "salt", label: "Zout (g)" },
];

export function ProductEditor({ product: p, categories, methods, restricted }: { product?: Product; categories: Category[]; methods: Method[]; restricted: number[] }) {
  const n = (p?.nutrition ?? {}) as Record<string, string>;
  return (
    <AdminForm action={saveProduct} className="grid gap-6 xl:grid-cols-3">
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="space-y-6 xl:col-span-2">
        <Card title="Algemeen">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Productnaam" name="name" defaultValue={p?.name} required className="sm:col-span-2" />
            <TextField label="Ondertitel" name="subtitle" defaultValue={p?.subtitle ?? ""} className="sm:col-span-2" />
            <TextField label="URL-naam (slug)" name="slug" defaultValue={p?.slug} hint="Leeg laten om automatisch te genereren." />
            <Select label="Categorie" name="categoryId" defaultValue={p?.categoryId} options={[{ value: "", label: "Geen categorie" }, ...categories.map((c) => ({ value: c.id, label: c.name }))]} />
            <TextArea label="Korte omschrijving" name="shortDescription" defaultValue={p?.shortDescription ?? ""} rows={2} className="sm:col-span-2" hint="Wordt getoond op productkaarten en bovenaan de productpagina." />
            <TextArea label="Beschrijving" name="description" defaultValue={p?.description ?? ""} rows={8} className="sm:col-span-2" hint="Ondersteunt eenvoudige opmaak: **vet**, lijsten met '- ', koppen met '## '." />
          </div>
        </Card>

        <Card title="Prijs" description="Prijzen inclusief btw. Laat leeg zolang de prijs niet is vastgesteld: het product is dan niet bestelbaar.">
          <div className="grid gap-5 sm:grid-cols-3">
            <TextField label="Prijs (€)" name="price" inputMode="decimal" placeholder="0,00" defaultValue={centsToInput(p?.price)} missing={p ? p.price == null : false} />
            <TextField label="Actieprijs (€)" name="salePrice" inputMode="decimal" placeholder="optioneel" defaultValue={centsToInput(p?.salePrice)} />
            <Select label="Btw-tarief" name="vatRate" defaultValue={p?.vatRate ?? 9} options={[{ value: 9, label: "9% (voedingsmiddelen)" }, { value: 21, label: "21%" }, { value: 0, label: "0%" }]} />
          </div>
        </Card>

        <Card title="Productinformatie" description="Vul alleen geverifieerde informatie in (verpakking/leverancier). Ontbrekende velden worden op de website niet getoond.">
          <div className="grid gap-5 sm:grid-cols-3">
            <TextField label="Gewicht (gram)" name="weightGrams" inputMode="numeric" defaultValue={p?.weightGrams ?? ""} missing={p ? p.weightGrams == null : false} />
            <TextField label="Verpakking" name="packageSize" defaultValue={p?.packageSize ?? ""} placeholder="Bijv. zak van 750 g" />
            <TextField label="Porties" name="servings" defaultValue={p?.servings ?? ""} />
            <TextArea label="Ingrediënten" name="ingredients" defaultValue={p?.ingredients ?? ""} rows={3} className="sm:col-span-3" missing={p ? !p.ingredients : false} />
            <TextArea label="Allergenen (bevat)" name="allergens" defaultValue={p?.allergens ?? ""} rows={2} className="sm:col-span-3" missing={p ? !p.allergens : false} hint="Zoals vermeld op het etiket, bijv. Gluten (tarwe), ei, melk." />
            <TextArea label="Kan sporen bevatten van" name="mayContain" defaultValue={p?.mayContain ?? ""} rows={2} className="sm:col-span-3" />
            <TextArea label="Bereiding" name="preparation" defaultValue={p?.preparation ?? ""} rows={4} className="sm:col-span-3" />
            <TextArea label="Bewaren" name="storage" defaultValue={p?.storage ?? ""} rows={2} className="sm:col-span-3" missing={p ? !p.storage : false} />
          </div>
        </Card>

        <Card title="Voedingswaarde" description="Neem de waarden exact over van het etiket. Leeg = niet tonen.">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {NUTRITION.map((f) => <TextField key={f.key} label={f.label} name={`nutrition.${f.key}`} defaultValue={n[f.key] ?? ""} />)}
          </div>
        </Card>

        <TranslationsCard
          value={p?.translations}
          fields={[
            { key: "name", label: "Productnaam" },
            { key: "subtitle", label: "Ondertitel" },
            { key: "shortDescription", label: "Korte omschrijving", textarea: true, rows: 2 },
            { key: "description", label: "Beschrijving", textarea: true, rows: 6 },
            { key: "packageSize", label: "Verpakking" },
            { key: "servings", label: "Porties" },
            { key: "ingredients", label: "Ingrediënten", textarea: true },
            { key: "allergens", label: "Allergenen (bevat)", textarea: true, rows: 2 },
            { key: "mayContain", label: "Kan sporen bevatten van", textarea: true, rows: 2 },
            { key: "preparation", label: "Bereiding", textarea: true },
            { key: "storage", label: "Bewaren", textarea: true, rows: 2 },
            { key: "seoTitle", label: "SEO-titel" },
            { key: "seoDescription", label: "Meta-omschrijving", textarea: true, rows: 2 },
          ]}
        />

        <Card title="SEO">
          <div className="grid gap-5">
            <TextField label="SEO-titel" name="seoTitle" defaultValue={p?.seoTitle ?? ""} maxLength={200} hint="Leeg = productnaam." />
            <TextArea label="Meta-omschrijving" name="seoDescription" defaultValue={p?.seoDescription ?? ""} rows={2} maxLength={320} hint="Max. ±155 tekens zichtbaar in Google." />
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card title="Status">
          <div className="space-y-4">
            <Select label="Zichtbaarheid" name="status" defaultValue={p?.status ?? "draft"} options={[{ value: "draft", label: "Concept (niet zichtbaar)" }, { value: "active", label: "Actief (zichtbaar)" }, { value: "archived", label: "Gearchiveerd" }]} />
            <Checkbox label="Bestseller" name="isBestseller" defaultChecked={p?.isBestseller} hint="Tonen in de sectie Bestsellers." />
            <Checkbox label="Uitgelicht" name="isFeatured" defaultChecked={p?.isFeatured} hint="Tonen in de uitgelichte sectie op de homepage." />
            <TextField label="Sorteervolgorde" name="sortOrder" inputMode="numeric" defaultValue={p?.sortOrder ?? 0} />
          </div>
        </Card>
        <Card title="Voorraad">
          <div className="space-y-4">
            <Checkbox label="Voorraad bijhouden" name="trackStock" defaultChecked={p?.trackStock ?? true} hint="Uit = altijd bestelbaar." />
            <div className="grid grid-cols-2 gap-4">
              <TextField label="Op voorraad" name="stockQuantity" inputMode="numeric" defaultValue={p?.stockQuantity ?? 0} />
              <TextField label="Lage-voorraadgrens" name="lowStockThreshold" inputMode="numeric" defaultValue={p?.lowStockThreshold ?? 5} />
            </div>
            <TextField label="SKU" name="sku" defaultValue={p?.sku ?? ""} />
            <TextField label="EAN / barcode" name="barcode" defaultValue={p?.barcode ?? ""} />
          </div>
        </Card>
        <Card title="Bewaren & verzending">
          <div className="space-y-4">
            <Select label="Temperatuurklasse" name="temperature" defaultValue={p?.temperature ?? "frozen"} options={[{ value: "frozen", label: "Diepvries" }, { value: "chilled", label: "Gekoeld" }, { value: "ambient", label: "Kamertemperatuur" }]} hint="Bepaalt welke verzendmethoden dit product mogen vervoeren." />
            {methods.length > 0 && (
              <fieldset>
                <legend className="field-label">Niet verzenden met</legend>
                <div className="space-y-2">
                  {methods.map((m) => (
                    <label key={m.id} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" name="restrictedMethods" value={m.id} defaultChecked={restricted.includes(m.id)} className="checkbox mt-0" /> {m.name}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
          </div>
        </Card>
        <Card title="Kenmerken">
          <div className="space-y-4">
            <TextField label="Tags" name="tags" defaultValue={p?.tags.join(", ") ?? ""} hint="Komma-gescheiden. Gebruikt voor zoeken en producttype-filter." />
            <TextField label="Dieetkenmerken" name="dietary" defaultValue={p?.dietary.join(", ") ?? ""} hint="Alleen geverifieerd, bijv. vegetarisch, halal. Wordt als filter en label getoond." />
          </div>
        </Card>
        <Card title="Interne notities" description="Alleen zichtbaar voor beheerders.">
          <TextArea label="Notities" name="adminNotes" defaultValue={p?.adminNotes ?? ""} rows={10} />
        </Card>
        <div className="sticky bottom-4 rounded-sm bg-white/90 p-3 shadow-lg backdrop-blur">
          <Submit className="btn btn-primary btn-block">Product opslaan</Submit>
        </div>
      </div>
    </AdminForm>
  );
}
