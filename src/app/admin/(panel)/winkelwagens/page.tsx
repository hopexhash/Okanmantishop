import Link from "next/link";
import { and, desc, isNull, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { getBaseSettings } from "@/lib/settings";
import { isEmailConfigured } from "@/lib/email";
import { Empty, PageHeader, Pill } from "@/components/admin/ui";

export const metadata = { title: "Verlaten winkelwagens" };

export default async function CartsPage() {
  await requireAdmin();
  const [rows, settings] = await Promise.all([
    db
      .select()
      .from(schema.carts)
      .where(and(isNull(schema.carts.convertedOrderId), sql`jsonb_array_length(${schema.carts.items}) > 0`, sql`${schema.carts.updatedAt} < now() - interval '1 hour'`))
      .orderBy(desc(schema.carts.updatedAt))
      .limit(200),
    getBaseSettings(),
  ]);
  const productIds = [...new Set(rows.flatMap((r) => r.items.map((i) => i.productId)))];
  const products = productIds.length ? await db.select({ id: schema.products.id, name: schema.products.name }).from(schema.products).where(sql`${schema.products.id} in ${productIds}`) : [];
  const names = new Map(products.map((p) => [p.id, p.name]));
  return (
    <>
      <PageHeader
        title="Verlaten winkelwagens"
        description="Winkelwagens van ingelogde klanten die langer dan een uur niet zijn afgerekend. Herinneringen worden alleen gestuurd aan klanten die daar in hun account toestemming voor gaven."
      />
      <div className="admin-card mb-6 p-5 text-sm">
        <p>Herinneringsmails: {settings.commerce.abandonedCartReminders ? <Pill tone="good">Aan</Pill> : <Pill>Uit</Pill>} · SMTP: {isEmailConfigured() ? <Pill tone="good">Ingesteld</Pill> : <Pill tone="bad">Niet ingesteld</Pill>} · Cron: <code className="rounded bg-ivory px-1">{process.env.CRON_SECRET ? "CRON_SECRET ingesteld" : "CRON_SECRET ontbreekt"}</code></p>
        <p className="mt-2 text-stone">Aanzetten via <Link href="/admin/instellingen" className="link-underline">Instellingen</Link>. Laat elk uur <code>POST /api/cron/abandoned-carts</code> aanroepen met <code>Authorization: Bearer $CRON_SECRET</code>.</p>
      </div>
      {rows.length === 0 ? <Empty>Geen verlaten winkelwagens.</Empty> : (
        <div className="admin-card overflow-x-auto">
          <table className="admin-table">
            <thead><tr><th>Klant</th><th>Producten</th><th>Laatst gewijzigd</th><th>Toestemming</th><th>Herinnering</th></tr></thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td>{c.userId ? <Link href={`/admin/klanten/${c.userId}`} className="hover:text-red">{c.email}</Link> : c.email}</td>
                  <td className="text-xs">{c.items.map((i) => `${i.quantity}× ${names.get(i.productId) ?? `#${i.productId}`}`).join(", ")}</td>
                  <td>{c.updatedAt.toLocaleString("nl-NL", { dateStyle: "short", timeStyle: "short" })}</td>
                  <td>{c.reminderConsent ? "Ja" : "Nee"}</td>
                  <td>{c.reminderSentAt ? c.reminderSentAt.toLocaleDateString("nl-NL") : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
