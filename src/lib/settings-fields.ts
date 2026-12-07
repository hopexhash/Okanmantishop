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
    description: "Google Analytics wordt pas geladen nadat de bezoeker toestemming geeft voor analytische cookies.",
    fields: [{ key: "gaMeasurementId", label: "GA4 Measurement ID", type: "text", hint: "Bijv. G-XXXXXXX" }],
  },
  {
    key: "locale",
    title: "Taal & valuta",
    description: "De webshop is volledig Nederlandstalig en rekent in euro. Extra talen vereisen vertaalde content.",
    fields: [{ key: "default", label: "Standaardtaal", type: "text" }],
  },
];
