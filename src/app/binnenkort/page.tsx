import type { Metadata } from "next";
import { Logo } from "@/components/logo";
import { getSettings } from "@/lib/settings";
import { ComingSoon } from "./coming-soon";

export const metadata: Metadata = {
  title: "Binnenkort",
  description: "Okan Foods opent binnenkort de webwinkel met authentieke Turkse specialiteiten.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function BinnenkortPage() {
  const s = await getSettings();
  return (
    <main className="relative flex min-h-[100svh] flex-col overflow-hidden bg-red text-white">
      <div className="container-x flex items-center justify-between pt-6 sm:pt-8">
        <Logo variant="white" className="h-9 w-auto sm:h-12" priority />
        <p className="hidden text-xs font-bold uppercase tracking-[0.22em] text-white/80 sm:block">Sinds {s.business.foundedYear}</p>
      </div>
      <ComingSoon consentText={s.newsletter.consentText} email={s.business.email} />
    </main>
  );
}
