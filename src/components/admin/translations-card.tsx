"use client";

import { useState } from "react";

export type TrField = { key: string; label: string; textarea?: boolean; rows?: number };

/**
 * English / Turkish versions of a record's text fields. Empty fields fall back to Dutch on the website.
 * Inputs are named tr.<lang>.<field> and read on the server with translationsFrom().
 */
export function TranslationsCard({ fields, value, title = "Vertalingen", description }: { fields: TrField[]; value?: Partial<Record<string, Record<string, string>>> | null; title?: string; description?: string }) {
  const [lang, setLang] = useState<"en" | "tr">("en");
  return (
    <section className="admin-card p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-bold">{title}</h2>
          <p className="mt-1 text-sm text-stone">{description ?? "Engelse en Turkse tekst. Laat een veld leeg om de Nederlandse tekst te tonen."}</p>
        </div>
        <div className="flex gap-1 rounded-sm border border-line p-1 text-xs font-bold">
          {(["en", "tr"] as const).map((l) => (
            <button key={l} type="button" onClick={() => setLang(l)} className={`rounded-sm px-3 py-1.5 ${lang === l ? "bg-ink text-white" : "text-stone hover:text-ink"}`}>
              {l === "en" ? "English" : "Türkçe"}
            </button>
          ))}
        </div>
      </div>
      {(["en", "tr"] as const).map((l) => (
        <div key={l} className={`grid gap-4 sm:grid-cols-2 ${lang === l ? "" : "hidden"}`}>
          {fields.map((f) => {
            const id = `tr-${l}-${f.key}`;
            const v = value?.[l]?.[f.key] ?? "";
            return (
              <div key={f.key} className={f.textarea ? "sm:col-span-2" : ""}>
                <label htmlFor={id} className="field-label">{f.label} ({l.toUpperCase()})</label>
                {f.textarea ? (
                  <textarea id={id} name={`tr.${l}.${f.key}`} defaultValue={v} rows={f.rows ?? 3} className="field h-auto py-3" lang={l} />
                ) : (
                  <input id={id} name={`tr.${l}.${f.key}`} defaultValue={v} className="field" lang={l} />
                )}
              </div>
            );
          })}
        </div>
      ))}
    </section>
  );
}
