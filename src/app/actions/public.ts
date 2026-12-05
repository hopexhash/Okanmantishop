"use server";

import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getSettings } from "@/lib/settings";
import { randomToken } from "@/lib/password";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { sendContactNotification } from "@/lib/email";

export type FormState = { ok: boolean; message: string; errors?: Record<string, string>; values?: Record<string, string> } | null;

const emailSchema = z.string().trim().toLowerCase().max(320).email("Vul een geldig e-mailadres in.");

export async function subscribeNewsletter(_prev: FormState, formData: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!rateLimit(`nl:${ip}`, 8, 10 * 60_000).ok) return { ok: false, message: "Te veel pogingen. Probeer het later opnieuw." };
  if (formData.get("company")) return { ok: true, message: "Bedankt voor je aanmelding!" }; // honeypot

  const email = emailSchema.safeParse(formData.get("email"));
  if (!email.success) return { ok: false, message: email.error.issues[0].message, errors: { email: email.error.issues[0].message } };
  if (formData.get("consent") !== "on")
    return { ok: false, message: "Geef toestemming om de nieuwsbrief te ontvangen.", errors: { consent: "Toestemming is verplicht." } };

  const settings = await getSettings();
  const [existing] = await db
    .select()
    .from(schema.newsletterSubscribers)
    .where(sql`lower(${schema.newsletterSubscribers.email}) = ${email.data}`);
  if (existing?.status === "subscribed") return { ok: true, message: "Je bent al aangemeld voor onze nieuwsbrief. Bedankt!" };
  if (existing) {
    await db
      .update(schema.newsletterSubscribers)
      .set({ status: "subscribed", consentText: settings.newsletter.consentText, consentAt: new Date(), source: String(formData.get("source") ?? "website").slice(0, 60) })
      .where(eq(schema.newsletterSubscribers.id, existing.id));
    return { ok: true, message: "Welkom terug! Je bent weer aangemeld voor onze nieuwsbrief." };
  }
  await db.insert(schema.newsletterSubscribers).values({
    email: email.data,
    name: String(formData.get("name") ?? "").trim().slice(0, 120) || null,
    consentText: settings.newsletter.consentText,
    source: String(formData.get("source") ?? "website").slice(0, 60),
    unsubscribeToken: randomToken(24),
  });
  return { ok: true, message: "Bedankt voor je aanmelding! Je ontvangt voortaan als eerste onze acties en nieuws." };
}

const contactSchema = z.object({
  name: z.string().trim().min(2, "Vul je naam in.").max(160),
  email: emailSchema,
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  subject: z.string().trim().max(200).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Je bericht is te kort.").max(5000),
});

export async function submitContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!rateLimit(`contact:${ip}`, 5, 15 * 60_000).ok) return { ok: false, message: "Te veel berichten. Probeer het later opnieuw." };
  if (formData.get("company")) return { ok: true, message: "Bedankt! We nemen zo snel mogelijk contact met je op." };
  const parsed = contactSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { ok: false, message: "Controleer de gemarkeerde velden.", errors };
  }
  if (formData.get("privacy") !== "on") return { ok: false, message: "Ga akkoord met de verwerking van je gegevens.", errors: { privacy: "Verplicht" } };
  await db.insert(schema.contactMessages).values({ ...parsed.data, phone: parsed.data.phone || null, subject: parsed.data.subject || null });
  await sendContactNotification(parsed.data);
  return { ok: true, message: "Bedankt voor je bericht! We nemen zo snel mogelijk contact met je op." };
}

export async function unsubscribeNewsletter(token: string) {
  if (!/^[A-Za-z0-9_-]{10,64}$/.test(token)) return false;
  const r = await db
    .update(schema.newsletterSubscribers)
    .set({ status: "unsubscribed" })
    .where(eq(schema.newsletterSubscribers.unsubscribeToken, token))
    .returning({ id: schema.newsletterSubscribers.id });
  return r.length > 0;
}
