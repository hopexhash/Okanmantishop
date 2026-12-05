import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { hydrateCartItems } from "@/lib/cart-server";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/** Restores a cart from an abandoned-cart reminder link (?herstel=token). */
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") ?? "";
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return NextResponse.json({ items: [] }, { status: 400 });
  if (!rateLimit(`restore:${await clientIp()}`, 30, 10 * 60_000).ok) return NextResponse.json({ items: [] }, { status: 429 });
  const [cart] = await db.select().from(schema.carts).where(eq(schema.carts.token, token)).limit(1);
  if (!cart || cart.convertedOrderId) return NextResponse.json({ items: [] }, { status: 404 });
  return NextResponse.json({ items: await hydrateCartItems(cart.items) });
}
