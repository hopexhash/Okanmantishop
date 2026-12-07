import type { Metadata } from "next";
import { noindexRobots } from "@/lib/seo-meta";
import { ResetForm } from "@/components/store/account-forms";
import { AuthShell } from "../../auth-shell";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("account.newPasswordMeta"), robots: await noindexRobots(false), referrer: "no-referrer" };
}

export default async function ResetPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const t = await getT();
  return (
    <AuthShell eyebrow={t("account.myAccount")} title={t("account.setNewPassword")}>
      <ResetForm token={token} />
    </AuthShell>
  );
}
