"use client";

import Link from "@/i18n/link";
import { useT } from "@/i18n/client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useT();
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow">{t("pages.errorEyebrow")}</p>
      <h1 className="display-md mt-3">{t("pages.errorTitle")}</h1>
      <p className="mt-4 max-w-md text-stone">{t("pages.errorText")}</p>
      <div className="mt-8 flex gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">{t("pages.tryAgain")}</button>
        <Link href="/" className="btn btn-outline">{t("common.homepage")}</Link>
      </div>
    </main>
  );
}
