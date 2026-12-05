import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { db, schema } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { hydrateCartItems } from "@/lib/cart-server";
import { eq } from "drizzle-orm";

const bodySchema = z.object({
  items: z
    .array(z.object({ productId: z.number().int().positive(), variantId: z.number().int().positive().nullish(), quantity: z.number().int().min(1).max(99) }))
    .max(50),
});

/** Stores the logged-in customer's cart server-side (cross-device persistence, abandoned-cart overview). */
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });
  await db
    .insert(schema.carts)
    .values({ userId: user.id, email: user.email, items: parsed.data.items, convertedOrderId: null })
    .onConflictDoUpdate({ target: schema.carts.userId, set: { items: parsed.data.items, convertedOrderId: null, reminderSentAt: null, updatedAt: new Date() } });
  return NextResponse.json({ ok: true });
}

/** Returns the logged-in customer's saved cart (used when the local cart is empty, e.g. on a new device). */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ items: [] }, { status: 401 });
  const [cart] = await db.select().from(schema.carts).where(eq(schema.carts.userId, user.id)).limit(1);
  if (!cart || cart.convertedOrderId) return NextResponse.json({ items: [] });
  return NextResponse.json({ items: await hydrateCartItems(cart.items) });
}
