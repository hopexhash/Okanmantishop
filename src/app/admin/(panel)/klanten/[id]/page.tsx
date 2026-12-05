import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { formatPrice } from "@/lib/money";
import { StatusBadge } from "@/components/shared/order-details";
import { Card, Empty, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Klant" };

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [[u], orders, addresses] = await Promise.all([
    db.select().from(schema.users).where(eq(schema.users.id, id)),
    db.select().from(schema.orders).where(eq(schema.orders.userId, id)).orderBy(desc(schema.orders.createdAt)),
    db.select().from(schema.addresses).where(eq(schema.addresses.userId, id)),
  ]);
  if (!u) notFound();
  const spent = orders.filter((o) => ["paid", "processing", "shipped", "delivered"].includes(o.status)).reduce((s, o) => s + o.total, 0);
  return (
    <>
      <PageHeader title={[u.firstName, u.lastName].filter(Boolean).join(" ") || u.email} back={{ href: "/admin/klanten", label: "Klanten" }} description={`Klant sinds ${u.createdAt.toLocaleDateString("nl-NL")} · laatst ingelogd ${u.lastLoginAt?.toLocaleDateString("nl-NL") ?? "—"}`} />
      <div className="grid gap-6 xl:grid-cols-3">
        <Card title={`Bestellingen (${orders.length}) · ${formatPrice(spent)} besteed`} className="xl:col-span-2">
          {orders.length === 0 ? <Empty>Nog geen bestellingen.</Empty> : (
            <table className="admin-table -mx-6 w-[calc(100%+3rem)]">
              <thead><tr><th>Bestelling</th><th>Datum</th><th>Status</th><th className="text-right">Totaal</th></tr></thead>
              <tbody>{orders.map((o) => (
                <tr key={o.id}><td><Link href={`/admin/bestellingen/${o.id}`} className="font-semibold hover:text-red">{o.number}</Link></td><td>{o.createdAt.toLocaleDateString("nl-NL")}</td><td><StatusBadge status={o.status} /></td><td className="text-right">{formatPrice(o.total)}</td></tr>
              ))}</tbody>
            </table>
          )}
        </Card>
        <div className="space-y-6">
          <Card title="Contact"><p className="text-sm">{u.email}<br />{u.phone ?? "—"}</p><p className="mt-3 text-xs text-stone">Nieuwsbrief: {u.marketingConsent ? "aangemeld" : "niet aangemeld"}</p></Card>
          <Card title="Adressen">
            {addresses.length === 0 ? <p className="text-sm text-stone">Geen opgeslagen adressen.</p> : addresses.map((a) => (
              <address key={a.id} className="mb-3 text-sm not-italic">{a.label && <strong>{a.label}<br /></strong>}{a.street} {a.houseNumber}, {a.postalCode} {a.city} ({a.country})</address>
            ))}
          </Card>
        </div>
      </div>
    </>
  );
}
