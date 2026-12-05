import Link from "next/link";
import { useId } from "react";

export function PageHeader({ title, description, actions, back }: { title: string; description?: React.ReactNode; actions?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-8">
      {back && <Link href={back.href} className="mb-3 inline-block text-sm font-semibold text-stone hover:text-ink">← {back.label}</Link>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">{title}</h1>
          {description && <p className="mt-1 max-w-2xl text-sm text-stone">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function Card({ title, description, children, className = "", actions }: { title?: string; description?: React.ReactNode; children: React.ReactNode; className?: string; actions?: React.ReactNode }) {
  return (
    <section className={`admin-card p-6 ${className}`}>
      {(title || actions) && (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            {title && <h2 className="text-base font-bold">{title}</h2>}
            {description && <p className="mt-1 text-sm text-stone">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

type FieldProps = { label: string; name: string; id?: string; hint?: React.ReactNode; className?: string; required?: boolean; missing?: boolean };

/** Label + control + hint. `missing` highlights data the administrator still needs to complete. */
export function Field({ label, name, id, hint, className = "", required, missing, children }: FieldProps & { children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id ?? name} className="field-label flex items-center gap-2">
        {label}
        {required && <span className="text-red">*</span>}
        {missing && <span className="rounded-full bg-red px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide text-white">Aanvullen</span>}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-stone">{hint}</p>}
    </div>
  );
}

export function TextField({ label, name, id, defaultValue, hint, className, required, missing, ...rest }: FieldProps & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "id">) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Field label={label} name={name} id={fid} hint={hint} className={className} required={required} missing={missing}>
      <input id={fid} name={name} defaultValue={defaultValue ?? ""} className="field" {...rest} />
    </Field>
  );
}

export function TextArea({ label, name, id, defaultValue, hint, className, rows = 4, missing, ...rest }: FieldProps & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "name" | "id">) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Field label={label} name={name} id={fid} hint={hint} className={className} missing={missing}>
      <textarea id={fid} name={name} defaultValue={defaultValue ?? ""} rows={rows} className="field h-auto py-3" {...rest} />
    </Field>
  );
}

export function Select({ label, name, defaultValue, options, hint, className }: FieldProps & { defaultValue?: string | number | null; options: { value: string | number; label: string }[] }) {
  const fid = useId();
  return (
    <Field label={label} name={name} id={fid} hint={hint} className={className}>
      <select id={fid} name={name} defaultValue={defaultValue == null ? "" : String(defaultValue)} className="field">
        {options.map((o) => <option key={String(o.value)} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  );
}

export function Checkbox({ label, name, defaultChecked, hint }: { label: string; name: string; defaultChecked?: boolean; hint?: string }) {
  return (
    <label className="flex items-start gap-3 text-sm">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="checkbox mt-0.5" />
      <span>
        <span className="font-semibold">{label}</span>
        {hint && <span className="block text-xs text-stone">{hint}</span>}
      </span>
    </label>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-sm border border-dashed border-line px-6 py-12 text-center text-sm text-stone">{children}</div>;
}

export function Pill({ tone = "neutral", children }: { tone?: "neutral" | "good" | "warn" | "bad"; children: React.ReactNode }) {
  const t = { neutral: "bg-stone/10 text-stone", good: "bg-success/10 text-success", warn: "bg-sand text-ink", bad: "bg-red/10 text-red" }[tone];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${t}`}>{children}</span>;
}

export function Pagination({ page, pages, makeHref }: { page: number; pages: number; makeHref: (p: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav className="mt-6 flex items-center justify-between text-sm" aria-label="Paginering">
      {page > 1 ? <Link href={makeHref(page - 1)} className="btn btn-outline btn-sm">Vorige</Link> : <span />}
      <span className="text-stone">Pagina {page} van {pages}</span>
      {page < pages ? <Link href={makeHref(page + 1)} className="btn btn-outline btn-sm">Volgende</Link> : <span />}
    </nav>
  );
}
