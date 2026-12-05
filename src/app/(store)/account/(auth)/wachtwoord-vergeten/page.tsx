import type { Metadata } from "next";
import Link from "next/link";
import { ForgotForm } from "@/components/store/account-forms";
import { AuthShell } from "../auth-shell";

export const metadata: Metadata = { title: "Wachtwoord vergeten", robots: { index: false } };

export default function ForgotPage() {
  return (
    <AuthShell
      eyebrow="Mijn account"
      title="Wachtwoord vergeten"
      intro="Vul je e-mailadres in. Je ontvangt een link waarmee je een nieuw wachtwoord kunt instellen. De link is één uur geldig."
      aside={<Link href="/account/inloggen" className="font-semibold text-ink link-underline">← Terug naar inloggen</Link>}
    >
      <ForgotForm />
    </AuthShell>
  );
}
