import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";

/** Loads an order with items, latest payment and customer-visible events. */
export async function loadOrderView(where: { token?: string; id?: number }) {
  const cond = where.token ? eq(schema.orders.accessToken, where.token) : eq(schema.orders.id, where.id!);
  const [order] = await db.select().from(schema.orders).where(cond).limit(1);
  if (!order) return null;
  const [items, payments, events] = await Promise.all([
    db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, order.id)).orderBy(asc(schema.orderItems.id)),
    db.select().from(schema.payments).where(eq(schema.payments.orderId, order.id)).orderBy(desc(schema.payments.createdAt)),
    db.select().from(schema.orderEvents).where(eq(schema.orderEvents.orderId, order.id)).orderBy(asc(schema.orderEvents.createdAt)),
  ]);
  return { order, items, payment: payments[0] ?? null, payments, events };
}
export type OrderView = NonNullable<Awaited<ReturnType<typeof loadOrderView>>>;
