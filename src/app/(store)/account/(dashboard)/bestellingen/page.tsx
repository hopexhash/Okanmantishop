import type { Metadata } from "next";
import { noindexRobots } from "@/lib/seo-meta";
import Link from "@/i18n/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { OrderList } from "@/components/shared/order-list";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("account.myOrders"), robots: await noindexRobots() };
}

export default async function OrdersPage() {
  const user = await requireUser("/account/bestellingen");
  const t = await getT();
  const orders = await db.select().from(schema.orders).where(eq(schema.orders.userId, user.id)).orderBy(desc(schema.orders.createdAt)).limit(200);
  return (
    <div>
      <h2 className="mb-6 font-display text-2xl">{t("account.navOrders")}</h2>
      {orders.length === 0 ? (
        <div className="rounded-sm bg-ivory p-8 text-center">
          <p className="text-stone">{t("account.noOrders")}</p>
          <Link href="/producten" className="btn btn-primary mt-6">{t("cart.discoverProducts")}</Link>
        </div>
      ) : (
        <OrderList orders={orders} />
      )}
    </div>
  );
}
