import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { centsToInput, formatPrice } from "@/lib/money";
import { deleteDiscount, saveDiscount, toggleDiscount } from "@/app/admin/_actions/sales";
import { ActionButton, AdminForm, Submit } from "@/components/admin/form";
import { Card, Checkbox, Empty, PageHeader, Pill, Select, TextField } from "@/components/admin/ui";

export const metadata = { title: "Kortingscodes" };
type D = typeof schema.discountCodes.$inferSelect;
const dt = (d: Date | null) => (d ? new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");

function DiscountForm({ d }: { d?: D }) {
  return (
    <AdminForm action={saveDiscount} resetOnSuccess={!d} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {d && <input type="hidden" name="id" value={d.id} />}
      <TextField label="Code" name="code" defaultValue={d?.code} required className="uppercase" />
      <Select label="Type" name="type" defaultValue={d?.type ?? "percentage"} options={[{ value: "percentage", label: "Percentage" }, { value: "fixed", label: "Vast bedrag" }, { value: "free_shipping", label: "Gratis verzending" }]} />
      <TextField label="Percentage (%)" name="percent" inputMode="numeric" defaultValue={d?.type === "percentage" ? d.value : ""} hint="Bij type percentage" />
      <TextField label="Bedrag (€)" name="amount" inputMode="decimal" defaultValue={d?.type === "fixed" ? centsToInput(d.value) : ""} hint="Bij type vast bedrag" />
      <TextField label="Minimale bestelwaarde (€)" name="minOrderValue" defaultValue={centsToInput(d?.minOrderValue)} />
      <TextField label="Max. totaal gebruik" name="usageLimit" inputMode="numeric" defaultValue={d?.usageLimit ?? ""} />
      <TextField label="Max. per klant" name="perCustomerLimit" inputMode="numeric" defaultValue={d?.perCustomerLimit ?? ""} />
      <TextField label="Omschrijving (intern)" name="description" defaultValue={d?.description ?? ""} />
      <TextField label="Geldig vanaf" name="startsAt" type="datetime-local" defaultValue={dt(d?.startsAt ?? null)} />
      <TextField label="Verloopt op" name="expiresAt" type="datetime-local" defaultValue={dt(d?.expiresAt ?? null)} />
      <div className="flex items-end"><Checkbox label="Actief" name="isActive" defaultChecked={d?.isActive ?? true} /></div>
      <div className="flex items-end"><Submit>{d ? "Opslaan" : "Code aanmaken"}</Submit></div>
    </AdminForm>
  );
}

export default async function DiscountsPage() {
  const user = await requireAdmin();
  const rows = await db.select().from(schema.discountCodes).orderBy(desc(schema.discountCodes.createdAt));
  const now = new Date();
  return (
    <>
      <PageHeader title="Kortingscodes" description="Codes worden bij het afrekenen op de server gecontroleerd. Gebruik telt alleen bij betaalde bestellingen." />
      <Card title="Nieuwe kortingscode" className="mb-6"><DiscountForm /></Card>
      {rows.length === 0 ? <Empty>Nog geen kortingscodes.</Empty> : (
        <div className="space-y-3">
          {rows.map((d) => {
            const expired = d.expiresAt && d.expiresAt < now;
            const used = d.usageLimit != null && d.usageCount >= d.usageLimit;
            return (
              <details key={d.id} className="admin-card p-5">
                <summary className="flex cursor-pointer flex-wrap items-center gap-3">
                  <span className="font-mono font-bold">{d.code}</span>
                  <span className="text-sm">{d.type === "percentage" ? `${d.value}% korting` : d.type === "fixed" ? `${formatPrice(d.value)} korting` : "Gratis verzending"}</span>
                  {d.minOrderValue ? <span className="text-xs text-stone">vanaf {formatPrice(d.minOrderValue)}</span> : null}
                  <span className="text-xs text-stone">{d.usageCount}{d.usageLimit ? `/${d.usageLimit}` : ""} gebruikt</span>
                  <span className="ml-auto"><Pill tone={!d.isActive || expired || used ? "neutral" : "good"}>{!d.isActive ? "Inactief" : expired ? "Verlopen" : used ? "Op" : "Actief"}</Pill></span>
                </summary>
                <div className="mt-5 border-t border-line pt-5">
                  <DiscountForm d={d} />
                  <div className="mt-4 flex gap-4">
                    <ActionButton action={toggleDiscount} fields={{ id: d.id }}>{d.isActive ? "Deactiveren" : "Activeren"}</ActionButton>
                    {user.role === "admin" && <ActionButton action={deleteDiscount} fields={{ id: d.id }} className="text-sm font-semibold text-red link-underline" confirm="Kortingscode verwijderen?">Verwijderen</ActionButton>}
                  </div>
                </div>
              </details>
            );
          })}
        </div>
      )}
    </>
  );
}
