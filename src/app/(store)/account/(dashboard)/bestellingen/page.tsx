import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { OrderList } from "@/components/shared/order-list";

export const metadata: Metadata = { title: "Mijn bestellingen", robots: { index: false } };

export default async function OrdersPage() {
  const user = await requireUser("/account/bestellingen");
  const orders = await db.select().from(schema.orders).where(eq(schema.orders.userId, user.id)).orderBy(desc(schema.orders.createdAt)).limit(200);
  return (
    <div>
      <h2 className="mb-6 font-display text-2xl">Bestellingen</h2>
      {orders.length === 0 ? (
        <div className="rounded-sm bg-ivory p-8 text-center">
          <p className="text-stone">Je hebt nog geen bestellingen geplaatst.</p>
          <Link href="/winkel" className="btn btn-primary mt-6">Ontdek onze producten</Link>
        </div>
      ) : (
        <OrderList orders={orders} />
      )}
    </div>
  );
}
