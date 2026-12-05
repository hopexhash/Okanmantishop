import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { moderateReview } from "@/app/admin/_actions/sales";
import { ActionButton } from "@/components/admin/form";
import { Empty, PageHeader, Pill } from "@/components/admin/ui";

export const metadata = { title: "Reviews" };

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const status = (await searchParams).status ?? "pending";
  const rows = await db
    .select({ r: schema.reviews, product: schema.products.name, productId: schema.products.id, email: schema.users.email })
    .from(schema.reviews)
    .innerJoin(schema.products, eq(schema.products.id, schema.reviews.productId))
    .innerJoin(schema.users, eq(schema.users.id, schema.reviews.userId))
    .where(["pending", "approved", "rejected"].includes(status) ? eq(schema.reviews.status, status as "pending") : undefined)
    .orderBy(desc(schema.reviews.createdAt))
    .limit(200);
  return (
    <>
      <PageHeader title="Reviews" description="Alleen klanten met een betaalde bestelling van het product kunnen een review plaatsen. Reviews zijn pas zichtbaar na goedkeuring." />
      <div className="mb-5 flex gap-2 text-sm">
        {[["pending", "Te beoordelen"], ["approved", "Goedgekeurd"], ["rejected", "Afgewezen"]].map(([k, l]) => (
          <Link key={k} href={`?status=${k}`} className={`rounded-full border px-3 py-1 ${status === k ? "border-ink bg-ink text-white" : "border-line"}`}>{l}</Link>
        ))}
      </div>
      {rows.length === 0 ? <Empty>Geen reviews.</Empty> : (
        <ul className="space-y-4">
          {rows.map(({ r, product, productId, email }) => (
            <li key={r.id} className="admin-card p-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-red" aria-label={`${r.rating} van 5 sterren`}>{"★".repeat(r.rating)}<span className="text-line">{"★".repeat(5 - r.rating)}</span></span>
                <Link href={`/admin/producten/${productId}`} className="font-semibold hover:text-red">{product}</Link>
                <span className="text-xs text-stone">{r.authorName} · {email} · {r.createdAt.toLocaleDateString("nl-NL")}</span>
                {r.orderId && <Pill tone="good">Geverifieerde aankoop</Pill>}
              </div>
              {r.title && <p className="mt-3 font-semibold">{r.title}</p>}
              <p className="mt-1 whitespace-pre-line text-sm">{r.body}</p>
              <div className="mt-4 flex gap-4">
                {r.status !== "approved" && <ActionButton action={moderateReview} fields={{ id: r.id, status: "approved" }} className="btn btn-primary btn-sm">Goedkeuren</ActionButton>}
                {r.status !== "rejected" && <ActionButton action={moderateReview} fields={{ id: r.id, status: "rejected" }} className="btn btn-outline btn-sm">Afwijzen</ActionButton>}
                <ActionButton action={moderateReview} fields={{ id: r.id, status: "delete" }} className="text-sm font-semibold text-red link-underline" confirm="Review definitief verwijderen?">Verwijderen</ActionButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
