import { asc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { centsToInput, formatPrice } from "@/lib/money";
import { deleteMethod, deleteZone, saveMethod, saveZone } from "@/app/admin/_actions/sales";
import { ActionButton, AdminForm, Submit } from "@/components/admin/form";
import { Card, Checkbox, Empty, PageHeader, Pill, Select, TextField } from "@/components/admin/ui";

export const metadata = { title: "Verzending" };
type Zone = typeof schema.shippingZones.$inferSelect;
type Method = typeof schema.shippingMethods.$inferSelect;

function ZoneForm({ z }: { z?: Zone }) {
  return (
    <AdminForm action={saveZone} resetOnSuccess={!z} className="grid gap-4 sm:grid-cols-4">
      {z && <input type="hidden" name="id" value={z.id} />}
      <TextField label="Naam" name="name" defaultValue={z?.name} placeholder="Bijv. Amsterdam" />
      <TextField label="Landen" name="countries" defaultValue={z?.countries.join(", ") ?? "NL"} hint="ISO-codes, komma-gescheiden" />
      <TextField label="Postcodes (begint met)" name="postalPrefixes" defaultValue={z?.postalPrefixes.join(", ") ?? ""} hint="Leeg = hele land. Bijv. 10, 11" />
      <div className="flex items-end gap-4"><Checkbox label="Actief" name="isActive" defaultChecked={z?.isActive ?? true} /><Submit>{z ? "Opslaan" : "Zone toevoegen"}</Submit></div>
    </AdminForm>
  );
}

function MethodForm({ m, zones }: { m?: Method; zones: Zone[] }) {
  return (
    <AdminForm action={saveMethod} resetOnSuccess={!m} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {m && <input type="hidden" name="id" value={m.id} />}
      <Select label="Zone" name="zoneId" defaultValue={m?.zoneId} options={zones.map((z) => ({ value: z.id, label: z.name }))} />
      <TextField label="Naam" name="name" defaultValue={m?.name} placeholder="Bijv. Bezorging diepvries" />
      <TextField label="Kosten (€, incl. btw)" name="price" defaultValue={centsToInput(m?.price)} placeholder="0,00" />
      <TextField label="Gratis vanaf (€)" name="freeThreshold" defaultValue={centsToInput(m?.freeThreshold)} hint="Leeg = nooit gratis" />
      <TextField label="Minimale bestelwaarde (€)" name="minOrderValue" defaultValue={centsToInput(m?.minOrderValue)} />
      <TextField label="Omschrijving" name="description" defaultValue={m?.description ?? ""} />
      <TextField label="Bezorginformatie" name="deliveryInfo" defaultValue={m?.deliveryInfo ?? ""} hint="Alleen bevestigde informatie; geen beloftes." />
      <TextField label="Volgorde" name="sortOrder" defaultValue={m?.sortOrder ?? 0} />
      <fieldset className="space-y-2 sm:col-span-2">
        <legend className="field-label">Geschikt voor</legend>
        <div className="flex flex-wrap gap-5">
          <Checkbox label="Diepvries" name="supportsFrozen" defaultChecked={m?.supportsFrozen ?? true} />
          <Checkbox label="Gekoeld" name="supportsChilled" defaultChecked={m?.supportsChilled} />
          <Checkbox label="Kamertemperatuur" name="supportsAmbient" defaultChecked={m?.supportsAmbient ?? true} />
        </div>
      </fieldset>
      <div className="flex flex-wrap items-end gap-5 sm:col-span-2">
        <Checkbox label="Afhalen" name="isPickup" defaultChecked={m?.isPickup} />
        <Checkbox label="Actief" name="isActive" defaultChecked={m?.isActive ?? true} />
        <Submit>{m ? "Opslaan" : "Methode toevoegen"}</Submit>
      </div>
    </AdminForm>
  );
}

export default async function ShippingPage() {
  await requireAdmin({ adminOnly: true });
  const [zones, methods] = await Promise.all([
    db.select().from(schema.shippingZones).orderBy(asc(schema.shippingZones.name)),
    db.select().from(schema.shippingMethods).orderBy(asc(schema.shippingMethods.sortOrder)),
  ]);
  return (
    <>
      <PageHeader title="Verzending" description="Klanten kunnen alleen afrekenen als hun adres in een actieve zone valt en er een geschikte methode is voor alle producten (diepvries/gekoeld). Adressen buiten de zones worden geblokkeerd." />
      <Card title="Zones" description="Een zone bepaalt waar je bezorgt. Specifieke postcode-zones gaan voor landbrede zones." className="mb-6">
        <ul className="mb-6 divide-y divide-line">
          {zones.map((z) => (
            <li key={z.id} className="py-4">
              <details>
                <summary className="flex cursor-pointer flex-wrap items-center gap-3">
                  <span className="font-semibold">{z.name}</span>
                  <span className="text-sm text-stone">{z.countries.join(", ")}{z.postalPrefixes.length ? ` · postcodes ${z.postalPrefixes.join(", ")}` : " · hele land"}</span>
                  <Pill tone={z.isActive ? "good" : "neutral"}>{z.isActive ? "Actief" : "Inactief"}</Pill>
                </summary>
                <div className="mt-4"><ZoneForm z={z} /><div className="mt-3"><ActionButton action={deleteZone} fields={{ id: z.id }} className="text-sm font-semibold text-red link-underline" confirm="Zone en bijbehorende methoden verwijderen?">Zone verwijderen</ActionButton></div></div>
              </details>
            </li>
          ))}
        </ul>
        <p className="mb-3 text-sm font-semibold">Nieuwe zone</p>
        <ZoneForm />
      </Card>
      <Card title="Verzendmethoden">
        {zones.length === 0 ? <Empty>Maak eerst een zone aan.</Empty> : (
          <>
            {methods.length > 0 && (
              <ul className="mb-6 divide-y divide-line">
                {methods.map((m) => (
                  <li key={m.id} className="py-4">
                    <details>
                      <summary className="flex cursor-pointer flex-wrap items-center gap-3">
                        <span className="font-semibold">{m.name}</span>
                        <span className="text-sm">{formatPrice(m.price)}{m.freeThreshold ? ` · gratis vanaf ${formatPrice(m.freeThreshold)}` : ""}{m.minOrderValue ? ` · min. ${formatPrice(m.minOrderValue)}` : ""}</span>
                        <span className="text-xs text-stone">{zones.find((z) => z.id === m.zoneId)?.name} · {[m.supportsFrozen && "diepvries", m.supportsChilled && "gekoeld", m.supportsAmbient && "kamertemp."].filter(Boolean).join(", ")}</span>
                        <Pill tone={m.isActive ? "good" : "neutral"}>{m.isActive ? "Actief" : "Inactief"}</Pill>
                      </summary>
                      <div className="mt-4"><MethodForm m={m} zones={zones} /><div className="mt-3"><ActionButton action={deleteMethod} fields={{ id: m.id }} className="text-sm font-semibold text-red link-underline" confirm="Methode verwijderen?">Methode verwijderen</ActionButton></div></div>
                    </details>
                  </li>
                ))}
              </ul>
            )}
            <p className="mb-3 text-sm font-semibold">Nieuwe methode</p>
            <MethodForm zones={zones} />
          </>
        )}
      </Card>
    </>
  );
}
