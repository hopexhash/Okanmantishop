import "server-only";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { ShippingOption } from "./structured-data";

type Temp = "ambient" | "chilled" | "frozen";

/**
 * Active, non-pickup shipping methods in active zones that can carry a product of this temperature
 * class (and aren't restricted for `productId`), for structured data and the Merchant Center feed.
 * Empty when nothing is configured: then no shipping is claimed anywhere.
 */
export async function getPublicShippingOptions(temperature: Temp, productId?: number): Promise<ShippingOption[]> {
  try {
    const M = schema.shippingMethods;
    const Z = schema.shippingZones;
    const [rows, restricted] = await Promise.all([
      db
        .select({ m: M, countries: Z.countries, postalPrefixes: Z.postalPrefixes })
        .from(M)
        .innerJoin(Z, eq(Z.id, M.zoneId))
        .where(and(eq(M.isActive, true), eq(Z.isActive, true), eq(M.isPickup, false))),
      productId != null
        ? db.select({ methodId: schema.shippingRestrictions.methodId }).from(schema.shippingRestrictions).where(eq(schema.shippingRestrictions.productId, productId))
        : Promise.resolve([]),
    ]);
    const blocked = new Set(restricted.map((r) => r.methodId));
    return rows
      .filter((r) => (temperature === "frozen" ? r.m.supportsFrozen : temperature === "chilled" ? r.m.supportsChilled : r.m.supportsAmbient))
      .filter((r) => !blocked.has(r.m.id) && r.countries.length > 0)
      .map((r) => ({ name: r.m.name, price: r.m.price, countries: r.countries, postalPrefixes: r.postalPrefixes }));
  } catch {
    return [];
  }
}
