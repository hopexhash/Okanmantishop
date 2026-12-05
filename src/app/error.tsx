"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow">Er ging iets mis</p>
      <h1 className="display-md mt-3">Sorry, er is een fout opgetreden.</h1>
      <p className="mt-4 max-w-md text-stone">Probeer het opnieuw. Blijft het probleem bestaan? Neem dan contact met ons op.</p>
      <div className="mt-8 flex gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">Opnieuw proberen</button>
        <Link href="/" className="btn btn-outline">Homepage</Link>
      </div>
    </main>
  );
}
