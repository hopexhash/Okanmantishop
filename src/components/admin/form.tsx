"use client";

import { createContext, startTransition, useActionState, useContext, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

export type AdminState = { ok: boolean; message: string; errors?: Record<string, string> } | null;
type Action = (prev: AdminState, fd: FormData) => Promise<AdminState>;
const PendingCtx = createContext(false);

/** Client wrapper for admin forms: pending state, inline success/error message, field errors via data-error. */
export function AdminForm({ action, children, className = "", resetOnSuccess = false, confirm }: { action: Action; children: React.ReactNode; className?: string; resetOnSuccess?: boolean; confirm?: string }) {
  const [state, formAction, isPending] = useActionState<AdminState, FormData>(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    form.querySelectorAll("[data-field-error]").forEach((n) => n.remove());
    form.querySelectorAll("[aria-invalid='true']").forEach((n) => n.removeAttribute("aria-invalid"));
    if (state?.errors) {
      for (const [k, msg] of Object.entries(state.errors)) {
        const el = form.querySelector<HTMLElement>(`[name="${CSS.escape(k)}"]`);
        if (!el) continue;
        el.setAttribute("aria-invalid", "true");
        const p = document.createElement("p");
        p.dataset.fieldError = "1";
        p.className = "field-error";
        p.textContent = msg;
        el.insertAdjacentElement("afterend", p);
      }
    }
    if (state?.ok && resetOnSuccess) form.reset();
  }, [state, resetOnSuccess]);
  return (
    <form
      ref={ref}
      noValidate
      className={className}
      onSubmit={(e) => {
        // Submit manually so React does not auto-reset the (large) form on validation errors.
        e.preventDefault();
        if (confirm && !window.confirm(confirm)) return;
        const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        startTransition(() => formAction(fd));
      }}
    >
      <PendingCtx.Provider value={isPending}>{children}</PendingCtx.Provider>
      {state && !isPending && (
        <p role={state.ok ? "status" : "alert"} className={`mt-4 rounded-sm px-3 py-2 text-sm font-semibold ${state.ok ? "bg-success/10 text-success" : "bg-red/5 text-red"}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}

export function Submit({ children, className = "btn btn-primary btn-sm", pendingText = "Opslaan…", name, value }: { children: React.ReactNode; className?: string; pendingText?: string; name?: string; value?: string }) {
  const status = useFormStatus();
  const ctxPending = useContext(PendingCtx);
  const pending = status.pending || ctxPending;
  return (
    <button type="submit" name={name} value={value} disabled={pending} className={className} aria-busy={pending}>
      {pending ? pendingText : children}
    </button>
  );
}

/** A one-button form for simple server actions (delete, toggle) with optional confirmation. */
export function ActionButton({ action, fields, children, className = "text-sm font-semibold link-underline", confirm }: { action: (fd: FormData) => Promise<void>; fields: Record<string, string | number>; children: React.ReactNode; className?: string; confirm?: string }) {
  return (
    <form action={action} onSubmit={confirm ? (e) => { if (!window.confirm(confirm)) e.preventDefault(); } : undefined} className="inline">
      {Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={String(v)} />)}
      <Submit className={className} pendingText="…">{children}</Submit>
    </form>
  );
}
