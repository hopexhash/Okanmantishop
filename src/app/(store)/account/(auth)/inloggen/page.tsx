import type { Metadata } from "next";
import { noindexRobots } from "@/lib/seo-meta";
import Link from "@/i18n/link";
import { lhref } from "@/i18n/server";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { safeNext } from "@/lib/url";
import { LoginForm } from "@/components/store/account-forms";
import { AuthShell } from "../auth-shell";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("account.loginTitle"), robots: await noindexRobots() };
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getCurrentUser()) redirect(await lhref(safeNext(next)));
  const t = await getT();
  return (
    <AuthShell
      eyebrow={t("account.myAccount")}
      title={t("account.welcomeBack")}
      intro={t("account.loginIntro")}
      aside={<>{t("account.noAccount")} <Link href={`/account/registreren${next ? `?next=${encodeURIComponent(safeNext(next))}` : ""}`} className="font-semibold text-ink link-underline">{t("account.createOne")}</Link></>}
    >
      <LoginForm next={next ? safeNext(next) : undefined} />
    </AuthShell>
  );
}
