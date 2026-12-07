import type { SiteSettings } from "./settings";

export type FieldType = "text" | "textarea" | "bool" | "list" | "number" | "image" | "pairs" | "countries" | "url";
export type FieldSpec = { key: string; label: string; type: FieldType; hint?: string; pairLabels?: [string, string]; max?: number };
export type SectionSpec = { key: keyof SiteSettings; title: string; description?: string; fields: FieldSpec[] };

export const CONTENT_SECTIONS: SectionSpec[] = [
  {
    key: "announcement",
    title: "Aankondigingsbalk",
    description: "De smalle balk bovenaan elke pagina. Meerdere berichten wisselen elkaar af.",
    fields: [
      { key: "enabled", label: "Tonen", type: "bool" },
      { key: "messages", label: "Berichten (één per regel)", type: "list", max: 6 },
      { key: "link", label: "Link (optioneel)", type: "url", hint: "Bijv. /producten" },
    ],
  },
  {
    key: "hero",
    title: "Hero (bovenaan homepage)",
    fields: [
      { key: "eyebrow", label: "Bovenregel", type: "text" },
      { key: "title", label: "Titel", type: "text" },
      { key: "text", label: "Tekst", type: "textarea" },
      { key: "primaryCta", label: "Knop 1 – tekst", type: "text" },
      { key: "primaryHref", label: "Knop 1 – link", type: "url" },
      { key: "secondaryCta", label: "Knop 2 – tekst", type: "text" },
      { key: "secondaryHref", label: "Knop 2 – link", type: "url" },
      { key: "image", label: "Sfeerfoto", type: "image" },
      { key: "imageAlt", label: "Alt-tekst sfeerfoto", type: "text" },
      { key: "packshot", label: "Verpakkingsfoto", type: "image", hint: "Transparante PNG werkt het mooist." },
    ],
  },
  {
    key: "home",
    title: "Homepage-secties",
    fields: [
      { key: "showCategories", label: "Categorieën tonen", type: "bool" },
      { key: "showBestsellers", label: "Bestsellers tonen", type: "bool" },
      { key: "showStory", label: "Verhaal tonen", type: "bool" },
      { key: "showFeatured", label: "Uitgelicht product tonen", type: "bool" },
      { key: "showWhy", label: "Waarom Okan Foods tonen", type: "bool" },
      { key: "showPromo", label: "Promotiebanner tonen", type: "bool" },
      { key: "showNewsletter", label: "Nieuwsbrief tonen", type: "bool" },
      { key: "storyEyebrow", label: "Verhaal – bovenregel", type: "text" },
      { key: "storyTitle", label: "Verhaal – titel", type: "text" },
      { key: "storyText", label: "Verhaal – tekst", type: "textarea" },
      { key: "storyImage", label: "Verhaal – foto", type: "image" },
      { key: "whyTitle", label: "Waarom – titel", type: "text" },
      { key: "whyItems", label: "Waarom – punten", type: "pairs", pairLabels: ["Titel", "Tekst"], hint: "Eén per regel: Titel | Tekst", max: 6 },
    ],
  },
  {
    key: "promo",
    title: "Promotiebanner",
    fields: [
      { key: "enabled", label: "Tonen", type: "bool" },
      { key: "eyebrow", label: "Bovenregel", type: "text" },
      { key: "title", label: "Titel", type: "text" },
      { key: "text", label: "Tekst", type: "textarea" },
      { key: "cta", label: "Knoptekst", type: "text" },
      { key: "href", label: "Link", type: "url" },
      { key: "image", label: "Foto", type: "image" },
    ],
  },
  {
    key: "newsletter",
    title: "Nieuwsbrief",
    fields: [
      { key: "title", label: "Titel", type: "text" },
      { key: "text", label: "Tekst", type: "textarea" },
      { key: "consentText", label: "Toestemmingstekst", type: "textarea", hint: "Wordt bij elke aanmelding opgeslagen als bewijs van toestemming." },
    ],
  },
  {
    key: "footer",
    title: "Footer",
    fields: [
      { key: "description", label: "Omschrijving", type: "textarea" },
      { key: "slogan", label: "Slogan", type: "text" },
    ],
  },
];

export const SETTINGS_SECTIONS: SectionSpec[] = [
  {
    key: "business",
    title: "Bedrijfsgegevens",
    description: "Wordt getoond in de footer, op de contactpagina, in e-mails en in gestructureerde data. Vul alleen officiële gegevens in.",
    fields: [
      { key: "name", label: "Winkelnaam", type: "text" },
      { key: "legalName", label: "Juridische naam (KvK)", type: "text" },
      { key: "tagline", label: "Tagline", type: "text" },
      { key: "email", label: "E-mailadres", type: "text" },
      { key: "phone", label: "Telefoon", type: "text" },
      { key: "addressLine", label: "Adres", type: "text" },
      { key: "city", label: "Plaats", type: "text" },
      { key: "country", label: "Land", type: "text" },
      { key: "kvk", label: "KvK-nummer", type: "text" },
      { key: "vatNumber", label: "Btw-nummer", type: "text" },
      { key: "foundedYear", label: "Opgericht in", type: "text" },
      { key: "openingHours", label: "Openingstijden", type: "pairs", pairLabels: ["Dagen", "Tijden"], hint: "Eén per regel: Maandag – vrijdag | 08:30 – 18:00" },
    ],
  },
  {
    key: "commerce",
    title: "Winkel & btw",
    fields: [
      { key: "defaultVatRate", label: "Standaard btw-tarief (%)", type: "number" },
      { key: "allowedCountries", label: "Bezorglanden", type: "countries", hint: "ISO-codes, bijv. NL, BE. Moet overeenkomen met je verzendzones." },
      { key: "orderNotificationEmail", label: "E-mail voor nieuwe bestellingen", type: "text", hint: "Leeg = ADMIN_NOTIFICATION_EMAIL." },
      { key: "lowStockAlertEmail", label: "E-mail voor lage voorraad", type: "text" },
      { key: "abandonedCartReminders", label: "Herinnering verlaten winkelwagen versturen", type: "bool", hint: "Alleen aan klanten die toestemming gaven." },
    ],
  },
  {
    key: "social",
    title: "Social media",
    fields: [
      { key: "instagram", label: "Instagram", type: "url" },
      { key: "facebook", label: "Facebook", type: "url" },
      { key: "tiktok", label: "TikTok", type: "url" },
      { key: "youtube", label: "YouTube", type: "url" },
      { key: "whatsapp", label: "WhatsApp-nummer", type: "text", hint: "Internationaal formaat, bijv. +31 6 12345678. Leeg = knop verbergen." },
    ],
  },
  {
    key: "seo",
    title: "SEO",
    fields: [
      { key: "defaultTitle", label: "Titel homepage", type: "text", max: 200 },
      { key: "titleTemplate", label: "Titelsjabloon", type: "text", hint: "%s wordt vervangen door de paginatitel." },
      { key: "defaultDescription", label: "Standaard meta-omschrijving", type: "textarea", max: 320 },
      { key: "ogImage", label: "Standaard deelafbeelding (Open Graph)", type: "image" },
    ],
  },
  {
    key: "analytics",
    title: "Analytics",
    description:
      "Alles staat uit zolang een veld leeg is. Google-tags laden met Consent Mode v2: standaard is alles geweigerd; GA4 meet pas na toestemming voor analytische cookies, Google Ads pas na toestemming voor marketingcookies.",
    fields: [
      { key: "gaMeasurementId", label: "GA4 Measurement ID", type: "text", hint: "Bijv. G-XXXXXXXXXX (Google Analytics → Beheer → Gegevensstromen). Laat leeg als je GA4 via Tag Manager laadt." },
      { key: "gtmContainerId", label: "Google Tag Manager container-ID", type: "text", hint: "Bijv. GTM-XXXXXXX. Optioneel; tags in GTM krijgen dezelfde toestemmingsinstellingen. Zet GA4 niet dubbel (hier én in GTM)." },
      { key: "googleAdsId", label: "Google Ads tag-ID", type: "text", hint: "Bijv. AW-123456789 (Google Ads → Doelen → Conversies → Tag instellen)." },
      { key: "googleAdsConversionLabel", label: "Google Ads conversielabel (aankoop)", type: "text", hint: "Het deel na de schuine streep in send_to, bijv. AbCdEfGhIjK. Wordt alleen verstuurd bij een betaalde bestelling." },
      { key: "searchConsoleVerification", label: "Google Search Console verificatiecode", type: "text", hint: "Alleen de waarde van content=\"…\" uit de HTML-tag-methode." },
      { key: "bingVerification", label: "Bing Webmaster Tools verificatiecode", type: "text", hint: "Alleen de waarde van content=\"…\" uit de meta-tag msvalidate.01." },
    ],
  },
  {
    key: "locale",
    title: "Taal & valuta",
    description: "De webshop is volledig Nederlandstalig en rekent in euro. Extra talen vereisen vertaalde content.",
    fields: [{ key: "default", label: "Standaardtaal", type: "text" }],
  },
];

/** Format checks for specific settings fields (empty is always allowed). Returns a Dutch error message or null. */
const FIELD_FORMATS: Record<string, [RegExp, string]> = {
  "analytics.gaMeasurementId": [/^G-[A-Z0-9]{4,20}$/, "Gebruik het formaat G-XXXXXXXXXX."],
  "analytics.gtmContainerId": [/^GTM-[A-Z0-9]{4,12}$/, "Gebruik het formaat GTM-XXXXXXX."],
  "analytics.googleAdsId": [/^AW-\d{6,15}$/, "Gebruik het formaat AW-123456789."],
  "analytics.googleAdsConversionLabel": [/^[A-Za-z0-9_-]{4,64}$/, "Alleen letters, cijfers, - en _ (zonder AW-…/)."],
  "analytics.searchConsoleVerification": [/^[A-Za-z0-9_-]{10,100}$/, "Plak alleen de code uit content=\"…\"."],
  "analytics.bingVerification": [/^[A-Fa-f0-9]{16,64}$/, "Plak alleen de code uit content=\"…\" (hexadecimaal)."],
};

export function validateSettingField(section: string, key: string, value: string): string | null {
  const f = FIELD_FORMATS[`${section}.${key}`];
  if (!f || value === "") return null;
  return f[0].test(value) ? null : f[1];
}

/** Normalises pasted values (trim; IDs upper-case; a full meta tag is reduced to its content value). */
export function normalizeSettingField(section: string, key: string, value: string): string {
  if (section !== "analytics") return value;
  let v = value.trim();
  const m = v.match(/content\s*=\s*["']([^"']+)["']/i);
  if (m) v = m[1].trim();
  if (["gaMeasurementId", "gtmContainerId", "googleAdsId"].includes(key)) v = v.toUpperCase();
  return v;
}
