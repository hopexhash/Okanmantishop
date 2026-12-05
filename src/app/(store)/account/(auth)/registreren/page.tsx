import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { safeNext } from "@/lib/url";
import { RegisterForm } from "@/components/store/account-forms";
import { AuthShell } from "../auth-shell";

export const metadata: Metadata = { title: "Account aanmaken", robots: { index: false } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getCurrentUser()) redirect(safeNext(next));
  const s = await getSettings();
  return (
    <AuthShell
      eyebrow="Mijn account"
      title="Account aanmaken"
      intro="Met een account reken je sneller af en volg je eenvoudig je bestellingen."
      aside={<>Heb je al een account? <Link href="/account/inloggen" className="font-semibold text-ink link-underline">Log in</Link></>}
    >
      <RegisterForm next={next ? safeNext(next) : undefined} consentText={s.newsletter.consentText} />
    </AuthShell>
  );
}
