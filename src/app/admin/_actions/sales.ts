"use server";

import { and, eq, ne, sql } from "drizzle-orm";
import { revalidatePath } from "@/lib/data-cache";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { bool, cents, fail, int, list, opt, str, type AdminState } from "./util";

/* ───────── Discounts ───────── */

export async function saveDiscount(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = int(fd, "id");
  const code = str(fd, "code", 60).toUpperCase().replace(/\s+/g, "");
  const type = str(fd, "type") as "percentage" | "fixed" | "free_shipping";
  const errors: Record<string, string> = {};
  if (!/^[A-Z0-9_-]{3,60}$/.test(code)) errors.code = "3–60 tekens: letters, cijfers, - of _.";
  if (!["percentage", "fixed", "free_shipping"].includes(type)) errors.type = "Kies een type.";
  let value = 0;
  if (type === "percentage") {
    value = int(fd, "percent") ?? NaN;
    if (Number.isNaN(value) || value < 1 || value > 100) errors.percent = "Vul 1–100 in.";
  } else if (type === "fixed") {
    value = cents(fd, "amount") ?? NaN;
    if (Number.isNaN(value) || value <= 0) errors.amount = "Vul een bedrag in.";
  }
  const minOrderValue = cents(fd, "minOrderValue");
  if (Number.isNaN(minOrderValue)) errors.minOrderValue = "Ongeldig bedrag.";
  const usageLimit = int(fd, "usageLimit");
  const perCustomerLimit = int(fd, "perCustomerLimit");
  if (Number.isNaN(usageLimit) || (usageLimit != null && usageLimit < 1)) errors.usageLimit = "Ongeldig aantal.";
  if (Number.isNaN(perCustomerLimit) || (perCustomerLimit != null && perCustomerLimit < 1)) errors.perCustomerLimit = "Ongeldig aantal.";
  const startsAt = str(fd, "startsAt") ? new Date(str(fd, "startsAt")) : null;
  const expiresAt = str(fd, "expiresAt") ? new Date(str(fd, "expiresAt")) : null;
  if (startsAt && Number.isNaN(startsAt.getTime())) errors.startsAt = "Ongeldige datum.";
  if (expiresAt && Number.isNaN(expiresAt.getTime())) errors.expiresAt = "Ongeldige datum.";
  if (startsAt && expiresAt && expiresAt <= startsAt) errors.expiresAt = "Moet na de startdatum liggen.";
  const [dupe] = await db
    .select({ id: schema.discountCodes.id })
    .from(schema.discountCodes)
    .where(id ? and(sql`upper(${schema.discountCodes.code}) = ${code}`, ne(schema.discountCodes.id, id)) : sql`upper(${schema.discountCodes.code}) = ${code}`);
  if (dupe) errors.code = "Deze code bestaat al.";
  if (Object.keys(errors).length) return fail("Controleer de gemarkeerde velden.", errors);
  const values = { code, type, value, description: opt(fd, "description", 500), minOrderValue, usageLimit, perCustomerLimit, startsAt, expiresAt, isActive: bool(fd, "isActive") };
  if (id) await db.update(schema.discountCodes).set(values).where(eq(schema.discountCodes.id, id));
  else await db.insert(schema.discountCodes).values(values);
  revalidatePath("/admin/kortingscodes");
  return { ok: true, message: "Kortingscode opgeslagen." };
}

export async function toggleDiscount(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  await db.update(schema.discountCodes).set({ isActive: sql`not ${schema.discountCodes.isActive}` }).where(eq(schema.discountCodes.id, id));
  revalidatePath("/admin/kortingscodes");
}

export async function deleteDiscount(fd: FormData) {
  await requireAdmin({ adminOnly: true });
  await db.delete(schema.discountCodes).where(eq(schema.discountCodes.id, Number(fd.get("id"))));
  revalidatePath("/admin/kortingscodes");
}

/* ───────── Reviews ───────── */

export async function moderateReview(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const status = String(fd.get("status"));
  if (status === "delete") await db.delete(schema.reviews).where(eq(schema.reviews.id, id));
  else if (status === "approved" || status === "rejected" || status === "pending") await db.update(schema.reviews).set({ status }).where(eq(schema.reviews.id, id));
  revalidatePath("/admin/reviews");
  revalidatePath("/", "layout");
}

/* ───────── Shipping ───────── */

const COUNTRY_RE = /^[A-Z]{2}$/;

export async function saveZone(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin({ adminOnly: true });
  const id = int(fd, "id");
  const name = str(fd, "name", 120);
  const countries = list(fd, "countries").map((c) => c.toUpperCase());
  const postalPrefixes = list(fd, "postalPrefixes").map((p) => p.toUpperCase().replace(/\s/g, ""));
  const errors: Record<string, string> = {};
  if (!name) errors.name = "Vul een naam in.";
  if (!countries.length || countries.some((c) => !COUNTRY_RE.test(c))) errors.countries = "Vul landcodes in, bijv. NL, BE.";
  if (postalPrefixes.some((p) => !/^[0-9A-Z]{1,6}$/.test(p))) errors.postalPrefixes = "Alleen cijfers/letters, bijv. 10, 11, 1012.";
  if (Object.keys(errors).length) return fail("Controleer de gemarkeerde velden.", errors);
  const values = { name, countries, postalPrefixes, isActive: bool(fd, "isActive") };
  if (id) await db.update(schema.shippingZones).set(values).where(eq(schema.shippingZones.id, id));
  else await db.insert(schema.shippingZones).values(values);
  revalidatePath("/admin/verzending");
  return { ok: true, message: "Zone opgeslagen." };
}

export async function deleteZone(fd: FormData) {
  await requireAdmin({ adminOnly: true });
  await db.delete(schema.shippingZones).where(eq(schema.shippingZones.id, Number(fd.get("id"))));
  revalidatePath("/admin/verzending");
}

export async function saveMethod(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin({ adminOnly: true });
  const id = int(fd, "id");
  const zoneId = int(fd, "zoneId");
  const name = str(fd, "name", 160);
  const price = cents(fd, "price");
  const freeThreshold = cents(fd, "freeThreshold");
  const minOrderValue = cents(fd, "minOrderValue");
  const errors: Record<string, string> = {};
  if (!zoneId) errors.zoneId = "Kies een zone.";
  if (!name) errors.name = "Vul een naam in.";
  if (price == null || Number.isNaN(price)) errors.price = "Vul de verzendkosten in (0 voor gratis).";
  if (Number.isNaN(freeThreshold)) errors.freeThreshold = "Ongeldig bedrag.";
  if (Number.isNaN(minOrderValue)) errors.minOrderValue = "Ongeldig bedrag.";
  const temps = { supportsAmbient: bool(fd, "supportsAmbient"), supportsChilled: bool(fd, "supportsChilled"), supportsFrozen: bool(fd, "supportsFrozen") };
  if (!temps.supportsAmbient && !temps.supportsChilled && !temps.supportsFrozen) errors.supportsFrozen = "Kies minstens één temperatuurklasse.";
  if (Object.keys(errors).length) return fail("Controleer de gemarkeerde velden.", errors);
  const values = {
    zoneId: zoneId!,
    name,
    description: opt(fd, "description", 500),
    deliveryInfo: opt(fd, "deliveryInfo", 500),
    price: price!,
    freeThreshold,
    minOrderValue,
    ...temps,
    isPickup: bool(fd, "isPickup"),
    isActive: bool(fd, "isActive"),
    sortOrder: int(fd, "sortOrder", 0) || 0,
  };
  if (id) await db.update(schema.shippingMethods).set(values).where(eq(schema.shippingMethods.id, id));
  else await db.insert(schema.shippingMethods).values(values);
  revalidatePath("/admin/verzending");
  return { ok: true, message: "Verzendmethode opgeslagen." };
}

export async function deleteMethod(fd: FormData) {
  await requireAdmin({ adminOnly: true });
  await db.delete(schema.shippingMethods).where(eq(schema.shippingMethods.id, Number(fd.get("id"))));
  revalidatePath("/admin/verzending");
}

/* ───────── Customers / staff ───────── */

export async function setUserRole(fd: FormData) {
  const me = await requireAdmin({ adminOnly: true });
  const id = Number(fd.get("id"));
  const role = String(fd.get("role"));
  if (id === me.id || !["customer", "staff", "admin"].includes(role)) return;
  await db.update(schema.users).set({ role: role as "customer" }).where(eq(schema.users.id, id));
  if (role === "customer") await db.delete(schema.sessions).where(eq(schema.sessions.userId, id));
  revalidatePath("/admin/gebruikers");
}

/* ───────── Messages ───────── */

export async function markMessage(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const op = String(fd.get("op"));
  if (op === "delete") await db.delete(schema.contactMessages).where(eq(schema.contactMessages.id, id));
  else await db.update(schema.contactMessages).set({ isRead: op === "read" }).where(eq(schema.contactMessages.id, id));
  revalidatePath("/admin/berichten");
}

/* ───────── Newsletter ───────── */

export async function setSubscriberStatus(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const op = String(fd.get("op"));
  if (op === "delete") await db.delete(schema.newsletterSubscribers).where(eq(schema.newsletterSubscribers.id, id));
  else if (op === "unsubscribe") await db.update(schema.newsletterSubscribers).set({ status: "unsubscribed" }).where(eq(schema.newsletterSubscribers.id, id));
  revalidatePath("/admin/nieuwsbrief");
}

export async function promoteByEmail(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin({ adminOnly: true });
  const email = str(fd, "email", 320).toLowerCase();
  const role = str(fd, "role") === "admin" ? "admin" : "staff";
  const [u] = await db.select().from(schema.users).where(sql`lower(${schema.users.email}) = ${email}`);
  if (!u) return fail("Er is geen account met dit e-mailadres. Laat de persoon eerst een account aanmaken via de webshop.", { email: "Niet gevonden." });
  await db.update(schema.users).set({ role }).where(eq(schema.users.id, u.id));
  revalidatePath("/admin/gebruikers");
  return { ok: true, message: `${email} is nu ${role === "admin" ? "beheerder" : "medewerker"}.` };
}
