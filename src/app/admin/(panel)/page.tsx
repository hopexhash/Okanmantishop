import Link from "next/link";
import { getDashboard, getSetupChecklist } from "@/lib/admin-stats";
import { formatPrice } from "@/lib/money";
import { StatusBadge } from "@/components/shared/order-details";
import { Card, Empty, PageHeader } from "@/components/admin/ui";
import { SalesChart } from "@/components/admin/sales-chart";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const [d, checklist] = await Promise.all([getDashboard(30), getSetupChecklist()]);
  const open = checklist.filter((c) => !c.done);
  return (
    <>
      <PageHeader title="Dashboard" description="Overzicht van de afgelopen 30 dagen. Alleen bevestigde (betaalde) bestellingen tellen mee." />
      {open.length > 0 && (
        <Card title={`Lanceerchecklist · ${checklist.length - open.length}/${checklist.length} gereed`} description="Deze punten zijn nodig voordat de webshop volledig operationeel is." className="mb-8 border-red/30">
          <ul className="divide-y divide-line">
            {checklist.map((c) => (
              <li key={c.label} className="flex items-start gap-3 py-3">
                <span aria-hidden className={`mt-0.5 inline-flex h-5 w-5 flex-none items-center justify-center rounded-full text-[0.7rem] font-bold ${c.done ? "bg-success text-white" : "border-2 border-red text-red"}`}>{c.done ? "✓" : "!"}</span>
                <div className="flex-1">
                  <p className="text-sm font-semibold">{c.label} <span className="sr-only">{c.done ? "(gereed)" : "(open)"}</span></p>
                  <p className="text-xs text-stone">{c.detail}</p>
                </div>
                {!c.done && <Link href={c.href} className="text-sm font-semibold text-red link-underline">Instellen</Link>}
              </li>
            ))}
          </ul>
        </Card>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Omzet (incl. btw)" value={formatPrice(d.revenue)} delta={pct(d.revenue, d.prevRevenue)} />
        <Kpi label="Bestellingen" value={String(d.orders)} delta={pct(d.orders, d.prevOrders)} />
        <Kpi label="Gem. orderwaarde" value={formatPrice(d.aov)} />
        <Kpi label="Te verwerken" value={String(d.toFulfil)} href="/admin/bestellingen?status=paid" hint={`${d.customers} klantaccounts · ${d.subscribers} abonnees`} />
      </div>
      <Card title="Omzet per dag" className="mt-6">
        <SalesChart data={d.series} />
      </Card>
      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="Recente bestellingen" className="xl:col-span-2" actions={<Link href="/admin/bestellingen" className="text-sm font-semibold link-underline">Alle</Link>}>
          {d.recent.length === 0 ? (
            <Empty>Nog geen bestellingen.</Empty>
          ) : (
            <div className="-mx-6 overflow-x-auto">
              <table className="admin-table">
                <thead><tr><th>Bestelling</th><th>Klant</th><th>Status</th><th className="text-right">Totaal</th></tr></thead>
                <tbody>
                  {d.recent.map((o) => (
                    <tr key={o.id}>
                      <td><Link href={`/admin/bestellingen/${o.id}`} className="font-semibold hover:text-red">{o.number}</Link><div className="text-xs text-stone">{o.createdAt.toLocaleString("nl-NL", { dateStyle: "short", timeStyle: "short" })}</div></td>
                      <td>{o.shippingAddress.firstName} {o.shippingAddress.lastName}</td>
                      <td><StatusBadge status={o.status} /></td>
                      <td className="text-right font-semibold">{formatPrice(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        <div className="space-y-6">
          <Card title="Best verkocht (30 dagen)">
            {d.top.length === 0 ? <p className="text-sm text-stone">Nog geen verkopen.</p> : (
              <ol className="space-y-3 text-sm">
                {d.top.map((t, i) => (
                  <li key={`${t.productId}-${t.name}`} className="flex justify-between gap-3"><span><span className="mr-2 text-stone">{i + 1}.</span>{t.name}</span><span className="font-semibold">{Number(t.qty)}×</span></li>
                ))}
              </ol>
            )}
          </Card>
          <Card title="Lage voorraad">
            {d.lowStock.length === 0 ? <p className="text-sm text-stone">Geen producten met lage voorraad (alleen producten met voorraadbeheer).</p> : (
              <ul className="space-y-3 text-sm">
                {d.lowStock.map((p) => (
                  <li key={p.id} className="flex justify-between gap-3"><Link href={`/admin/producten/${p.id}`} className="hover:text-red">{p.name}</Link><span className={`font-semibold ${p.stock === 0 ? "text-red" : ""}`}>{p.stock}</span></li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

function pct(cur: number, prev: number): number | null {
  if (!prev) return null;
  return Math.round(((cur - prev) / prev) * 100);
}

function Kpi({ label, value, delta, href, hint }: { label: string; value: string; delta?: number | null; href?: string; hint?: string }) {
  const inner = (
    <>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-stone">{label}</p>
      <p className="mt-3 font-display text-3xl">{value}</p>
      {delta != null && <p className={`mt-1 text-xs font-semibold ${delta >= 0 ? "text-success" : "text-red"}`}>{delta >= 0 ? "▲" : "▼"} {Math.abs(delta)}% t.o.v. vorige periode</p>}
      {hint && <p className="mt-1 text-xs text-stone">{hint}</p>}
    </>
  );
  return href ? <Link href={href} className="admin-card block p-5 hover:border-ink">{inner}</Link> : <div className="admin-card p-5">{inner}</div>;
}
