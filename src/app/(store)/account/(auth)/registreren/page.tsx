import type { Metadata } from "next";
import { noindexRobots } from "@/lib/seo-meta";
import Link from "@/i18n/link";
import { lhref } from "@/i18n/server";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { safeNext } from "@/lib/url";
import { RegisterForm } from "@/components/store/account-forms";
import { AuthShell } from "../auth-shell";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("account.registerTitle"), robots: await noindexRobots() };
}

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getCurrentUser()) redirect(await lhref(safeNext(next)));
  const [s, t] = await Promise.all([getSettings(), getT()]);
  return (
    <AuthShell
      eyebrow={t("account.myAccount")}
      title={t("account.registerTitle")}
      intro={t("account.registerIntro")}
      aside={<>{t("account.haveAccount")} <Link href="/account/inloggen" className="font-semibold text-ink link-underline">{t("account.logIn")}</Link></>}
    >
      <RegisterForm next={next ? safeNext(next) : undefined} consentText={s.newsletter.consentText} />
    </AuthShell>
  );
}
