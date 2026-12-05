import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { AddressForm } from "@/components/store/account-forms";

export const metadata: Metadata = { title: "Adres toevoegen", robots: { index: false } };

export default async function NewAddressPage() {
  await requireUser("/account/adressen/nieuw");
  return (
    <div className="max-w-2xl">
      <h2 className="mb-6 font-display text-2xl">Adres toevoegen</h2>
      <AddressForm />
    </div>
  );
}
