import { NextResponse, type NextRequest } from "next/server";
import { and, desc, eq, gte, ilike, lte, or, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import { getAdminOrNull } from "@/lib/auth";

function csv(rows: (string | number | null | undefined)[][]): string {
  const esc = (v: string | number | null | undefined) => {
    let s = v == null ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // prevent CSV formula injection
    return /[",;\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + rows.map((r) => r.map(esc).join(";")).join("\r\n");
}
const euro = (c: number) => (c / 100).toFixed(2).replace(".", ",");

/** Admin-only CSV exports (semicolon-separated for Dutch Excel). */
export async function GET(req: NextRequest, { params }: { params: Promise<{ type: string }> }) {
  const admin = await getAdminOrNull();
  if (!admin) return new NextResponse("Unauthorized", { status: 401 });
  const { type } = await params;
  const sp = req.nextUrl.searchParams;
  let body: string;
  if (type === "orders") {
    const where: SQL[] = [];
    if (sp.get("status")) where.push(eq(schema.orders.status, sp.get("status") as "paid"));
    if (sp.get("q")) where.push(or(ilike(schema.orders.number, `%${sp.get("q")}%`), ilike(schema.orders.email, `%${sp.get("q")}%`))!);
    if (sp.get("from")) where.push(gte(schema.orders.createdAt, new Date(sp.get("from")!)));
    if (sp.get("to")) where.push(lte(schema.orders.createdAt, new Date(`${sp.get("to")}T23:59:59`)));
    const rows = await db.select().from(schema.orders).where(where.length ? and(...where) : undefined).orderBy(desc(schema.orders.createdAt)).limit(10000);
    body = csv([
      ["Bestelnummer", "Datum", "Status", "E-mail", "Naam", "Postcode", "Plaats", "Land", "Verzendmethode", "Subtotaal", "Korting", "Verzending", "Btw", "Totaal", "Kortingscode"],
      ...rows.map((o) => [o.number, o.createdAt.toISOString(), o.status, o.email, `${o.shippingAddress.firstName} ${o.shippingAddress.lastName}`, o.shippingAddress.postalCode, o.shippingAddress.city, o.shippingAddress.country, o.shippingMethodName, euro(o.subtotal), euro(o.discountTotal), euro(o.shippingTotal), euro(o.vatTotal), euro(o.total), o.discountCode]),
    ]);
  } else if (type === "subscribers") {
    const rows = await db.select().from(schema.newsletterSubscribers).orderBy(desc(schema.newsletterSubscribers.createdAt));
    body = csv([["E-mail", "Naam", "Status", "Bron", "Toestemming op", "Toestemmingstekst"], ...rows.map((s) => [s.email, s.name, s.status, s.source, s.consentAt.toISOString(), s.consentText])]);
  } else if (type === "customers") {
    const rows = await db.select().from(schema.users).where(eq(schema.users.role, "customer")).orderBy(desc(schema.users.createdAt));
    body = csv([["E-mail", "Voornaam", "Achternaam", "Telefoon", "Marketing", "Aangemaakt"], ...rows.map((u) => [u.email, u.firstName, u.lastName, u.phone, u.marketingConsent ? "ja" : "nee", u.createdAt.toISOString()])]);
  } else return new NextResponse("Not found", { status: 404 });
  return new NextResponse(body, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="okanmanti-${type}-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" },
  });
}
