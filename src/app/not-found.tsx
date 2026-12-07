import Link from "@/i18n/link";
import { Logo } from "@/components/logo";
import { OkanMascot } from "@/components/mascot/okan-mascot";
import { getT } from "@/i18n/server";

export default async function NotFound() {
  const t = await getT();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center">
      <Link href="/" aria-label="Okan Foods"><Logo className="h-12 w-auto" /></Link>
      <OkanMascot size="11rem" eager hiddenUntilIntro intro={["enter", "look"]} bubble="Hmm…?" ambient={["look", "glanceLeft", "glanceRight"]} ambientEvery={[5000, 9000]} interactive className="mt-14" />
      <p className="eyebrow mt-8">{t("pages.notFoundEyebrow")}</p>
      <h1 className="display-lg mt-3">{t("pages.notFoundTitle")}</h1>
      <p className="mt-4 max-w-md text-stone">{t("pages.notFoundText")}</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/producten" className="btn btn-primary">{t("pages.toShop")}</Link>
        <Link href="/" className="btn btn-outline">{t("common.homepage")}</Link>
      </div>
    </main>
  );
}
