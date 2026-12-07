import type { Metadata } from "next";
import { noindexRobots } from "@/lib/seo-meta";
import Link from "@/i18n/link";
import { ForgotForm } from "@/components/store/account-forms";
import { AuthShell } from "../auth-shell";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("account.forgotTitle"), robots: await noindexRobots() };
}

export default async function ForgotPage() {
  const t = await getT();
  return (
    <AuthShell
      eyebrow={t("account.myAccount")}
      title={t("account.forgotTitle")}
      intro={t("account.forgotIntro")}
      aside={<Link href="/account/inloggen" className="font-semibold text-ink link-underline">← {t("account.backToLogin")}</Link>}
    >
      <ForgotForm />
    </AuthShell>
  );
}
