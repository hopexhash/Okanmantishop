import Link from "next/link";
import { asc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { PageHeader, Pill } from "@/components/admin/ui";

export const metadata = { title: "Pagina's" };

export default async function PagesPage() {
  await requireAdmin();
  const rows = await db.select().from(schema.contentPages).orderBy(asc(schema.contentPages.title));
  return (
    <>
      <PageHeader title="Pagina's" description="Juridische teksten zijn opgezet als concept en moeten door de ondernemer (of een jurist) worden gecontroleerd en aangevuld. Zolang 'concept' aan staat, ziet de bezoeker een melding." />
      <div className="admin-card overflow-x-auto">
        <table className="admin-table">
          <thead><tr><th>Titel</th><th>URL</th><th>Status</th><th>Laatst gewijzigd</th></tr></thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td><Link href={`/admin/paginas/${p.id}`} className="font-semibold hover:text-red">{p.title}</Link></td>
                <td><a href={`/${p.slug}`} target="_blank" rel="noreferrer" className="text-stone hover:text-ink">/{p.slug} ↗</a></td>
                <td><Pill tone={p.isDraft ? "warn" : "good"}>{p.isDraft ? "Concept – controleren" : "Gepubliceerd"}</Pill></td>
                <td>{p.updatedAt.toLocaleDateString("nl-NL")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
