import { count, desc, eq, ilike } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { setSubscriberStatus } from "@/app/admin/_actions/sales";
import { ActionButton } from "@/components/admin/form";
import { Empty, PageHeader, Pagination, Pill } from "@/components/admin/ui";

export const metadata = { title: "Nieuwsbrief" };
const PER = 50;

export default async function NewsletterPage({ searchParams }: { searchParams: Promise<{ q?: string; p?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.p) || 1);
  const cond = sp.q ? ilike(schema.newsletterSubscribers.email, `%${sp.q}%`) : undefined;
  const [rows, [{ n }], [{ active }]] = await Promise.all([
    db.select().from(schema.newsletterSubscribers).where(cond).orderBy(desc(schema.newsletterSubscribers.createdAt)).limit(PER).offset((page - 1) * PER),
    db.select({ n: count() }).from(schema.newsletterSubscribers).where(cond),
    db.select({ active: count() }).from(schema.newsletterSubscribers).where(eq(schema.newsletterSubscribers.status, "subscribed")),
  ]);
  return (
    <>
      <PageHeader
        title="Nieuwsbrief"
        description={`${active} actieve abonnee(s). Aanmeldingen worden met toestemmingstekst en tijdstip opgeslagen (AVG). Exporteer naar je e-mailmarketingtool; versturen gebeurt daar.`}
        actions={<a href="/api/admin/export/subscribers" className="btn btn-outline btn-sm">Exporteer CSV</a>}
      />
      <form className="mb-5 flex gap-3" role="search">
        <label htmlFor="q" className="sr-only">Zoeken</label>
        <input id="q" name="q" defaultValue={sp.q} placeholder="E-mail" className="field h-10 max-w-xs" />
        <button className="btn btn-dark btn-sm h-10">Zoeken</button>
      </form>
      {rows.length === 0 ? <Empty>Nog geen aanmeldingen.</Empty> : (
        <div className="admin-card overflow-x-auto">
          <table className="admin-table">
            <thead><tr><th>E-mail</th><th>Status</th><th>Bron</th><th>Toestemming</th><th /></tr></thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id}>
                  <td>{s.email}{s.name && <div className="text-xs text-stone">{s.name}</div>}</td>
                  <td><Pill tone={s.status === "subscribed" ? "good" : "neutral"}>{s.status === "subscribed" ? "Aangemeld" : "Afgemeld"}</Pill></td>
                  <td>{s.source ?? "—"}</td>
                  <td className="text-xs">{s.consentAt.toLocaleString("nl-NL", { dateStyle: "short", timeStyle: "short" })}</td>
                  <td className="space-x-4 text-right">
                    {s.status === "subscribed" && <ActionButton action={setSubscriberStatus} fields={{ id: s.id, op: "unsubscribe" }}>Afmelden</ActionButton>}
                    <ActionButton action={setSubscriberStatus} fields={{ id: s.id, op: "delete" }} className="text-sm font-semibold text-red link-underline" confirm="Gegevens definitief verwijderen?">Verwijderen</ActionButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} pages={Math.ceil(n / PER)} makeHref={(p) => `?${new URLSearchParams({ ...(sp.q ? { q: sp.q } : {}), p: String(p) })}`} />
    </>
  );
}
