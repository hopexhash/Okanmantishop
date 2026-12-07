import Link from "next/link";
import { Logo } from "@/components/logo";
import { OkanMascot } from "@/components/mascot/okan-mascot";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center">
      <Link href="/" aria-label="Okan Foods"><Logo className="h-12 w-auto" /></Link>
      <OkanMascot size="11rem" eager hiddenUntilIntro intro={["enter", "look"]} bubble="Hmm…?" ambient={["look", "glanceLeft", "glanceRight"]} ambientEvery={[5000, 9000]} interactive className="mt-14" />
      <p className="eyebrow mt-8">Fout 404</p>
      <h1 className="display-lg mt-3">Deze pagina is niet gevonden.</h1>
      <p className="mt-4 max-w-md text-stone">De pagina bestaat niet (meer). Misschien vind je wat je zoekt in onze winkel.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/winkel" className="btn btn-primary">Naar de winkel</Link>
        <Link href="/" className="btn btn-outline">Homepage</Link>
      </div>
    </main>
  );
}
