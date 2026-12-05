import Link from "next/link";
import { Logo, LogoMark } from "@/components/logo";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center">
      <Link href="/" aria-label="Okan Mantı"><Logo className="h-12 w-auto" /></Link>
      <LogoMark className="mt-16 h-20 w-auto opacity-90" />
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
