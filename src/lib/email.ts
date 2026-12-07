import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { db, schema } from "@/db";
import { formatPrice } from "./money";
import { getBaseSettings } from "./settings";
import { appUrl } from "./url";

let transporter: Transporter | null = null;

export function isEmailConfigured(): boolean {
  return !!(process.env.SMTP_HOST && process.env.SMTP_FROM);
}

function getTransporter(): Transporter | null {
  if (!isEmailConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
    });
  }
  return transporter;
}

type SendResult = { status: "sent" | "skipped" | "failed"; error?: string };

/** Sends an email and logs every attempt. When SMTP is not configured the email is NOT sent and is logged as "skipped". */
export async function sendEmail(opts: { to: string; subject: string; html: string; text: string; template: string }): Promise<SendResult> {
  const t = getTransporter();
  let result: SendResult;
  if (!t) {
    result = { status: "skipped", error: "SMTP niet geconfigureerd" };
  } else {
    try {
      await t.sendMail({ from: process.env.SMTP_FROM, to: opts.to, subject: opts.subject, html: opts.html, text: opts.text });
      result = { status: "sent" };
    } catch (e) {
      result = { status: "failed", error: (e as Error).message.slice(0, 500) };
    }
  }
  try {
    await db.insert(schema.emailLog).values({
      to: opts.to,
      subject: opts.subject,
      template: opts.template,
      status: result.status,
      error: result.error ?? null,
    });
  } catch {}
  if (result.status !== "sent") console.warn(`[email] ${opts.template} → ${result.status}${result.error ? `: ${result.error}` : ""}`);
  return result;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function layout(title: string, bodyHtml: string) {
  const s = await getBaseSettings();
  const logo = `${appUrl()}/brand/okan-foods-logo.svg`;
  return `<!doctype html><html lang="nl"><body style="margin:0;background:#F4EFE6;font-family:Helvetica,Arial,sans-serif;color:#1D1B1A">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FBF9F5;border-radius:4px">
<tr><td style="padding:32px 40px 8px"><img src="${logo}" alt="Okan Foods" width="160" style="display:block;height:auto"></td></tr>
<tr><td style="padding:8px 40px 0"><div style="height:2px;background:#BD1E2C;width:48px"></div></td></tr>
<tr><td style="padding:24px 40px 8px"><h1 style="margin:0;font-family:Georgia,serif;font-weight:500;font-size:26px">${esc(title)}</h1></td></tr>
<tr><td style="padding:8px 40px 32px;font-size:15px;line-height:1.6">${bodyHtml}</td></tr>
<tr><td style="padding:24px 40px;border-top:1px solid #E6E0D6;font-size:12px;color:#6F6962">
${esc(s.business.name)} · ${esc(s.business.city)} · <a style="color:#BD1E2C" href="mailto:${esc(s.business.email)}">${esc(s.business.email)}</a> · ${esc(s.business.phone)}
</td></tr></table></td></tr></table></body></html>`;
}

type OrderForEmail = {
  number: string;
  accessToken: string;
  email: string;
  total: number;
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  vatTotal: number;
  shippingMethodName: string | null;
  shippingAddress: { firstName: string; lastName: string; street: string; houseNumber: string; postalCode: string; city: string; country: string };
  items: { name: string; quantity: number; lineTotal: number }[];
  trackingCode?: string | null;
  trackingUrl?: string | null;
};

function orderTable(o: OrderForEmail) {
  const rows = o.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #E6E0D6">${i.quantity} × ${esc(i.name)}</td><td align="right" style="padding:8px 0;border-bottom:1px solid #E6E0D6">${formatPrice(i.lineTotal)}</td></tr>`,
    )
    .join("");
  const line = (l: string, v: string, bold = false) =>
    `<tr><td style="padding:4px 0;${bold ? "font-weight:bold" : ""}">${l}</td><td align="right" style="padding:4px 0;${bold ? "font-weight:bold" : ""}">${v}</td></tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">${rows}
${line("Subtotaal", formatPrice(o.subtotal))}
${o.discountTotal ? line("Korting", "− " + formatPrice(o.discountTotal)) : ""}
${line(`Verzending${o.shippingMethodName ? ` (${esc(o.shippingMethodName)})` : ""}`, o.shippingTotal ? formatPrice(o.shippingTotal) : "Gratis")}
${line("Totaal", formatPrice(o.total), true)}
${line("Waarvan btw", formatPrice(o.vatTotal))}</table>`;
}

export async function sendOrderConfirmation(o: OrderForEmail) {
  const a = o.shippingAddress;
  const url = `${appUrl()}/bestelling/${o.accessToken}`;
  const html = await layout(
    `Bedankt voor je bestelling!`,
    `<p>We hebben je betaling ontvangen. Je bestelnummer is <strong>${esc(o.number)}</strong>.</p>
${orderTable(o)}
<p style="margin-top:24px"><strong>Bezorgadres</strong><br>${esc(a.firstName)} ${esc(a.lastName)}<br>${esc(a.street)} ${esc(a.houseNumber)}<br>${esc(a.postalCode)} ${esc(a.city)}<br>${esc(a.country)}</p>
<p><a href="${url}" style="display:inline-block;background:#BD1E2C;color:#fff;padding:12px 22px;text-decoration:none;border-radius:2px;font-weight:bold;letter-spacing:.06em;font-size:13px">BEKIJK JE BESTELLING</a></p>`,
  );
  const text = `Bedankt voor je bestelling ${o.number}.\nTotaal: ${formatPrice(o.total)}\n${o.items.map((i) => `${i.quantity} x ${i.name}`).join("\n")}\nBekijk je bestelling: ${url}`;
  return sendEmail({ to: o.email, subject: `Bevestiging van je bestelling ${o.number}`, html, text, template: "order_confirmation" });
}

const STATUS_COPY: Record<string, { subject: string; body: string }> = {
  processing: { subject: "We zijn met je bestelling bezig", body: "Je bestelling wordt klaargemaakt." },
  shipped: { subject: "Je bestelling is onderweg", body: "Goed nieuws: je bestelling is verzonden." },
  delivered: { subject: "Je bestelling is bezorgd", body: "Je bestelling is gemarkeerd als bezorgd. Eet smakelijk!" },
  cancelled: { subject: "Je bestelling is geannuleerd", body: "Je bestelling is geannuleerd. Heb je vragen? Neem gerust contact met ons op." },
  refunded: { subject: "Je bestelling is terugbetaald", body: "Het bedrag van je bestelling is teruggestort via de oorspronkelijke betaalmethode." },
};

export async function sendOrderStatusEmail(o: OrderForEmail, status: string) {
  const copy = STATUS_COPY[status];
  if (!copy) return null;
  const url = `${appUrl()}/bestelling/${o.accessToken}`;
  const tracking =
    status === "shipped" && o.trackingCode
      ? `<p>Track & trace: ${o.trackingUrl ? `<a style="color:#BD1E2C" href="${esc(o.trackingUrl)}">${esc(o.trackingCode)}</a>` : esc(o.trackingCode)}</p>`
      : "";
  const html = await layout(copy.subject, `<p>${copy.body}</p><p>Bestelnummer: <strong>${esc(o.number)}</strong></p>${tracking}<p><a style="color:#BD1E2C" href="${url}">Bekijk je bestelling</a></p>`);
  return sendEmail({ to: o.email, subject: `${copy.subject} (${o.number})`, html, text: `${copy.body}\n${o.number}\n${url}`, template: `order_${status}` });
}

export async function sendPasswordReset(to: string, token: string) {
  const url = `${appUrl()}/account/wachtwoord-herstellen/${token}`;
  const html = await layout(
    "Wachtwoord opnieuw instellen",
    `<p>Je hebt gevraagd om je wachtwoord opnieuw in te stellen. Deze link is 1 uur geldig.</p><p><a href="${url}" style="display:inline-block;background:#BD1E2C;color:#fff;padding:12px 22px;text-decoration:none;border-radius:2px;font-weight:bold">NIEUW WACHTWOORD INSTELLEN</a></p><p style="font-size:13px;color:#6F6962">Heb je dit niet aangevraagd? Dan kun je deze e-mail negeren.</p>`,
  );
  return sendEmail({ to, subject: "Wachtwoord opnieuw instellen", html, text: `Stel je wachtwoord opnieuw in: ${url}`, template: "password_reset" });
}

export async function sendAdminNotification(subject: string, bodyHtml: string) {
  const s = await getBaseSettings();
  const to = s.commerce.orderNotificationEmail || process.env.ADMIN_NOTIFICATION_EMAIL;
  if (!to) return null;
  return sendEmail({ to, subject, html: await layout(subject, bodyHtml), text: bodyHtml.replace(/<[^>]+>/g, " "), template: "admin_notification" });
}

export async function sendAbandonedCartReminder(to: string, token: string) {
  const url = `${appUrl()}/winkelwagen?herstel=${token}`;
  const html = await layout("Je winkelwagen wacht op je", `<p>Je hebt nog producten in je winkelwagen staan.</p><p><a href="${url}" style="display:inline-block;background:#BD1E2C;color:#fff;padding:12px 22px;text-decoration:none;border-radius:2px;font-weight:bold">NAAR MIJN WINKELWAGEN</a></p>`);
  return sendEmail({ to, subject: "Je winkelwagen wacht op je", html, text: `Je winkelwagen: ${url}`, template: "abandoned_cart" });
}

export async function sendContactNotification(m: { name: string; email: string; phone?: string | null; subject?: string | null; message: string }) {
  const s = await getBaseSettings();
  const to = process.env.CONTACT_FORM_TO || s.business.email;
  const html = await layout(`Nieuw contactbericht: ${m.subject || "(geen onderwerp)"}`, `<p><strong>${esc(m.name)}</strong> &lt;${esc(m.email)}&gt; ${m.phone ? esc(m.phone) : ""}</p><p style="white-space:pre-wrap">${esc(m.message)}</p>`);
  return sendEmail({ to, subject: `Contactformulier: ${m.subject || m.name}`, html, text: m.message, template: "contact" });
}

export async function sendBusinessEnquiryNotification(m: {
  companyName: string;
  contactName: string;
  email: string;
  phone?: string | null;
  businessType: string;
  country: string;
  city?: string | null;
  message: string;
}) {
  const s = await getBaseSettings();
  const to = process.env.CONTACT_FORM_TO || s.business.email;
  const row = (l: string, v?: string | null) => (v ? `<tr><td style="padding:4px 16px 4px 0;color:#6F6962">${l}</td><td style="padding:4px 0">${esc(v)}</td></tr>` : "");
  const html = await layout(
    `Nieuwe zakelijke aanvraag: ${m.companyName}`,
    `<table role="presentation" cellpadding="0" cellspacing="0" style="font-size:14px">${row("Bedrijf", m.companyName)}${row("Contactpersoon", m.contactName)}${row("E-mail", m.email)}${row("Telefoon", m.phone)}${row("Type bedrijf", m.businessType)}${row("Land", m.country)}${row("Plaats", m.city)}</table><p style="white-space:pre-wrap">${esc(m.message)}</p>`,
  );
  const text = `Zakelijke aanvraag\nBedrijf: ${m.companyName}\nContactpersoon: ${m.contactName}\nE-mail: ${m.email}\nTelefoon: ${m.phone ?? ""}\nType: ${m.businessType}\nLand: ${m.country}\nPlaats: ${m.city ?? ""}\n\n${m.message}`;
  return sendEmail({ to, subject: `Zakelijke aanvraag: ${m.companyName}`, html, text, template: "business_enquiry" });
}
