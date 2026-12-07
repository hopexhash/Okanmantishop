"use client";

import Link from "@/i18n/link";
import { useActionState, useState } from "react";
import {
  changePassword,
  deleteAccount,
  login,
  register,
  requestPasswordReset,
  resetPassword,
  saveAddress,
  updateProfile,
} from "@/app/actions/account";
import type { FormState } from "@/app/actions/public";
import { IconCheck } from "../icons";
import { useT } from "@/i18n/client";

function Input({
  id,
  label,
  error,
  hint,
  className = "",
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; error?: string; hint?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">{label}</label>
      <input id={id} name={id} className="field" aria-invalid={!!error} aria-describedby={error || hint ? `${id}-d` : undefined} {...rest} />
      {error ? <p id={`${id}-d`} className="field-error">{error}</p> : hint ? <p id={`${id}-d`} className="mt-1 text-xs text-stone">{hint}</p> : null}
    </div>
  );
}

function PasswordInput({ id, label, error, hint, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; error?: string; hint?: string }) {
  const [show, setShow] = useState(false);
  const t = useT();
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <div className="relative">
        <input id={id} name={id} type={show ? "text" : "password"} className="field pr-20" aria-invalid={!!error} aria-describedby={error || hint ? `${id}-d` : undefined} {...rest} />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute inset-y-0 right-0 px-4 text-xs font-semibold text-stone hover:text-ink"
          aria-pressed={show}
          aria-label={show ? t("account.hidePassword") : t("account.showPassword")}
        >
          {show ? t("account.hide") : t("account.show")}
        </button>
      </div>
      {error ? <p id={`${id}-d`} className="field-error">{error}</p> : hint ? <p id={`${id}-d`} className="mt-1 text-xs text-stone">{hint}</p> : null}
    </div>
  );
}

function Message({ state }: { state: FormState }) {
  if (!state) return null;
  return state.ok ? (
    <p role="status" className="flex items-start gap-2 rounded-sm bg-success/10 p-3 text-sm font-semibold text-success">
      <IconCheck size={18} className="flex-none" /> {state.message}
    </p>
  ) : (
    <p role="alert" className="rounded-sm bg-red/5 p-3 text-sm font-semibold text-red">{state.message}</p>
  );
}

export function LoginForm({ next, area }: { next?: string; area?: "admin" }) {
  const [state, action, pending] = useActionState<FormState, FormData>(login, null);
  const t = useT();
  const e = state?.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-5">
      <input type="hidden" name="next" value={next ?? ""} />
      {area && <input type="hidden" name="area" value={area} />}
      <Message state={state} />
      <Input id="email" label={t("checkout.email")} type="email" autoComplete="email" required error={e.email} defaultValue={state?.values?.email} autoFocus />
      <PasswordInput id="password" label={t("account.password")} autoComplete="current-password" required error={e.password} />
      {!area && (
        <p className="text-right text-sm">
          <Link href="/account/wachtwoord-vergeten" className="link-underline">{t("account.forgotLink")}</Link>
        </p>
      )}
      <button type="submit" disabled={pending} className="btn btn-primary btn-block">{pending ? t("account.busy") : t("account.loginTitle")}</button>
    </form>
  );
}

export function RegisterForm({ next, consentText }: { next?: string; consentText: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(register, null);
  const t = useT();
  const e = state?.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-5">
      <input type="hidden" name="next" value={next ?? ""} />
      <div aria-hidden className="absolute -left-[9999px]"><input name="company" tabIndex={-1} autoComplete="off" /></div>
      <Message state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input id="firstName" label={t("checkout.firstName")} autoComplete="given-name" required error={e.firstName} defaultValue={state?.values?.firstName} />
        <Input id="lastName" label={t("checkout.lastName")} autoComplete="family-name" required error={e.lastName} defaultValue={state?.values?.lastName} />
      </div>
      <Input id="email" label={t("checkout.email")} type="email" autoComplete="email" required error={e.email} defaultValue={state?.values?.email} />
      <PasswordInput id="password" label={t("account.password")} autoComplete="new-password" required error={e.password} hint={t("account.passwordHint")} />
      <label className="flex items-start gap-3 text-sm text-stone">
        <input type="checkbox" name="privacy" className="checkbox" required aria-invalid={!!e.privacy} />
        <span>{t("account.agreeBefore")}<Link href="/privacy" className="link-red">{t("account.agreePrivacy")}</Link>{t("account.agreeMiddle")}<Link href="/algemene-voorwaarden" className="link-red">{t("account.agreeTerms")}</Link>{t("account.agreeAfter")}</span>
      </label>
      {e.privacy && <p className="field-error">{e.privacy}</p>}
      <label className="flex items-start gap-3 text-sm text-stone">
        <input type="checkbox" name="marketing" className="checkbox" />
        <span>{consentText} <span className="text-stone/80">{t("checkout.optional")}</span></span>
      </label>
      <button type="submit" disabled={pending} className="btn btn-primary btn-block">{pending ? t("account.busy") : t("account.registerTitle")}</button>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(requestPasswordReset, null);
  const t = useT();
  if (state?.ok) return <Message state={state} />;
  return (
    <form action={action} noValidate className="space-y-5">
      <Message state={state} />
      <Input id="email" label={t("checkout.email")} type="email" autoComplete="email" required error={state?.errors?.email} autoFocus />
      <button type="submit" disabled={pending} className="btn btn-primary btn-block">{pending ? t("account.busy") : t("account.sendResetLink")}</button>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(resetPassword, null);
  const t = useT();
  const e = state?.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-5">
      <input type="hidden" name="token" value={token} />
      <Message state={state} />
      <PasswordInput id="password" label={t("account.newPassword")} autoComplete="new-password" required error={e.password} hint={t("account.passwordHint")} />
      <PasswordInput id="confirm" label={t("account.repeatNewPassword")} autoComplete="new-password" required error={e.confirm} />
      <button type="submit" disabled={pending} className="btn btn-primary btn-block">{pending ? t("account.busy") : t("account.savePassword")}</button>
    </form>
  );
}

export function ProfileForm({
  user,
  remindersEnabled,
  consentText,
}: {
  user: { firstName: string; lastName: string; email: string; phone: string; marketing: boolean; reminders: boolean };
  remindersEnabled: boolean;
  consentText: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, null);
  const t = useT();
  const e = state?.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-5">
      <Message state={state} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input id="firstName" label={t("checkout.firstName")} defaultValue={user.firstName} autoComplete="given-name" error={e.firstName} />
        <Input id="lastName" label={t("checkout.lastName")} defaultValue={user.lastName} autoComplete="family-name" error={e.lastName} />
        <Input id="email" label={t("checkout.email")} type="email" defaultValue={user.email} autoComplete="email" error={e.email} />
        <Input id="phone" label={t("checkout.phone")} type="tel" defaultValue={user.phone} autoComplete="tel" error={e.phone} />
      </div>
      <fieldset className="space-y-3 border-t border-line pt-5">
        <legend className="mb-2 text-sm font-semibold">{t("account.emailPreferences")}</legend>
        <label className="flex items-start gap-3 text-sm text-stone">
          <input type="checkbox" name="marketing" defaultChecked={user.marketing} className="checkbox" />
          <span>{consentText}</span>
        </label>
        {remindersEnabled && (
          <label className="flex items-start gap-3 text-sm text-stone">
            <input type="checkbox" name="reminders" defaultChecked={user.reminders} className="checkbox" />
            <span>{t("account.reminderConsent")}</span>
          </label>
        )}
      </fieldset>
      <button type="submit" disabled={pending} className="btn btn-primary">{pending ? t("account.saving") : t("account.saveDetails")}</button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(changePassword, null);
  const t = useT();
  const e = state?.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-5">
      <Message state={state} />
      <PasswordInput id="current" label={t("account.currentPassword")} autoComplete="current-password" error={e.current} />
      <div className="grid gap-5 sm:grid-cols-2">
        <PasswordInput id="password" label={t("account.newPassword")} autoComplete="new-password" error={e.password} />
        <PasswordInput id="confirm" label={t("account.repeatNewPassword")} autoComplete="new-password" error={e.confirm} />
      </div>
      <button type="submit" disabled={pending} className="btn btn-dark">{pending ? t("account.saving") : t("account.changePassword")}</button>
    </form>
  );
}

export function DeleteAccountForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(deleteAccount, null);
  const [open, setOpen] = useState(false);
  const t = useT();
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="text-sm font-semibold text-red link-underline">
        {t("account.deleteAccount")}
      </button>
    );
  return (
    <form action={action} className="space-y-4 rounded-sm border border-red/30 p-5">
      <p className="text-sm">
        {t("account.deleteConfirm")}
      </p>
      <Message state={state} />
      <PasswordInput id="password" label={t("account.confirmWithPassword")} autoComplete="current-password" error={state?.errors?.password} />
      <div className="flex gap-3">
        <button type="submit" disabled={pending} className="btn btn-primary btn-sm">{t("account.deletePermanently")}</button>
        <button type="button" onClick={() => setOpen(false)} className="btn btn-outline btn-sm">{t("account.cancel")}</button>
      </div>
    </form>
  );
}

const COUNTRIES = ["NL", "BE", "DE", "LU", "FR"];

export function AddressForm({ address }: { address?: Record<string, string | number | boolean | null> }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveAddress, null);
  const t = useT();
  const e = state?.errors ?? {};
  const v = (k: string) => state?.values?.[k] ?? (address?.[k] as string | undefined) ?? "";
  return (
    <form action={action} noValidate className="space-y-5">
      {address?.id && <input type="hidden" name="id" value={String(address.id)} />}
      <Message state={state} />
      <Input id="label" label={t("account.addressLabel")} placeholder={t("account.addressLabelPlaceholder")} defaultValue={v("label")} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input id="firstName" label={t("checkout.firstName")} defaultValue={v("firstName")} autoComplete="given-name" error={e.firstName} />
        <Input id="lastName" label={t("checkout.lastName")} defaultValue={v("lastName")} autoComplete="family-name" error={e.lastName} />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <Input id="postalCode" label={t("checkout.postalCode")} defaultValue={v("postalCode")} autoComplete="postal-code" error={e.postalCode} />
        <Input id="houseNumber" label={t("checkout.houseNumber")} defaultValue={v("houseNumber")} error={e.houseNumber} />
        <div>
          <label htmlFor="country" className="field-label">{t("checkout.country")}</label>
          <select id="country" name="country" className="field" defaultValue={v("country") || "NL"} autoComplete="country">
            {COUNTRIES.map((c) => <option key={c} value={c}>{t(`checkout.country${c}`)}</option>)}
          </select>
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Input id="street" label={t("checkout.street")} defaultValue={v("street")} autoComplete="address-line1" error={e.street} />
        <Input id="city" label={t("checkout.city")} defaultValue={v("city")} autoComplete="address-level2" error={e.city} />
      </div>
      <Input id="phone" label={t("account.phoneOptional")} type="tel" defaultValue={v("phone")} autoComplete="tel" />
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" name="isDefault" defaultChecked={!!address?.isDefault} className="checkbox" /> {t("account.defaultAddress")}
      </label>
      <div className="flex gap-3">
        <button type="submit" disabled={pending} className="btn btn-primary">{pending ? t("account.saving") : t("account.saveAddress")}</button>
        <Link href="/account/adressen" className="btn btn-outline">{t("account.cancel")}</Link>
      </div>
    </form>
  );
}
