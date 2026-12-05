import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";

const PAID = ["paid", "processing", "shipped", "delivered"] as const;

/** Returns the paid order id containing this product for this user, or null. Only verified buyers can review. */
export async function findVerifiedPurchase(userId: number, productId: number) {
  const [row] = await db
    .select({ orderId: schema.orders.id })
    .from(schema.orders)
    .innerJoin(schema.orderItems, eq(schema.orderItems.orderId, schema.orders.id))
    .where(and(eq(schema.orders.userId, userId), eq(schema.orderItems.productId, productId), inArray(schema.orders.status, [...PAID])))
    .limit(1);
  return row?.orderId ?? null;
}

