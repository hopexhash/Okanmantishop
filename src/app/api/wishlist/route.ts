import { NextResponse, type NextRequest } from "next/server";
import { and, desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getCurrentUser } from "@/lib/auth";

async function list(userId: number) {
  const rows = await db
    .select({ productId: schema.wishlistItems.productId })
    .from(schema.wishlistItems)
    .where(eq(schema.wishlistItems.userId, userId))
    .orderBy(desc(schema.wishlistItems.createdAt));
  return rows.map((r) => r.productId);
}

const idSchema = z.object({ productId: z.number().int().positive() });

/** POST { merge: number[] } → merges local wishlist into the account and returns the full list. */
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ items: [] }, { status: 401 });
  const body = z.object({ merge: z.array(z.number().int().positive()).max(200) }).safeParse(await req.json().catch(() => null));
  if (body.success && body.data.merge.length) {
    const existing = await db.select({ id: schema.products.id }).from(schema.products).where(inArray(schema.products.id, body.data.merge));
    if (existing.length)
      await db
        .insert(schema.wishlistItems)
        .values(existing.map((p) => ({ userId: user.id, productId: p.id })))
        .onConflictDoNothing();
  }
  return NextResponse.json({ items: await list(user.id) });
}

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  const body = idSchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ ok: false }, { status: 400 });
  await db.insert(schema.wishlistItems).values({ userId: user.id, productId: body.data.productId }).onConflictDoNothing();
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  const body = idSchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ ok: false }, { status: 400 });
  await db
    .delete(schema.wishlistItems)
    .where(and(eq(schema.wishlistItems.userId, user.id), eq(schema.wishlistItems.productId, body.data.productId)));
  return NextResponse.json({ ok: true });
}
