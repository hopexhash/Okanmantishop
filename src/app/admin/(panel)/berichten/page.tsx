import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { markMessage } from "@/app/admin/_actions/sales";
import { ActionButton } from "@/components/admin/form";
import { Empty, PageHeader, Pill } from "@/components/admin/ui";
import { BUSINESS_COUNTRY_LABELS, BUSINESS_TYPE_LABELS } from "@/lib/business-enquiry-options";

export const metadata = { title: "Berichten" };

export default async function MessagesPage() {
  await requireAdmin();
  const rows = await db.select().from(schema.contactMessages).orderBy(desc(schema.contactMessages.createdAt)).limit(300);
  return (
    <>
      <PageHeader title="Berichten" description="Berichten via het contactformulier en zakelijke aanvragen (/zakelijk). Er wordt ook een e-mail gestuurd als SMTP is ingesteld." />
      {rows.length === 0 ? <Empty>Nog geen berichten.</Empty> : (
        <ul className="space-y-4">
          {rows.map((m) => (
            <li key={m.id} className={`admin-card p-5 ${m.isRead ? "" : "border-l-4 border-l-red"}`}>
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-semibold">{m.name}</span>
                <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject ?? "je bericht"}`)}`} className="text-sm link-underline">{m.email}</a>
                {m.phone && <span className="text-sm text-stone">{m.phone}</span>}
                <span className="text-xs text-stone">{m.createdAt.toLocaleString("nl-NL", { dateStyle: "short", timeStyle: "short" })}</span>
                {m.kind === "business" && <Pill tone="warn">Zakelijk</Pill>}
                {!m.isRead && <Pill tone="bad">Nieuw</Pill>}
              </div>
              {m.kind === "business" && m.details && (
                <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
                  {(
                    [
                      ["Bedrijf", m.details.companyName],
                      ["Type", BUSINESS_TYPE_LABELS[m.details.businessType as keyof typeof BUSINESS_TYPE_LABELS] ?? m.details.businessType],
                      ["Land", BUSINESS_COUNTRY_LABELS[m.details.country as keyof typeof BUSINESS_COUNTRY_LABELS] ?? m.details.country],
                      ["Plaats", m.details.city],
                      ["Taal", m.details.locale?.toUpperCase()],
                    ] as [string, string | undefined][]
                  )
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k} className="contents">
                        <dt className="text-stone">{k}</dt>
                        <dd className="font-semibold">{v}</dd>
                      </div>
                    ))}
                </dl>
              )}
              {m.subject && <p className="mt-2 font-semibold">{m.subject}</p>}
              <p className="mt-1 whitespace-pre-line text-sm">{m.message}</p>
              <div className="mt-4 flex gap-4">
                <ActionButton action={markMessage} fields={{ id: m.id, op: m.isRead ? "unread" : "read" }}>{m.isRead ? "Markeer als ongelezen" : "Markeer als gelezen"}</ActionButton>
                <ActionButton action={markMessage} fields={{ id: m.id, op: "delete" }} className="text-sm font-semibold text-red link-underline" confirm="Bericht verwijderen?">Verwijderen</ActionButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
