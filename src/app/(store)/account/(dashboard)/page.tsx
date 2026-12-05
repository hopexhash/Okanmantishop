import type { Metadata } from "next";
import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { OrderList } from "@/components/shared/order-list";

export const metadata: Metadata = { title: "Mijn account", robots: { index: false } };

export default async function AccountHome({ searchParams }: { searchParams: Promise<{ welkom?: string; wachtwoord?: string }> }) {
  const user = await requireUser("/account");
  const sp = await searchParams;
  const [orders, [{ n: addressCount }], [{ n: wishCount }]] = await Promise.all([
    db.select().from(schema.orders).where(eq(schema.orders.userId, user.id)).orderBy(desc(schema.orders.createdAt)).limit(3),
    db.select({ n: count() }).from(schema.addresses).where(eq(schema.addresses.userId, user.id)),
    db.select({ n: count() }).from(schema.wishlistItems).where(eq(schema.wishlistItems.userId, user.id)),
  ]);
  return (
    <div className="space-y-10">
      {sp.welkom && <p role="status" className="rounded-sm bg-success/10 p-4 text-sm font-semibold text-success">Welkom! Je account is aangemaakt.</p>}
      {sp.wachtwoord && <p role="status" className="rounded-sm bg-success/10 p-4 text-sm font-semibold text-success">Je wachtwoord is opnieuw ingesteld.</p>}
      <div className="grid gap-4 sm:grid-cols-3">
        <Tile href="/account/bestellingen" label="Bestellingen" value={orders.length ? "Bekijk" : "Nog geen"} />
        <Tile href="/account/adressen" label="Opgeslagen adressen" value={String(addressCount)} />
        <Tile href="/verlanglijst" label="Verlanglijst" value={String(wishCount)} />
      </div>
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl">Recente bestellingen</h2>
          {orders.length > 0 && <Link href="/account/bestellingen" className="text-sm font-semibold link-underline">Alle bestellingen</Link>}
        </div>
        {orders.length === 0 ? (
          <div className="rounded-sm bg-ivory p-8 text-center">
            <p className="text-stone">Je hebt nog geen bestellingen geplaatst.</p>
            <Link href="/winkel" className="btn btn-primary mt-6">Ontdek onze producten</Link>
          </div>
        ) : (
          <OrderList orders={orders} />
        )}
      </section>
    </div>
  );
}

function Tile({ href, label, value }: { href: string; label: string; value: string }) {
  return (
    <Link href={href} className="group rounded-sm border border-line p-6 transition-colors hover:border-ink">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone">{label}</p>
      <p className="mt-3 font-display text-3xl group-hover:text-red">{value}</p>
    </Link>
  );
}
