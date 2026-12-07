"use client";

import Link from "@/i18n/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { placeOrder } from "@/app/actions/checkout";
import { formatPrice } from "@/lib/money";
import { IconShield } from "../icons";
import { useShop } from "./shop-state";
import { useQuote } from "./use-quote";
import { SummaryLines, TotalsTable } from "./order-summary";
import { useT } from "@/i18n/client";
import { euros, toItem, track } from "@/lib/track";

type Addr = { firstName: string; lastName: string; company: string; street: string; houseNumber: string; postalCode: string; city: string; country: string };
const emptyAddr = (country: string): Addr => ({ firstName: "", lastName: "", company: "", street: "", houseNumber: "", postalCode: "", city: "", country });
const DISCOUNT_KEY = "om_discount";

export function CheckoutForm({
  isLoggedIn,
  prefill,
  savedAddresses,
  countries,
  paymentsEnabled,
}: {
  isLoggedIn: boolean;
  prefill: Record<string, string>;
  savedAddresses: { id: number; label: string; data: Record<string, string> }[];
  countries: { code: string; name: string }[];
  paymentsEnabled: boolean;
}) {
  const { cart, ready } = useShop();
  const t = useT();
  const defaultCountry = countries[0]?.code ?? "NL";
  const [email, setEmail] = useState(prefill.email ?? "");
  const [phone, setPhone] = useState(prefill.phone ?? "");
  const [shipping, setShipping] = useState<Addr>({ ...emptyAddr(defaultCountry), ...pick(prefill) });
  const [billingSame, setBillingSame] = useState(true);
  const [billing, setBilling] = useState<Addr>(emptyAddr(defaultCountry));
  const [methodId, setMethodId] = useState<number | null>(null);
  const [code, setCode] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [saveAddress, setSaveAddress] = useState(isLoggedIn && savedAddresses.length === 0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [debouncedPostal, setDebouncedPostal] = useState(shipping.postalCode);

  useEffect(() => {
    const c = sessionStorage.getItem(DISCOUNT_KEY);
    if (c) {
      setCode(c);
      setAppliedCode(c);
    }
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedPostal(shipping.postalCode), 400);
    return () => clearTimeout(timer);
  }, [shipping.postalCode]);

  const { quote, loading } = useQuote({ country: shipping.country, postalCode: debouncedPostal, discountCode: appliedCode, shippingMethodId: methodId });

  useEffect(() => {
    if (quote && quote.selectedShippingId !== methodId) setMethodId(quote.selectedShippingId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quote?.selectedShippingId]);

  // GA4 checkout funnel (cart prices are display hints; the server recalculates the real order).
  const ga = () => ({
    currency: "EUR",
    value: euros(cart.reduce((s, l) => s + l.unitPrice * l.quantity, 0)),
    ...(appliedCode ? { coupon: appliedCode } : {}),
    items: cart.map((l) => toItem({ slug: l.slug, id: l.productId, name: l.name, variant: l.packageSize, priceCents: l.unitPrice, quantity: l.quantity })),
  });
  const checkoutTracked = useRef(false);
  useEffect(() => {
    if (!ready || checkoutTracked.current || cart.length === 0) return;
    checkoutTracked.current = true;
    track("begin_checkout", ga());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, cart.length]);

  if (!ready) return <div className="skeleton h-96 rounded-sm" />;
  if (cart.length === 0)
    return (
      <div className="rounded-sm border border-dashed border-line px-6 py-16 text-center">
        <p className="font-display text-3xl">{t("cart.empty")}</p>
        <Link href="/producten" className="btn btn-primary mt-8">{t("cart.discoverProducts")}</Link>
      </div>
    );

  const err = (k: string) => errors[k];
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setErrors({});
    start(async () => {
      const res = await placeOrder({
        email,
        phone,
        shipping: clean(shipping),
        billingSame,
        billing: billingSame ? undefined : clean(billing),
        shippingMethodId: methodId ?? 0,
        discountCode: appliedCode,
        note: note || undefined,
        acceptTerms: acceptTerms as true,
        saveAddress,
        items: cart.map(({ productId, variantId, quantity }) => ({ productId, variantId: variantId ?? null, quantity })),
      });
      if (res.ok) {
        track("add_payment_info", { ...ga(), payment_type: "Mollie" });
        window.location.href = res.redirectUrl;
        return;
      }
      setMessage(res.message);
      setErrors(res.errors ?? {});
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid='true'], #checkout-message")?.focus());
    });
  };

  const blockers = quote?.blockers ?? [];
  const canSubmit = paymentsEnabled && !!quote?.canCheckout && !!methodId && !pending;

  return (
    <form onSubmit={submit} noValidate className="grid gap-12 lg:grid-cols-12">
      <div className="space-y-12 lg:col-span-7">
        {message && (
          <div id="checkout-message" tabIndex={-1} role="alert" className="rounded-sm border border-red/30 bg-red/5 p-4 text-sm font-semibold text-red">
            {message}
          </div>
        )}

        <Section n={1} title={t("checkout.contactDetails")}>
          {!isLoggedIn && (
            <p className="mb-5 text-sm text-stone">
              {t("checkout.haveAccount")} <Link href="/account/inloggen?next=/afrekenen" className="font-semibold text-ink link-underline">{t("checkout.logIn")}</Link> {t("checkout.forFasterCheckout")}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("checkout.email")} id="email" error={err("email")}>
              <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" aria-invalid={!!err("email")} />
            </Field>
            <Field label={t("checkout.phone")} id="phone" error={err("phone")} hint={t("checkout.phoneHint")}>
              <input id="phone" type="tel" autoComplete="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className="field" aria-invalid={!!err("phone")} />
            </Field>
          </div>
        </Section>

        <Section n={2} title={t("checkout.shippingAddress")}>
          {savedAddresses.length > 0 && (
            <div className="mb-5">
              <label htmlFor="saved" className="mb-1.5 block text-sm font-semibold">{t("checkout.savedAddress")}</label>
              <select
                id="saved"
                className="field"
                defaultValue=""
                onChange={(e) => {
                  const a = savedAddresses.find((x) => String(x.id) === e.target.value);
                  if (a) setShipping({ ...emptyAddr(defaultCountry), ...pick(a.data) });
                }}
              >
                <option value="">{t("checkout.chooseSavedAddress")}</option>
                {savedAddresses.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
              </select>
            </div>
          )}
          <AddressFields prefix="shipping" value={shipping} onChange={setShipping} errors={errors} countries={countries} />
          {isLoggedIn && (
            <label className="mt-5 flex items-center gap-3 text-sm">
              <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="h-4 w-4 accent-red" />
              {t("checkout.saveAddress")}
            </label>
          )}
          <label className="mt-3 flex items-center gap-3 text-sm">
            <input type="checkbox" checked={billingSame} onChange={(e) => setBillingSame(e.target.checked)} className="h-4 w-4 accent-red" />
            {t("checkout.billingSame")}
          </label>
          {!billingSame && (
            <div className="mt-8">
              <p className="mb-4 font-semibold">{t("checkout.billingAddress")}</p>
              <AddressFields prefix="billing" value={billing} onChange={setBilling} errors={errors} countries={countries} allCountries />
            </div>
          )}
        </Section>

        <Section n={3} title={t("checkout.shippingMethod")}>
          {!quote ? (
            <div className="skeleton h-20 rounded-sm" />
          ) : quote.shippingOptions.length === 0 ? (
            <p className="rounded-sm bg-ivory p-4 text-sm text-stone">
              {quote.zoneFound
                ? t("checkout.noMethodForOrder")
                : t("checkout.noDeliveryToAddress")}
            </p>
          ) : (
            <fieldset className="space-y-3" aria-invalid={!!err("shippingMethodId")}>
              <legend className="sr-only">{t("checkout.chooseShippingMethod")}</legend>
              {quote.shippingOptions.map((o) => (
                <label
                  key={o.id}
                  className={`flex cursor-pointer items-start gap-4 rounded-sm border p-4 transition-colors ${methodId === o.id ? "border-ink bg-ivory" : "border-line"} ${!o.eligible ? "cursor-not-allowed opacity-55" : "hover:border-ink/50"}`}
                >
                  <input type="radio" name="shippingMethod" className="mt-1 h-4 w-4 accent-red" checked={methodId === o.id} disabled={!o.eligible} onChange={() => {
                      setMethodId(o.id);
                      track("add_shipping_info", { ...ga(), shipping_tier: o.name });
                    }} />
                  <span className="flex-1">
                    <span className="block font-semibold">{o.name}</span>
                    {o.description && <span className="block text-sm text-stone">{o.description}</span>}
                    {o.deliveryInfo && <span className="block text-sm text-stone">{o.deliveryInfo}</span>}
                    {o.eligible && o.freeThreshold && o.cost > 0 && (
                      <span className="mt-1 block text-xs text-stone">{t("checkout.freeFrom", { amount: formatPrice(o.freeThreshold) })}</span>
                    )}
                    {!o.eligible && o.reason && <span className="mt-1 block text-xs font-semibold text-red">{o.reason}</span>}
                  </span>
                  <span className="font-semibold">{o.eligible ? (o.cost ? formatPrice(o.cost) : t("cart.free")) : "—"}</span>
                </label>
              ))}
            </fieldset>
          )}
          {err("shippingMethodId") && <p className="field-error">{err("shippingMethodId")}</p>}
        </Section>

        <Section n={4} title={t("checkout.payment")}>
          {paymentsEnabled ? (
            <div className="flex items-start gap-4 rounded-sm bg-ivory p-5 text-sm">
              <IconShield size={22} className="mt-0.5 flex-none text-red" />
              <p>
                {t("checkout.payViaBefore")}<strong>Mollie</strong>{t("checkout.payViaAfter")}{" "}
                {t("checkout.confirmedAfterPayment")}
              </p>
            </div>
          ) : (
            <p className="rounded-sm border border-red/30 bg-red/5 p-5 text-sm text-red">
              {t("checkout.paymentsUnavailableBefore")}<Link href="/contact" className="font-semibold underline">{t("checkout.paymentsUnavailableLink")}</Link>{t("checkout.paymentsUnavailableAfter")}
            </p>
          )}
          <div className="mt-6">
            <label htmlFor="note" className="mb-1.5 block text-sm font-semibold">{t("checkout.orderNote")} <span className="font-normal text-stone">{t("checkout.optional")}</span></label>
            <textarea id="note" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} className="field h-auto py-3" />
          </div>
          <label className="mt-6 flex items-start gap-3 text-sm">
            <input id="acceptTerms" type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} className="mt-0.5 h-4 w-4 accent-red" aria-invalid={!!err("acceptTerms")} />
            <span>
              {t("checkout.termsBefore")}<Link href="/algemene-voorwaarden" target="_blank" className="font-semibold link-underline">{t("checkout.termsLink")}</Link>{t("checkout.termsMiddle")}{" "}
              <Link href="/privacy" target="_blank" className="font-semibold link-underline">{t("checkout.privacyLink")}</Link>{t("checkout.termsAfter")}
            </span>
          </label>
          {err("acceptTerms") && <p className="field-error">{err("acceptTerms")}</p>}
        </Section>
      </div>

      <aside className="lg:col-span-5">
        <div className="rounded-sm bg-ivory p-7 lg:sticky lg:top-28">
          <p className="font-display text-2xl">{t("checkout.yourOrder")}</p>
          <SummaryLines quote={quote} />
          <div className="mt-4 flex gap-2 border-t border-line pt-6">
            <label htmlFor="checkout-dc" className="sr-only">{t("cart.discountCode")}</label>
            <input
              id="checkout-dc"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  setAppliedCode(code.trim() || null);
                }
              }}
              placeholder={t("cart.discountCode")}
              className="field uppercase"
              aria-invalid={!!(appliedCode && quote?.discountError)}
            />
            <button type="button" onClick={() => { setAppliedCode(code.trim() || null); if (!code.trim()) sessionStorage.removeItem(DISCOUNT_KEY); }} className="btn btn-dark btn-sm h-12">{t("cart.apply")}</button>
          </div>
          {appliedCode && quote?.discountError && <p className="field-error" role="alert">{quote.discountError}</p>}
          <div className="mt-6 border-t border-line pt-6">
            <TotalsTable quote={quote} loading={loading} />
          </div>
          {blockers.length > 0 && (
            <ul className="mt-5 space-y-1 text-sm text-red">
              {blockers.map((b) => <li key={b}>{b}</li>)}
            </ul>
          )}
          <button type="submit" disabled={!canSubmit} className="btn btn-primary btn-block mt-6" aria-busy={pending}>
            {pending ? t("checkout.redirecting") : quote ? `${t("checkout.placeOrder")} · ${formatPrice(quote.totals.total)}` : t("checkout.placeOrder")}
          </button>
          <p className="mt-4 flex items-center justify-center gap-2 text-xs text-stone"><IconShield size={16} /> {t("checkout.securedByMollie")}</p>
        </div>
      </aside>
    </form>
  );
}

function pick(d: Record<string, string>): Partial<Addr> {
  const out: Partial<Addr> = {};
  for (const k of ["firstName", "lastName", "company", "street", "houseNumber", "postalCode", "city", "country"] as const) if (d[k]) out[k] = d[k];
  return out;
}
function clean(a: Addr) {
  return { ...a, company: a.company || undefined };
}

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`step-${n}`}>
      <h2 id={`step-${n}`} className="mb-6 flex items-center gap-3 font-display text-2xl">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-ink font-sans text-sm font-bold text-white">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({ label, id, error, hint, children, className = "" }: { label: string; id: string; error?: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      {children}
      {error ? <p className="field-error">{error}</p> : hint ? <p className="mt-1 text-xs text-stone">{hint}</p> : null}
    </div>
  );
}

const ALL_COUNTRIES = ["NL", "BE", "DE", "LU", "FR"];

function AddressFields({
  prefix,
  value,
  onChange,
  errors,
  countries,
  allCountries,
}: {
  prefix: string;
  value: Addr;
  onChange: (a: Addr) => void;
  errors: Record<string, string>;
  countries: { code: string; name: string }[];
  allCountries?: boolean;
}) {
  const t = useT();
  const set = (k: keyof Addr) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => onChange({ ...value, [k]: e.target.value });
  const e = (k: string) => errors[`${prefix}.${k}`];
  const opts = allCountries ? ALL_COUNTRIES.map((code) => ({ code, name: t(`checkout.country${code}`) })) : countries;
  const ac = prefix === "billing" ? "billing" : "shipping";
  return (
    <div className="grid gap-4 sm:grid-cols-6">
      <Field label={t("checkout.firstName")} id={`${prefix}-fn`} error={e("firstName")} className="sm:col-span-3">
        <input id={`${prefix}-fn`} autoComplete={`${ac} given-name`} value={value.firstName} onChange={set("firstName")} className="field" aria-invalid={!!e("firstName")} />
      </Field>
      <Field label={t("checkout.lastName")} id={`${prefix}-ln`} error={e("lastName")} className="sm:col-span-3">
        <input id={`${prefix}-ln`} autoComplete={`${ac} family-name`} value={value.lastName} onChange={set("lastName")} className="field" aria-invalid={!!e("lastName")} />
      </Field>
      <Field label={t("checkout.companyOptional")} id={`${prefix}-co`} className="sm:col-span-6">
        <input id={`${prefix}-co`} autoComplete={`${ac} organization`} value={value.company} onChange={set("company")} className="field" />
      </Field>
      <Field label={t("checkout.postalCode")} id={`${prefix}-pc`} error={e("postalCode")} className="sm:col-span-2">
        <input id={`${prefix}-pc`} autoComplete={`${ac} postal-code`} value={value.postalCode} onChange={set("postalCode")} className="field uppercase" aria-invalid={!!e("postalCode")} />
      </Field>
      <Field label={t("checkout.houseNumber")} id={`${prefix}-hn`} error={e("houseNumber")} className="sm:col-span-2">
        <input id={`${prefix}-hn`} value={value.houseNumber} onChange={set("houseNumber")} className="field" aria-invalid={!!e("houseNumber")} />
      </Field>
      <Field label={t("checkout.country")} id={`${prefix}-ct`} error={e("country")} className="sm:col-span-2">
        <select id={`${prefix}-ct`} autoComplete={`${ac} country`} value={value.country} onChange={set("country")} className="field" aria-invalid={!!e("country")}>
          {opts.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
      </Field>
      <Field label={t("checkout.street")} id={`${prefix}-st`} error={e("street")} className="sm:col-span-4">
        <input id={`${prefix}-st`} autoComplete={`${ac} address-line1`} value={value.street} onChange={set("street")} className="field" aria-invalid={!!e("street")} />
      </Field>
      <Field label={t("checkout.city")} id={`${prefix}-ci`} error={e("city")} className="sm:col-span-2">
        <input id={`${prefix}-ci`} autoComplete={`${ac} address-level2`} value={value.city} onChange={set("city")} className="field" aria-invalid={!!e("city")} />
      </Field>
    </div>
  );
}
