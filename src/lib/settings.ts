import "server-only";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { cached, invalidateDataCache } from "./data-cache";
import { getLocale } from "@/i18n/server";
import { DEFAULT_I18N } from "./settings-i18n";

/**
 * Typed site settings with safe defaults. Defaults contain ONLY information that was
 * published on www.okanmanti.nl; anything unverified is left empty for the administrator.
 */
export type SiteSettings = {
  business: {
    name: string;
    tagline: string;
    legalName: string;
    email: string;
    phone: string;
    addressLine: string;
    city: string;
    country: string;
    kvk: string;
    vatNumber: string;
    openingHours: { label: string; hours: string }[];
    foundedYear: string;
  };
  social: { facebook: string; instagram: string; tiktok: string; youtube: string; whatsapp: string };
  announcement: { enabled: boolean; messages: string[]; link: string };
  hero: {
    eyebrow: string;
    title: string;
    text: string;
    primaryCta: string;
    primaryHref: string;
    secondaryCta: string;
    secondaryHref: string;
    image: string;
    imageAlt: string;
    packshot: string;
  };
  home: {
    showCategories: boolean;
    showBestsellers: boolean;
    showStory: boolean;
    showFeatured: boolean;
    showWhy: boolean;
    showPromo: boolean;
    showNewsletter: boolean;
    storyEyebrow: string;
    storyTitle: string;
    storyText: string;
    storyImage: string;
    whyTitle: string;
    whyItems: { title: string; text: string }[];
  };
  promo: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    text: string;
    cta: string;
    href: string;
    image: string;
  };
  newsletter: { title: string; text: string; consentText: string };
  footer: { description: string; slogan: string };
  commerce: {
    currency: string;
    pricesIncludeVat: boolean;
    defaultVatRate: number;
    allowedCountries: string[];
    lowStockAlertEmail: string;
    orderNotificationEmail: string;
    abandonedCartReminders: boolean;
  };
  seo: { defaultTitle: string; titleTemplate: string; defaultDescription: string; ogImage: string };
  locale: { default: string; available: string[] };
  analytics: {
    gaMeasurementId: string;
    gtmContainerId: string;
    googleAdsId: string;
    googleAdsConversionLabel: string;
    searchConsoleVerification: string;
    bingVerification: string;
  };
};

export const DEFAULT_SETTINGS: SiteSettings = {
  business: {
    name: "Okan Foods",
    tagline: "Türkiye'nin lezzetleri, sofranıza.",
    legalName: "",
    email: "info@okanmanti.nl",
    phone: "+31 6 41717461",
    addressLine: "Okan Pasta",
    city: "Amsterdam",
    country: "Nederland",
    kvk: "",
    vatNumber: "",
    openingHours: [
      { label: "Maandag – vrijdag", hours: "08:30 – 18:00" },
      { label: "Zaterdag", hours: "10:00 – 16:00" },
    ],
    foundedYear: "2019",
  },
  social: {
    // WhatsApp: the published mobile number; change or empty it in Admin → Instellingen → Social media.
    whatsapp: "+31 6 41717461",
    facebook: "https://www.facebook.com/Okan-Mantı-108596708456324",
    instagram: "https://www.instagram.com/okanmanti/",
    tiktok: "",
    youtube: "",
  },
  announcement: {
    enabled: true,
    messages: [
      "Ontdek onze Turkse specialiteiten",
      "Türkiye'nin lezzetleri, sofranıza",
      "Bekijk onze nieuwste producten",
    ],
    link: "/producten",
  },
  hero: {
    eyebrow: "Sinds 2019 · Turkse specialiteiten",
    title: "Authentieke Turkse specialiteiten, met liefde gemaakt.",
    text: "Van Kayseri mantısı tot patatesli hingel: Turkse mantı volgens de recepten van onze moeders. Diepgevroren en binnen ongeveer 10 minuten op tafel.",
    primaryCta: "Ontdek onze producten",
    primaryHref: "/producten",
    secondaryCta: "Bekijk bestsellers",
    secondaryHref: "/producten?sort=popular",
    image: "/images/site/turkse-tafel-manti-simit-baklava.jpg",
    imageAlt: "Turkse tafel met mantı op een koperen schaal, simit, poğaça, lahmacun, baklava en Turkse thee",
    packshot: "/images/products/kayseri-mantisi-verpakking.png",
  },
  home: {
    showCategories: true,
    showBestsellers: true,
    showStory: true,
    showFeatured: true,
    showWhy: true,
    showPromo: true,
    showNewsletter: true,
    storyEyebrow: "Sinds 2019",
    storyTitle: "In elk stukje de perfecte smaak.",
    storyText:
      "Okan Foods, voorheen Okan Mantı, maakt sinds 2019 Turkse specialiteiten. Ons hart ligt bij mantı, een van de meest geliefde gerechten uit de traditionele Turkse keuken: langs de Zijderoute, van China tot Anatolië, worden meer dan honderd soorten gemaakt. Wij lieten ons inspireren door onze moeders: om mantı te maken zoals we die van thuis kennen, hebben we alle investeringen gedaan die ons vak vraagt, met de hoogste aandacht voor gezondheid en hygiëne.",
    storyImage: "/images/site/okan-manti-geserveerd.jpg",
    whyTitle: "Waarom Okan Foods?",
    whyItems: [
      {
        title: "Praktisch",
        text: "Diepvries-mantı volgens de recepten van onze moeders: recht uit de vriezer in kokend water en binnen ongeveer 10 minuten op tafel.",
      },
      {
        title: "Vertrouwde smaak",
        text: "De smaken waarmee we zijn opgegroeid, aan iedere tafel. Okan Foods nodigt je elke dag uit aan de tafel van je moeder.",
      },
      {
        title: "Helal",
        text: "Sinds onze oprichting houden we vast aan ons helal-principe. Je verdient het beste, en wij doen ons uiterste om dat te leveren.",
      },
      {
        title: "Vakmanschap sinds 2019",
        text: "Sinds 2019 maken wij Turkse specialiteiten met de hoogste aandacht voor kwaliteit, gezondheid en hygiëne.",
      },
    ],
  },
  promo: {
    enabled: true,
    eyebrow: "Uit de keuken van Kayseri",
    title: "Kleine mantı, groot vakmanschap.",
    text: "Gevuld met gekruid rundergehakt en ui, klaar om te koken. Serveer met yoghurt en paprikasaus.",
    cta: "Bestel Kayseri mantısı",
    href: "/product/kayseri-mantisi",
    image: "/images/site/manti-ambachtelijk-gevouwen.jpg",
  },
  newsletter: {
    title: "Blijf op de hoogte van acties en kortingen",
    text: "Ontvang als eerste nieuws over nieuwe producten, acties en kortingen van Okan Foods.",
    consentText:
      "Ik ga akkoord met het ontvangen van de Okan Foods nieuwsbrief per e-mail. Afmelden kan altijd via de link in elke e-mail.",
  },
  footer: {
    description:
      "Okan Foods brengt sinds 2019 authentieke Turkse specialiteiten naar jouw tafel, volgens de recepten van onze moeders.",
    slogan: "Türkiye'nin lezzetleri, sofranıza",
  },
  commerce: {
    currency: "EUR",
    pricesIncludeVat: true,
    defaultVatRate: 9,
    allowedCountries: ["NL"],
    lowStockAlertEmail: "",
    orderNotificationEmail: "",
    abandonedCartReminders: false,
  },
  seo: {
    defaultTitle: "Okan Foods — Turkse specialiteiten online bestellen | Sinds 2019",
    titleTemplate: "%s | Okan Foods",
    defaultDescription:
      "Bestel authentieke Turkse specialiteiten online bij Okan Foods, zoals Kayseri mantısı en patatesli hingel. Sinds 2019.",
    ogImage: "/images/products/kayseri-mantisi-1.jpg",
  },
  locale: { default: "nl", available: ["nl"] },
  // All empty: no tracking or verification tags load until the owner fills in the IDs in Admin → Instellingen.
  analytics: { gaMeasurementId: "", gtmContainerId: "", googleAdsId: "", googleAdsConversionLabel: "", searchConsoleVerification: "", bingVerification: "" },
};

export type SettingsKey = keyof SiteSettings;

function merge<T>(base: T, override: unknown): T {
  if (override == null || typeof override !== "object" || Array.isArray(override)) return (override ?? base) as T;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(override as Record<string, unknown>)) {
    const b = (base as Record<string, unknown>)[k];
    out[k] = b && typeof b === "object" && !Array.isArray(b) ? merge(b, v) : v;
  }
  return out as T;
}

/** Dutch base settings (admin forms, saving, emails). */
export const getBaseSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const rows = await cached("settings:all", () => db.select().from(schema.settings));
    let s = DEFAULT_SETTINGS;
    for (const r of rows) {
      if (r.key in DEFAULT_SETTINGS) {
        s = { ...s, [r.key]: merge(DEFAULT_SETTINGS[r.key as SettingsKey], r.value) };
      }
    }
    return s;
  } catch (e) {
    console.error("[settings] falling back to defaults:", (e as Error).message);
    return DEFAULT_SETTINGS;
  }
});

/**
 * Settings for the storefront in the visitor's language: Dutch base, overlaid with the default
 * English/Turkish texts and the admin's per-language edits ("i18n" row).
 */
export const getSettings = cache(async (): Promise<SiteSettings> => getSettingsFor(await getLocale()));

/** Settings in a specific language (used by the admin translation editor). */
export async function getSettingsFor(locale: "nl" | "en" | "tr"): Promise<SiteSettings> {
  const base = await getBaseSettings();
  if (locale === "nl") return base;
  let stored: Record<string, unknown> = {};
  try {
    stored = ((await getRawSetting("i18n")) as Record<string, unknown> | undefined) ?? {};
  } catch {}
  return merge(merge(base, DEFAULT_I18N[locale]), stored[locale]);
}

/** Stores the translated text of one settings section ("i18n" row: { en: { hero: {...} }, tr: {...} }). */
export async function saveSettingTranslation(locale: "en" | "tr", key: SettingsKey, value: Record<string, unknown>) {
  const all = ((await getRawSetting("i18n")) as Record<string, Record<string, unknown>> | undefined) ?? {};
  const next = { ...all, [locale]: { ...(all[locale] ?? {}), [key]: value } };
  await db
    .insert(schema.settings)
    .values({ key: "i18n", value: next })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value: next, updatedAt: new Date() } });
  invalidateDataCache();
}

export async function saveSetting<K extends SettingsKey>(key: K, value: SiteSettings[K]) {
  await db
    .insert(schema.settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: new Date() } });
  invalidateDataCache();
}

export async function getRawSetting(key: string) {
  const rows = await cached("settings:all", () => db.select().from(schema.settings));
  return rows.find((r) => r.key === key)?.value;
}
