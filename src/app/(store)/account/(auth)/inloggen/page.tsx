import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { safeNext } from "@/lib/url";
import { LoginForm } from "@/components/store/account-forms";
import { AuthShell } from "../auth-shell";

export const metadata: Metadata = { title: "Inloggen", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getCurrentUser()) redirect(safeNext(next));
  return (
    <AuthShell
      eyebrow="Mijn account"
      title="Welkom terug"
      intro="Log in om je bestellingen te bekijken, sneller af te rekenen en je verlanglijst op al je apparaten te bewaren."
      aside={<>Nog geen account? <Link href={`/account/registreren${next ? `?next=${encodeURIComponent(safeNext(next))}` : ""}`} className="font-semibold text-ink link-underline">Maak er een aan</Link></>}
    >
      <LoginForm next={next ? safeNext(next) : undefined} />
    </AuthShell>
  );
}
