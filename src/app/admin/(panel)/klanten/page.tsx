import Link from "next/link";
import { and, count, desc, eq, ilike, or, sql, sum } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { formatPrice } from "@/lib/money";
import { Empty, PageHeader, Pagination } from "@/components/admin/ui";

export const metadata = { title: "Klanten" };
const PER = 40;

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; p?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.p) || 1);
  const q = sp.q?.trim();
  const cond = and(eq(schema.users.role, "customer"), q ? or(ilike(schema.users.email, `%${q}%`), ilike(schema.users.firstName, `%${q}%`), ilike(schema.users.lastName, `%${q}%`)) : undefined);
  const paidOrders = sql`${schema.orders.status} in ('paid','processing','shipped','delivered')`;
  const [rows, [{ n }]] = await Promise.all([
    db
      .select({ u: schema.users, orders: count(schema.orders.id), spent: sum(schema.orders.total) })
      .from(schema.users)
      .leftJoin(schema.orders, and(eq(schema.orders.userId, schema.users.id), paidOrders))
      .where(cond)
      .groupBy(schema.users.id)
      .orderBy(desc(schema.users.createdAt))
      .limit(PER)
      .offset((page - 1) * PER),
    db.select({ n: count() }).from(schema.users).where(cond),
  ]);
  return (
    <>
      <PageHeader title="Klanten" description={`${n} klantaccount(s). Gastbestellingen staan bij Bestellingen.`} actions={<a href="/api/admin/export/customers" className="btn btn-outline btn-sm">Exporteer CSV</a>} />
      <form className="mb-5 flex gap-3" role="search">
        <label htmlFor="q" className="sr-only">Zoeken</label>
        <input id="q" name="q" defaultValue={q} placeholder="Naam of e-mail" className="field h-10 max-w-xs" />
        <button className="btn btn-dark btn-sm h-10">Zoeken</button>
      </form>
      {rows.length === 0 ? <Empty>Geen klanten gevonden.</Empty> : (
        <div className="admin-card overflow-x-auto">
          <table className="admin-table">
            <thead><tr><th>Naam</th><th>E-mail</th><th>Aangemaakt</th><th>Nieuwsbrief</th><th className="text-right">Bestellingen</th><th className="text-right">Besteed</th></tr></thead>
            <tbody>
              {rows.map(({ u, orders, spent }) => (
                <tr key={u.id}>
                  <td><Link href={`/admin/klanten/${u.id}`} className="font-semibold hover:text-red">{[u.firstName, u.lastName].filter(Boolean).join(" ") || "—"}</Link></td>
                  <td>{u.email}</td>
                  <td>{u.createdAt.toLocaleDateString("nl-NL")}</td>
                  <td>{u.marketingConsent ? "Ja" : "Nee"}</td>
                  <td className="text-right">{orders}</td>
                  <td className="text-right font-semibold">{formatPrice(Number(spent ?? 0))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} pages={Math.ceil(n / PER)} makeHref={(p) => `?${new URLSearchParams({ ...(q ? { q } : {}), p: String(p) })}`} />
    </>
  );
}
