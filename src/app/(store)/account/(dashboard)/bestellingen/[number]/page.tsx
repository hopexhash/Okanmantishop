import type { Metadata } from "next";
import { noindexRobots } from "@/lib/seo-meta";
import Link from "@/i18n/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { loadOrderView } from "@/lib/order-view";
import { OrderDetails, OrderProgress, StatusBadge } from "@/components/shared/order-details";
import { getIntlLocale, getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("account.orderMeta"), robots: await noindexRobots() };
}

export default async function AccountOrderPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const user = await requireUser(`/account/bestellingen/${number}`);
  const [o] = await db.select({ id: schema.orders.id }).from(schema.orders).where(and(eq(schema.orders.number, number), eq(schema.orders.userId, user.id)));
  if (!o) notFound();
  const view = (await loadOrderView({ id: o.id }))!;
  const publicEvents = view.events.filter((e) => !e.isInternal);
  const { order } = view;
  const [t, intl] = await Promise.all([getT(), getIntlLocale()]);
  return (
    <div>
      <Link href="/account/bestellingen" className="text-sm font-semibold link-underline">← {t("account.allOrders")}</Link>
      <div className="mb-8 mt-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl">{t("order.orderNumber", { number: order.number })}</h2>
          <p className="text-sm text-stone">{t("order.placedOn", { date: order.createdAt.toLocaleDateString(intl, { day: "numeric", month: "long", year: "numeric" }) })}</p>
        </div>
        <StatusBadge status={order.status} label={t(`order.status_${order.status}`)} />
      </div>
      <div className="mb-10"><OrderProgress status={order.status} /></div>
      {(order.status === "awaiting_payment" || order.status === "pending") && (
        <p className="mb-8 rounded-sm bg-ivory p-4 text-sm">
          {t("account.orderAwaitingPayment")} <Link href={`/bestelling/${order.accessToken}`} className="font-semibold link-underline">{t("account.viewPaymentStatus")}</Link>
        </p>
      )}
      <OrderDetails view={view} />
      {publicEvents.length > 0 && (
        <section className="mt-12">
          <h3 className="mb-4 font-display text-xl">{t("account.history")}</h3>
          <ol className="space-y-3 border-l border-line pl-6">
            {publicEvents.map((e) => (
              <li key={e.id} className="relative text-sm">
                <span className="absolute -left-[1.72rem] top-1.5 h-2 w-2 rounded-full bg-red" />
                <span className="text-stone">{e.createdAt.toLocaleString(intl, { dateStyle: "medium", timeStyle: "short" })}</span> · {e.message}
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
