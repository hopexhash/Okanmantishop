import type { Metadata } from "next";
import { noindexRobots } from "@/lib/seo-meta";
import { requireUser } from "@/lib/auth";
import { AddressForm } from "@/components/store/account-forms";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("account.addAddress"), robots: await noindexRobots() };
}

export default async function NewAddressPage() {
  await requireUser("/account/adressen/nieuw");
  const t = await getT();
  return (
    <div className="max-w-2xl">
      <h2 className="mb-6 font-display text-2xl">{t("account.addAddress")}</h2>
      <AddressForm />
    </div>
  );
}
