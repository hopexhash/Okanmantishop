import type { Metadata } from "next";
import { ResetForm } from "@/components/store/account-forms";
import { AuthShell } from "../../auth-shell";

export const metadata: Metadata = { title: "Nieuw wachtwoord", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function ResetPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <AuthShell eyebrow="Mijn account" title="Nieuw wachtwoord instellen">
      <ResetForm token={token} />
    </AuthShell>
  );
}
