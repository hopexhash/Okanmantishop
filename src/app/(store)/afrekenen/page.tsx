import type { Metadata } from "next";
import { noindexRobots } from "@/lib/seo-meta";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { isMollieConfigured } from "@/lib/mollie";
import { CheckoutForm } from "@/components/store/checkout-form";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("checkout.title"), robots: await noindexRobots() };
}

const COUNTRY_CODES = ["NL", "BE", "DE", "LU", "FR", "AT"];

export default async function CheckoutPage() {
  const [user, settings, t] = await Promise.all([getCurrentUser(), getSettings(), getT()]);
  const countryName = (c: string) => (COUNTRY_CODES.includes(c) ? t(`checkout.country${c}`) : c);
  let prefill: Record<string, string> = {};
  let addresses: { id: number; label: string; data: Record<string, string> }[] = [];
  if (user) {
    const [u] = await db.select().from(schema.users).where(eq(schema.users.id, user.id));
    const rows = await db.select().from(schema.addresses).where(eq(schema.addresses.userId, user.id)).orderBy(desc(schema.addresses.isDefault));
    addresses = rows.map((a) => ({
      id: a.id,
      label: `${a.label ? `${a.label}: ` : ""}${a.street} ${a.houseNumber}, ${a.city}`,
      data: { firstName: a.firstName, lastName: a.lastName, street: a.street, houseNumber: a.houseNumber, postalCode: a.postalCode, city: a.city, country: a.country },
    }));
    prefill = { email: u.email, phone: u.phone ?? "", firstName: u.firstName ?? "", lastName: u.lastName ?? "", ...(addresses[0]?.data ?? {}) };
  }
  return (
    <div className="container-x container-tight pb-10 pt-8">
      <h1 className="display-md mb-10 mt-4">{t("checkout.title")}</h1>
      <CheckoutForm
        isLoggedIn={!!user}
        prefill={prefill}
        savedAddresses={addresses}
        countries={settings.commerce.allowedCountries.map((c) => ({ code: c, name: countryName(c) }))}
        paymentsEnabled={isMollieConfigured()}
      />
    </div>
  );
}
