import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { isEmailConfigured } from "@/lib/email";
import { Empty, PageHeader, Pill } from "@/components/admin/ui";

export const metadata = { title: "E-maillog" };

export default async function EmailLogPage() {
  await requireAdmin();
  const rows = await db.select().from(schema.emailLog).orderBy(desc(schema.emailLog.createdAt)).limit(300);
  return (
    <>
      <PageHeader title="E-maillog" description={isEmailConfigured() ? "Alle verstuurde transactionele e-mails." : "SMTP is niet ingesteld: e-mails worden niet verstuurd en hier als 'skipped' gelogd."} />
      {rows.length === 0 ? <Empty>Nog geen e-mails.</Empty> : (
        <div className="admin-card overflow-x-auto">
          <table className="admin-table">
            <thead><tr><th>Datum</th><th>Aan</th><th>Onderwerp</th><th>Type</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id}>
                  <td className="whitespace-nowrap">{e.createdAt.toLocaleString("nl-NL", { dateStyle: "short", timeStyle: "short" })}</td>
                  <td>{e.to}</td>
                  <td>{e.subject}</td>
                  <td className="text-xs">{e.template}</td>
                  <td><Pill tone={e.status === "sent" ? "good" : e.status === "failed" ? "bad" : "neutral"}>{e.status}</Pill>{e.error && <div className="text-xs text-stone">{e.error}</div>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
