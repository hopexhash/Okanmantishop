import Link from "next/link";
import { and, count, desc, eq, gte, ilike, lte, or, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { formatPrice } from "@/lib/money";
import { ORDER_STATUS_LABELS } from "@/lib/orders";
import { StatusBadge } from "@/components/shared/order-details";
import { Empty, PageHeader, Pagination } from "@/components/admin/ui";

export const metadata = { title: "Bestellingen" };
const PER = 30;

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.p) || 1);
  const where: SQL[] = [];
  if (sp.q) {
    const q = `%${sp.q.trim()}%`;
    where.push(or(ilike(schema.orders.number, q), ilike(schema.orders.email, q), ilike(schema.orders.phone, q))!);
  }
  if (sp.status && sp.status in ORDER_STATUS_LABELS) where.push(eq(schema.orders.status, sp.status as "paid"));
  if (sp.from) where.push(gte(schema.orders.createdAt, new Date(sp.from)));
  if (sp.to) where.push(lte(schema.orders.createdAt, new Date(`${sp.to}T23:59:59`)));
  const cond = where.length ? and(...where) : undefined;
  const [rows, [{ n }]] = await Promise.all([
    db.select().from(schema.orders).where(cond).orderBy(desc(schema.orders.createdAt)).limit(PER).offset((page - 1) * PER),
    db.select({ n: count() }).from(schema.orders).where(cond),
  ]);
  const qs = (p: number) => `?${new URLSearchParams({ ...Object.fromEntries(Object.entries(sp).filter(([, v]) => v) as [string, string][]), p: String(p) })}`;
  const exportQs = new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && k !== "p") as [string, string][]).toString();

  return (
    <>
      <PageHeader title="Bestellingen" description={`${n} bestelling(en)`} actions={<a href={`/api/admin/export/orders?${exportQs}`} className="btn btn-outline btn-sm">Exporteer CSV</a>} />
      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        {["", "paid", "processing", "shipped", "awaiting_payment", "cancelled"].map((s) => (
          <Link key={s} href={s ? `?status=${s}` : "?"} className={`rounded-full border px-3 py-1 ${(sp.status ?? "") === s ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}>
            {s ? ORDER_STATUS_LABELS[s as keyof typeof ORDER_STATUS_LABELS] : "Alle"}
          </Link>
        ))}
      </div>
      <form className="mb-5 flex flex-wrap items-end gap-3" role="search">
        {sp.status && <input type="hidden" name="status" value={sp.status} />}
        <div><label htmlFor="q" className="field-label">Zoeken</label><input id="q" name="q" defaultValue={sp.q} placeholder="Bestelnummer, e-mail, telefoon" className="field h-10 w-72" /></div>
        <div><label htmlFor="from" className="field-label">Van</label><input id="from" name="from" type="date" defaultValue={sp.from} className="field h-10" /></div>
        <div><label htmlFor="to" className="field-label">Tot en met</label><input id="to" name="to" type="date" defaultValue={sp.to} className="field h-10" /></div>
        <button className="btn btn-dark btn-sm h-10">Filter</button>
        {(sp.q || sp.from || sp.to) && <Link href={sp.status ? `?status=${sp.status}` : "?"} className="text-sm link-underline">Wissen</Link>}
      </form>
      {rows.length === 0 ? (
        <Empty>Geen bestellingen gevonden.</Empty>
      ) : (
        <div className="admin-card overflow-x-auto">
          <table className="admin-table">
            <thead><tr><th>Bestelling</th><th>Datum</th><th>Klant</th><th>Plaats</th><th>Verzending</th><th>Status</th><th className="text-right">Totaal</th></tr></thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id}>
                  <td><Link href={`/admin/bestellingen/${o.id}`} className="font-semibold hover:text-red">{o.number}</Link></td>
                  <td className="whitespace-nowrap">{o.createdAt.toLocaleString("nl-NL", { dateStyle: "short", timeStyle: "short" })}</td>
                  <td>{o.shippingAddress.firstName} {o.shippingAddress.lastName}<div className="text-xs text-stone">{o.email}</div></td>
                  <td>{o.shippingAddress.city}</td>
                  <td className="text-xs">{o.shippingMethodName ?? "—"}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td className="text-right font-semibold">{formatPrice(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} pages={Math.ceil(n / PER)} makeHref={qs} />
    </>
  );
}
