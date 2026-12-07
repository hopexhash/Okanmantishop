import { NextResponse, type NextRequest } from "next/server";
import { and, eq, gt, isNull, lt } from "drizzle-orm";
import { timingSafeEqual } from "node:crypto";
import { db, schema } from "@/db";
import { isEmailConfigured, sendAbandonedCartReminder } from "@/lib/email";
import { randomToken } from "@/lib/password";
import { getBaseSettings } from "@/lib/settings";

function authorized(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) return false;
  const given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Sends ONE reminder per abandoned cart, only to logged-in customers who explicitly opted in
 * (carts.reminder_consent). Call periodically (e.g. hourly) with `Authorization: Bearer $CRON_SECRET`.
 */
async function run(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await getBaseSettings()).commerce.abandonedCartReminders) return NextResponse.json({ sent: 0, skipped: "Disabled in settings" });
  if (!isEmailConfigured()) return NextResponse.json({ sent: 0, skipped: "SMTP not configured" });
  const now = Date.now();
  const rows = await db
    .select()
    .from(schema.carts)
    .where(
      and(
        eq(schema.carts.reminderConsent, true),
        isNull(schema.carts.reminderSentAt),
        isNull(schema.carts.convertedOrderId),
        lt(schema.carts.updatedAt, new Date(now - 3 * 3600_000)),
        gt(schema.carts.updatedAt, new Date(now - 7 * 86400_000)),
      ),
    )
    .limit(100);
  let sent = 0;
  for (const c of rows) {
    if (!c.email || !c.items.length) continue;
    const token = c.token ?? randomToken(24);
    const claimed = await db
      .update(schema.carts)
      .set({ reminderSentAt: new Date(), token })
      .where(and(eq(schema.carts.id, c.id), isNull(schema.carts.reminderSentAt)))
      .returning({ id: schema.carts.id });
    if (!claimed.length) continue;
    const r = await sendAbandonedCartReminder(c.email, token);
    if (r.status === "sent") sent++;
  }
  return NextResponse.json({ checked: rows.length, sent });
}
export const GET = run;
export const POST = run;
