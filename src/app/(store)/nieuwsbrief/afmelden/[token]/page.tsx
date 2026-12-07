import type { Metadata } from "next";
import { noindexRobots } from "@/lib/seo-meta";
import Link from "@/i18n/link";
import { unsubscribeNewsletter } from "@/app/actions/public";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("newsletter.unsubscribeTitle"), robots: await noindexRobots() };
}

export default async function UnsubscribePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ bevestig?: string }> }) {
  const [{ token }, sp, t] = await Promise.all([params, searchParams, getT()]);
  // Two-step: GET shows a confirmation (mail scanners pre-fetch links), the form submits the unsubscribe.
  const done = sp.bevestig === "1" ? await unsubscribeNewsletter(token) : null;
  return (
    <div className="container-x py-24 text-center">
      <h1 className="display-md">{t("newsletter.heading")}</h1>
      {done === null ? (
        <form method="get" className="mt-8">
          <input type="hidden" name="bevestig" value="1" />
          <p className="text-lg text-stone">{t("newsletter.unsubscribeQuestion")}</p>
          <button type="submit" className="btn btn-primary mt-8">{t("newsletter.unsubscribeConfirm")}</button>
        </form>
      ) : done ? (
        <p className="mt-6 text-lg text-stone">{t("newsletter.unsubscribed")}</p>
      ) : (
        <p className="mt-6 text-lg text-stone">{t("newsletter.unsubscribeInvalid")}</p>
      )}
      <Link href="/" className="btn btn-outline mt-10">{t("common.toHomepage")}</Link>
    </div>
  );
}
