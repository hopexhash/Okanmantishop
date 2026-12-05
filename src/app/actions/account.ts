"use server";

import { and, eq, gt, isNull, ne, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, schema } from "@/db";
import { createSession, destroyAllSessions, destroySession, requireUser, SESSION_COOKIE } from "@/lib/auth";
import { sendPasswordReset } from "@/lib/email";
import { hashPassword, randomToken, sha256, verifyPassword } from "@/lib/password";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";
import { safeNext } from "@/lib/url";
import type { FormState } from "./public";

const email = z.string().trim().toLowerCase().max(320).email("Vul een geldig e-mailadres in.");
const password = z
  .string()
  .min(10, "Je wachtwoord moet minimaal 10 tekens bevatten.")
  .max(200, "Je wachtwoord is te lang.")
  .refine((p) => /[A-Za-z]/.test(p) && /[0-9]/.test(p), "Gebruik minimaal één letter en één cijfer.");
const name = (msg: string) => z.string().trim().min(1, msg).max(120);

/** Echo non-secret fields back so React 19's automatic form reset doesn't wipe them after an error. */
function keep(fd: FormData, keys: string[]): Record<string, string> {
  return Object.fromEntries(keys.map((k) => [k, String(fd.get(k) ?? "").slice(0, 320)]));
}

function fieldErrors(e: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of e.issues) out[i.path.join(".")] ??= i.message;
  return out;
}

let dummyHash: Promise<string> | null = null;
const getDummyHash = () => (dummyHash ??= hashPassword(randomToken(16)));

async function findUserByEmail(addr: string) {
  const [u] = await db.select().from(schema.users).where(sql`lower(${schema.users.email}) = ${addr}`).limit(1);
  return u ?? null;
}

/* ───────── Login / logout ───────── */

export async function login(_prev: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  const parsed = z.object({ email, password: z.string().min(1, "Vul je wachtwoord in.").max(200) }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { values: keep(fd, ["email"]), ok: false, message: "Controleer de gemarkeerde velden.", errors: fieldErrors(parsed.error) };
  if (!rateLimit(`login:${ip}`, 20, 15 * 60_000).ok || !rateLimit(`login:${parsed.data.email}`, 8, 15 * 60_000).ok)
    return { values: keep(fd, ["email"]), ok: false, message: "Te veel inlogpogingen. Probeer het over 15 minuten opnieuw." };
  const user = await findUserByEmail(parsed.data.email);
  // Always run a hash comparison to avoid leaking which emails exist via timing.
  const valid = await verifyPassword(parsed.data.password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !valid) return { values: keep(fd, ["email"]), ok: false, message: "E-mailadres of wachtwoord is onjuist." };
  await createSession(user.id);
  const isStaff = user.role === "admin" || user.role === "staff";
  redirect(safeNext(String(fd.get("next") ?? ""), String(fd.get("area")) === "admin" && isStaff ? "/admin" : "/account"));
}

export async function logout() {
  await destroySession();
  redirect("/");
}

/* ───────── Register ───────── */

export async function register(_prev: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!rateLimit(`register:${ip}`, 5, 60 * 60_000).ok) return { values: keep(fd, ["firstName", "lastName", "email"]), ok: false, message: "Te veel registraties. Probeer het later opnieuw." };
  if (fd.get("company")) return { values: keep(fd, ["firstName", "lastName", "email"]), ok: false, message: "Er ging iets mis." }; // honeypot
  const parsed = z
    .object({
      firstName: name("Vul je voornaam in."),
      lastName: name("Vul je achternaam in."),
      email,
      password,
      privacy: z.literal("on", { error: "Ga akkoord met het privacybeleid." }),
    })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { values: keep(fd, ["firstName", "lastName", "email"]), ok: false, message: "Controleer de gemarkeerde velden.", errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  if (await findUserByEmail(d.email))
    return { values: keep(fd, ["firstName", "lastName", "email"]), ok: false, message: "Er bestaat al een account met dit e-mailadres. Log in of herstel je wachtwoord.", errors: { email: "Dit e-mailadres is al in gebruik." } };

  const marketing = fd.get("marketing") === "on";
  const [user] = await db
    .insert(schema.users)
    .values({ email: d.email, passwordHash: await hashPassword(d.password), firstName: d.firstName, lastName: d.lastName, marketingConsent: marketing })
    .returning({ id: schema.users.id });
  if (marketing) await subscribe(d.email, `${d.firstName} ${d.lastName}`, "registratie");
  await createSession(user.id);
  redirect(safeNext(String(fd.get("next") ?? ""), "/account?welkom=1"));
}

async function subscribe(addr: string, fullName: string | null, source: string) {
  const s = await getSettings();
  const [existing] = await db.select().from(schema.newsletterSubscribers).where(sql`lower(${schema.newsletterSubscribers.email}) = ${addr}`);
  if (existing) {
    if (existing.status !== "subscribed")
      await db
        .update(schema.newsletterSubscribers)
        .set({ status: "subscribed", consentText: s.newsletter.consentText, consentAt: new Date(), source })
        .where(eq(schema.newsletterSubscribers.id, existing.id));
    return;
  }
  await db.insert(schema.newsletterSubscribers).values({ email: addr, name: fullName, consentText: s.newsletter.consentText, source, unsubscribeToken: randomToken(24) });
}

/* ───────── Password reset ───────── */

export async function requestPasswordReset(_prev: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  const parsed = email.safeParse(fd.get("email"));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message, errors: { email: parsed.error.issues[0].message } };
  const generic: FormState = { ok: true, message: "Als er een account bestaat met dit e-mailadres, ontvang je binnen enkele minuten een e-mail met een link om je wachtwoord opnieuw in te stellen." };
  if (!rateLimit(`reset:${ip}`, 5, 30 * 60_000).ok || !rateLimit(`reset:${parsed.data}`, 3, 30 * 60_000).ok) return generic;
  const user = await findUserByEmail(parsed.data);
  if (user) {
    const token = randomToken(32);
    await db.insert(schema.passwordResetTokens).values({ id: sha256(token), userId: user.id, expiresAt: new Date(Date.now() + 60 * 60_000) });
    await sendPasswordReset(user.email, token);
  }
  return generic;
}

export async function resetPassword(_prev: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!rateLimit(`resetpw:${ip}`, 10, 30 * 60_000).ok) return { ok: false, message: "Te veel pogingen. Probeer het later opnieuw." };
  const token = String(fd.get("token") ?? "");
  const parsed = z
    .object({ password, confirm: z.string() })
    .refine((v) => v.password === v.confirm, { message: "De wachtwoorden komen niet overeen.", path: ["confirm"] })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: "Controleer de gemarkeerde velden.", errors: fieldErrors(parsed.error) };
  if (!token || token.length > 100) return { ok: false, message: "Deze link is ongeldig of verlopen." };

  const [row] = await db
    .update(schema.passwordResetTokens)
    .set({ usedAt: new Date() })
    .where(and(eq(schema.passwordResetTokens.id, sha256(token)), isNull(schema.passwordResetTokens.usedAt), gt(schema.passwordResetTokens.expiresAt, new Date())))
    .returning({ userId: schema.passwordResetTokens.userId });
  if (!row) return { ok: false, message: "Deze link is ongeldig of verlopen. Vraag een nieuwe link aan." };
  await db.update(schema.users).set({ passwordHash: await hashPassword(parsed.data.password) }).where(eq(schema.users.id, row.userId));
  await destroyAllSessions(row.userId);
  await createSession(row.userId);
  redirect("/account?wachtwoord=1");
}

/* ───────── Profile ───────── */

export async function updateProfile(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/account/gegevens");
  const parsed = z
    .object({
      firstName: name("Vul je voornaam in."),
      lastName: name("Vul je achternaam in."),
      email,
      phone: z.string().trim().max(40).regex(/^[+0-9 ()-]*$/, "Vul een geldig telefoonnummer in.").optional(),
    })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: "Controleer de gemarkeerde velden.", errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  if (d.email !== user.email.toLowerCase()) {
    const [taken] = await db.select({ id: schema.users.id }).from(schema.users).where(and(sql`lower(${schema.users.email}) = ${d.email}`, ne(schema.users.id, user.id)));
    if (taken) return { ok: false, message: "Dit e-mailadres is al in gebruik.", errors: { email: "Dit e-mailadres is al in gebruik." } };
  }
  const marketing = fd.get("marketing") === "on";
  const reminders = fd.get("reminders") === "on";
  await db.update(schema.users).set({ firstName: d.firstName, lastName: d.lastName, email: d.email, phone: d.phone || null, marketingConsent: marketing }).where(eq(schema.users.id, user.id));
  if (marketing) await subscribe(d.email, `${d.firstName} ${d.lastName}`, "account");
  else await db.update(schema.newsletterSubscribers).set({ status: "unsubscribed" }).where(sql`lower(${schema.newsletterSubscribers.email}) = ${d.email}`);
  await db
    .insert(schema.carts)
    .values({ userId: user.id, email: d.email, items: [], reminderConsent: reminders })
    .onConflictDoUpdate({ target: schema.carts.userId, set: { reminderConsent: reminders, email: d.email } });
  revalidatePath("/account", "layout");
  return { ok: true, message: "Je gegevens zijn opgeslagen." };
}

export async function changePassword(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/account/gegevens");
  if (!rateLimit(`chpw:${user.id}`, 8, 30 * 60_000).ok) return { ok: false, message: "Te veel pogingen. Probeer het later opnieuw." };
  const parsed = z
    .object({ current: z.string().min(1, "Vul je huidige wachtwoord in."), password, confirm: z.string() })
    .refine((v) => v.password === v.confirm, { message: "De wachtwoorden komen niet overeen.", path: ["confirm"] })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: "Controleer de gemarkeerde velden.", errors: fieldErrors(parsed.error) };
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, user.id));
  if (!(await verifyPassword(parsed.data.current, u.passwordHash)))
    return { ok: false, message: "Je huidige wachtwoord is onjuist.", errors: { current: "Onjuist wachtwoord." } };
  await db.update(schema.users).set({ passwordHash: await hashPassword(parsed.data.password) }).where(eq(schema.users.id, user.id));
  await destroyAllSessions(user.id);
  await createSession(user.id);
  return { ok: true, message: "Je wachtwoord is gewijzigd. Andere apparaten zijn uitgelogd." };
}

export async function deleteAccount(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/account/gegevens");
  const [u] = await db.select().from(schema.users).where(eq(schema.users.id, user.id));
  if (u.role !== "customer") return { ok: false, message: "Beheerdersaccounts kunnen hier niet worden verwijderd." };
  if (!(await verifyPassword(String(fd.get("password") ?? ""), u.passwordHash)))
    return { ok: false, message: "Wachtwoord onjuist.", errors: { password: "Onjuist wachtwoord." } };
  // Orders are retained for legal bookkeeping obligations (user link is set to null by FK).
  await db.delete(schema.users).where(eq(schema.users.id, user.id));
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/?account-verwijderd=1");
}

/* ───────── Addresses ───────── */

const POSTAL: Record<string, RegExp> = { NL: /^[1-9][0-9]{3}\s?[A-Za-z]{2}$/, BE: /^[1-9][0-9]{3}$/, DE: /^[0-9]{5}$/, LU: /^[0-9]{4}$/, FR: /^[0-9]{5}$/ };
const addressSchema = z.object({
  label: z.string().trim().max(80).optional(),
  firstName: name("Vul je voornaam in."),
  lastName: name("Vul je achternaam in."),
  street: z.string().trim().min(2, "Vul je straat in.").max(200),
  houseNumber: z.string().trim().min(1, "Vul je huisnummer in.").max(20),
  postalCode: z.string().trim().min(3, "Vul je postcode in.").max(20),
  city: z.string().trim().min(2, "Vul je woonplaats in.").max(120),
  country: z.string().trim().length(2).toUpperCase(),
  phone: z.string().trim().max(40).optional(),
});

export async function saveAddress(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/account/adressen");
  const parsed = addressSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { values: keep(fd, ["label", "firstName", "lastName", "street", "houseNumber", "postalCode", "city", "country", "phone"]), ok: false, message: "Controleer de gemarkeerde velden.", errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  const re = POSTAL[d.country];
  if (re && !re.test(d.postalCode)) return { values: keep(fd, ["label", "firstName", "lastName", "street", "houseNumber", "postalCode", "city", "country", "phone"]), ok: false, message: "Controleer de gemarkeerde velden.", errors: { postalCode: "Vul een geldige postcode in." } };
  const id = Number(fd.get("id") || 0);
  const isDefault = fd.get("isDefault") === "on";
  const existingCount = (await db.select({ id: schema.addresses.id }).from(schema.addresses).where(eq(schema.addresses.userId, user.id))).length;
  if (!id && existingCount >= 20) return { values: keep(fd, ["label", "firstName", "lastName", "street", "houseNumber", "postalCode", "city", "country", "phone"]), ok: false, message: "Je kunt maximaal 20 adressen opslaan." };
  const values = { ...d, label: d.label || null, phone: d.phone || null, postalCode: d.postalCode.toUpperCase(), isDefault: isDefault || existingCount === 0 };
  if (values.isDefault) await db.update(schema.addresses).set({ isDefault: false }).where(eq(schema.addresses.userId, user.id));
  if (id) {
    const r = await db.update(schema.addresses).set(values).where(and(eq(schema.addresses.id, id), eq(schema.addresses.userId, user.id))).returning({ id: schema.addresses.id });
    if (!r.length) return { values: keep(fd, ["label", "firstName", "lastName", "street", "houseNumber", "postalCode", "city", "country", "phone"]), ok: false, message: "Adres niet gevonden." };
  } else await db.insert(schema.addresses).values({ ...values, userId: user.id });
  revalidatePath("/account/adressen");
  redirect("/account/adressen?opgeslagen=1");
}

export async function deleteAddress(fd: FormData) {
  const user = await requireUser("/account/adressen");
  const id = Number(fd.get("id"));
  if (Number.isInteger(id) && id > 0) await db.delete(schema.addresses).where(and(eq(schema.addresses.id, id), eq(schema.addresses.userId, user.id)));
  revalidatePath("/account/adressen");
}

export async function setDefaultAddress(fd: FormData) {
  const user = await requireUser("/account/adressen");
  const id = Number(fd.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;
  const [own] = await db.select({ id: schema.addresses.id }).from(schema.addresses).where(and(eq(schema.addresses.id, id), eq(schema.addresses.userId, user.id)));
  if (!own) return;
  await db.update(schema.addresses).set({ isDefault: false }).where(eq(schema.addresses.userId, user.id));
  await db.update(schema.addresses).set({ isDefault: true }).where(eq(schema.addresses.id, id));
  revalidatePath("/account/adressen");
}
