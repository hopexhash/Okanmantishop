import "server-only";
import { and, count, desc, eq, gte, inArray, isNull, lte, sql, sum } from "drizzle-orm";
import { db, schema } from "@/db";
import { isEmailConfigured } from "./email";
import { isMollieConfigured } from "./mollie";
import { getBaseSettings } from "./settings";

export const PAID_STATUSES = ["paid", "processing", "shipped", "delivered"] as const;

export async function getDashboard(days = 30) {
  const since = new Date(Date.now() - days * 86400_000);
  const prevSince = new Date(Date.now() - 2 * days * 86400_000);
  const paid = inArray(schema.orders.status, [...PAID_STATUSES]);

  const [[cur], [prev], [customers], [subs], daily, recent, lowStock, top, [awaiting]] = await Promise.all([
    db.select({ revenue: sum(schema.orders.total), n: count() }).from(schema.orders).where(and(paid, gte(schema.orders.paidAt, since))),
    db.select({ revenue: sum(schema.orders.total), n: count() }).from(schema.orders).where(and(paid, gte(schema.orders.paidAt, prevSince), lte(schema.orders.paidAt, since))),
    db.select({ n: count() }).from(schema.users).where(eq(schema.users.role, "customer")),
    db.select({ n: count() }).from(schema.newsletterSubscribers).where(eq(schema.newsletterSubscribers.status, "subscribed")),
    db
      .select({ day: sql<string>`to_char(date_trunc('day', ${schema.orders.paidAt} at time zone 'Europe/Amsterdam'), 'YYYY-MM-DD')`, revenue: sum(schema.orders.total), n: count() })
      .from(schema.orders)
      .where(and(paid, gte(schema.orders.paidAt, since)))
      .groupBy(sql`1`),
    db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt)).limit(8),
    db
      .select({ id: schema.products.id, name: schema.products.name, stock: schema.products.stockQuantity, threshold: schema.products.lowStockThreshold })
      .from(schema.products)
      .where(and(eq(schema.products.trackStock, true), eq(schema.products.status, "active"), sql`${schema.products.stockQuantity} <= ${schema.products.lowStockThreshold}`))
      .limit(10),
    db
      .select({ productId: schema.orderItems.productId, name: schema.orderItems.name, qty: sum(schema.orderItems.quantity), revenue: sum(schema.orderItems.lineTotal) })
      .from(schema.orderItems)
      .innerJoin(schema.orders, eq(schema.orders.id, schema.orderItems.orderId))
      .where(and(paid, gte(schema.orders.paidAt, since)))
      .groupBy(schema.orderItems.productId, schema.orderItems.name)
      .orderBy(desc(sum(schema.orderItems.quantity)))
      .limit(5),
    db.select({ n: count() }).from(schema.orders).where(eq(schema.orders.status, "paid")),
  ]);

  const series: { day: string; revenue: number; n: number }[] = [];
  const byDay = new Map(daily.map((d) => [d.day, d]));
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400_000);
    const key = d.toLocaleDateString("sv-SE", { timeZone: "Europe/Amsterdam" });
    const row = byDay.get(key);
    series.push({ day: key, revenue: Number(row?.revenue ?? 0), n: Number(row?.n ?? 0) });
  }
  const revenue = Number(cur.revenue ?? 0);
  const prevRevenue = Number(prev.revenue ?? 0);
  return {
    revenue,
    prevRevenue,
    orders: cur.n,
    prevOrders: prev.n,
    aov: cur.n ? Math.round(revenue / cur.n) : 0,
    customers: customers.n,
    subscribers: subs.n,
    toFulfil: awaiting.n,
    series,
    recent,
    lowStock,
    top,
  };
}

/** Launch checklist — derived from real configuration, so the admin sees exactly what is still missing. */
export async function getSetupChecklist() {
  const s = await getBaseSettings();
  const [[unpriced], [zones], [methods], [draftPages]] = await Promise.all([
    db.select({ n: count() }).from(schema.products).where(and(eq(schema.products.status, "active"), isNull(schema.products.price))),
    db.select({ n: count() }).from(schema.shippingZones).where(eq(schema.shippingZones.isActive, true)),
    db.select({ n: count() }).from(schema.shippingMethods).where(eq(schema.shippingMethods.isActive, true)),
    db.select({ n: count() }).from(schema.contentPages).where(eq(schema.contentPages.isDraft, true)),
  ]);
  const appUrl = process.env.APP_URL ?? "";
  return [
    { done: unpriced.n === 0, label: "Prijzen van actieve producten invullen", detail: unpriced.n ? `${unpriced.n} actief product(en) zonder prijs: deze zijn niet bestelbaar.` : "Alle actieve producten hebben een prijs.", href: "/admin/producten?filter=missing" },
    { done: zones.n > 0 && methods.n > 0, label: "Verzendzones en -methoden instellen", detail: zones.n && methods.n ? `${zones.n} zone(s), ${methods.n} methode(n) actief.` : "Zonder verzendmethode kunnen klanten niet afrekenen.", href: "/admin/verzending" },
    { done: isMollieConfigured(), label: "Mollie-betalingen koppelen", detail: isMollieConfigured() ? `Actief (${process.env.MOLLIE_API_KEY?.startsWith("live_") ? "live" : "testmodus"}).` : "Stel MOLLIE_API_KEY in op de server.", href: "/admin/instellingen#betalingen" },
    { done: isEmailConfigured(), label: "E-mail (SMTP) instellen", detail: isEmailConfigured() ? "Transactionele e-mails worden verstuurd." : "Zonder SMTP worden orderbevestigingen niet verstuurd.", href: "/admin/instellingen#email" },
    { done: !!s.business.kvk && !!s.business.vatNumber && !!s.business.legalName, label: "Bedrijfsgegevens (KvK, btw-nummer, juridische naam)", detail: "Verplicht op de website en facturen.", href: "/admin/instellingen" },
    { done: draftPages.n === 0, label: "Juridische pagina's controleren", detail: draftPages.n ? `${draftPages.n} pagina('s) staan nog als concept gemarkeerd.` : "Alle pagina's zijn gecontroleerd.", href: "/admin/paginas" },
    { done: appUrl.startsWith("https://"), label: "Publieke HTTPS-URL (APP_URL)", detail: appUrl.startsWith("https://") ? appUrl : "Nodig voor Mollie-webhooks, e-maillinks en SEO.", href: "/admin/instellingen" },
  ];
}
