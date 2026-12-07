"use server";

import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getSettings } from "@/lib/settings";
import { randomToken } from "@/lib/password";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { sendBusinessEnquiryNotification, sendContactNotification } from "@/lib/email";
import { BUSINESS_COUNTRY_LABELS, BUSINESS_TYPE_LABELS, makeBusinessEnquirySchema } from "@/lib/business-enquiry";
import { getLocale, getT } from "@/i18n/server";
import type { TFn } from "@/i18n/config";

export type FormState = { ok: boolean; message: string; errors?: Record<string, string>; values?: Record<string, string> } | null;

const makeEmailSchema = (t: TFn) => z.string().trim().toLowerCase().max(320).email(t("contact.errEmail"));

export async function subscribeNewsletter(_prev: FormState, formData: FormData): Promise<FormState> {
  const t = await getT();
  const ip = await clientIp();
  if (!rateLimit(`nl:${ip}`, 8, 10 * 60_000).ok) return { ok: false, message: t("newsletter.tooManyAttempts") };
  if (formData.get("company")) return { ok: true, message: t("newsletter.thanksShort") }; // honeypot

  const email = makeEmailSchema(t).safeParse(formData.get("email"));
  if (!email.success) return { ok: false, message: email.error.issues[0].message, errors: { email: email.error.issues[0].message } };
  if (formData.get("consent") !== "on")
    return { ok: false, message: t("newsletter.consentNeeded"), errors: { consent: t("newsletter.consentRequired") } };

  const settings = await getSettings();
  const [existing] = await db
    .select()
    .from(schema.newsletterSubscribers)
    .where(sql`lower(${schema.newsletterSubscribers.email}) = ${email.data}`);
  if (existing?.status === "subscribed") return { ok: true, message: t("newsletter.alreadySubscribed") };
  if (existing) {
    await db
      .update(schema.newsletterSubscribers)
      .set({ status: "subscribed", consentText: settings.newsletter.consentText, consentAt: new Date(), source: String(formData.get("source") ?? "website").slice(0, 60) })
      .where(eq(schema.newsletterSubscribers.id, existing.id));
    return { ok: true, message: t("newsletter.welcomeBack") };
  }
  await db.insert(schema.newsletterSubscribers).values({
    email: email.data,
    name: String(formData.get("name") ?? "").trim().slice(0, 120) || null,
    consentText: settings.newsletter.consentText,
    source: String(formData.get("source") ?? "website").slice(0, 60),
    unsubscribeToken: randomToken(24),
  });
  return { ok: true, message: t("newsletter.thanks") };
}

const makeContactSchema = (t: TFn) =>
  z.object({
    name: z.string().trim().min(2, t("contact.errName")).max(160),
    email: makeEmailSchema(t),
    phone: z.string().trim().max(40).optional().or(z.literal("")),
    subject: z.string().trim().max(200).optional().or(z.literal("")),
    message: z.string().trim().min(10, t("contact.errMessage")).max(5000),
  });

export async function submitContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const t = await getT();
  const ip = await clientIp();
  if (!rateLimit(`contact:${ip}`, 5, 15 * 60_000).ok) return { ok: false, message: t("contact.tooManyMessages") };
  if (formData.get("company")) return { ok: true, message: t("contact.thanksShort") };
  const parsed = makeContactSchema(t).safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { ok: false, message: t("contact.checkFields"), errors };
  }
  if (formData.get("privacy") !== "on") return { ok: false, message: t("contact.privacyNeeded"), errors: { privacy: t("contact.required") } };
  await db.insert(schema.contactMessages).values({ ...parsed.data, phone: parsed.data.phone || null, subject: parsed.data.subject || null });
  await sendContactNotification(parsed.data);
  return { ok: true, message: t("contact.thanks") };
}

/** Business / wholesale enquiry from /zakelijk. Stored in contact_messages with kind "business". */
export async function submitBusinessEnquiry(_prev: FormState, formData: FormData): Promise<FormState> {
  const t = await getT();
  const ip = await clientIp();
  if (!rateLimit(`business:${ip}`, 5, 15 * 60_000).ok) return { ok: false, message: t("business.tooMany") };
  if (formData.get("website")) return { ok: true, message: t("business.thanks") }; // honeypot
  const raw = Object.fromEntries([...formData.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;
  const values = Object.fromEntries(Object.entries(raw).filter(([k]) => k !== "privacy" && k !== "website").map(([k, v]) => [k, v.slice(0, 5000)]));
  const parsed = makeBusinessEnquirySchema(t).safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { ok: false, message: t("business.checkFields"), errors, values };
  }
  const d = parsed.data;
  try {
    await db.insert(schema.contactMessages).values({
      kind: "business",
      name: d.contactName,
      email: d.email,
      phone: d.phone || null,
      subject: `Zakelijke aanvraag: ${d.companyName}`.slice(0, 200),
      message: d.message,
      details: { companyName: d.companyName, businessType: d.businessType, country: d.country, city: d.city || "", locale: await getLocale() },
    });
  } catch (e) {
    console.error("[business enquiry] insert failed", (e as Error).message);
    return { ok: false, message: t("business.errServer"), values };
  }
  await sendBusinessEnquiryNotification({
    companyName: d.companyName,
    contactName: d.contactName,
    email: d.email,
    phone: d.phone || null,
    businessType: BUSINESS_TYPE_LABELS[d.businessType],
    country: BUSINESS_COUNTRY_LABELS[d.country],
    city: d.city || null,
    message: d.message,
  }).catch((e) => console.error("[business enquiry] email failed", (e as Error).message));
  return { ok: true, message: t("business.thanks") };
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
