import type { Metadata } from "next";
import Link from "next/link";
import { unsubscribeNewsletter } from "@/app/actions/public";

export const metadata: Metadata = { title: "Afmelden nieuwsbrief", robots: { index: false } };

export default async function UnsubscribePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ bevestig?: string }> }) {
  const [{ token }, sp] = await Promise.all([params, searchParams]);
  // Two-step: GET shows a confirmation (mail scanners pre-fetch links), the form submits the unsubscribe.
  const done = sp.bevestig === "1" ? await unsubscribeNewsletter(token) : null;
  return (
    <div className="container-x py-24 text-center">
      <h1 className="display-md">Nieuwsbrief</h1>
      {done === null ? (
        <form method="get" className="mt-8">
          <input type="hidden" name="bevestig" value="1" />
          <p className="text-lg text-stone">Wil je je afmelden voor de nieuwsbrief van Okan Mantı?</p>
          <button type="submit" className="btn btn-primary mt-8">Ja, meld mij af</button>
        </form>
      ) : done ? (
        <p className="mt-6 text-lg text-stone">Je bent afgemeld. Je ontvangt geen nieuwsbrieven meer van ons.</p>
      ) : (
        <p className="mt-6 text-lg text-stone">Deze afmeldlink is ongeldig of verlopen.</p>
      )}
      <Link href="/" className="btn btn-outline mt-10">Naar de homepage</Link>
    </div>
  );
}
