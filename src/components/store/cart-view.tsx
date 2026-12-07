"use client";

import Image from "next/image";
import Link from "@/i18n/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatPrice } from "@/lib/money";
import { IconShield, IconSnow, IconTrash } from "../icons";
import { OkanMascot } from "../mascot/okan-mascot";
import { QuantityStepper } from "./quantity";
import { useShop } from "./shop-state";
import { useQuote } from "./use-quote";
import { TotalsTable } from "./order-summary";
import { useT } from "@/i18n/client";
import { euros, toItem, track } from "@/lib/track";

const DISCOUNT_KEY = "om_discount";

export function CartView() {
  const { cart, setQuantity, removeFromCart, replaceCart, ready } = useShop();
  const t = useT();
  const restoreToken = useSearchParams().get("herstel");
  const viewTracked = useRef(false);
  useEffect(() => {
    if (!ready || viewTracked.current || cart.length === 0) return;
    viewTracked.current = true;
    track("view_cart", {
      currency: "EUR",
      value: euros(cart.reduce((s, l) => s + l.unitPrice * l.quantity, 0)),
      items: cart.map((l) => toItem({ slug: l.slug, id: l.productId, name: l.name, variant: l.packageSize, priceCents: l.unitPrice, quantity: l.quantity })),
    });
  }, [ready, cart]);
  const [restoreMsg, setRestoreMsg] = useState<string | null>(null);
  useEffect(() => {
    if (!ready || !restoreToken) return;
    fetch(`/api/cart/restore?token=${encodeURIComponent(restoreToken)}`)
      .then((r) => r.json())
      .then((d: { items?: typeof cart }) => {
        if (d.items?.length) {
          replaceCart(d.items);
          setRestoreMsg(t("cart.restored"));
        } else setRestoreMsg(t("cart.restoreUnavailable"));
        window.history.replaceState(null, "", "/winkelwagen");
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, restoreToken]);
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<string | null>(null);
  useEffect(() => {
    const c = sessionStorage.getItem(DISCOUNT_KEY);
    if (c) {
      setApplied(c);
      setCode(c);
    }
  }, []);
  const { quote, loading } = useQuote({ discountCode: applied });

  useEffect(() => {
    if (quote && applied && quote.discountError) sessionStorage.removeItem(DISCOUNT_KEY);
    else if (applied && quote?.discount) sessionStorage.setItem(DISCOUNT_KEY, applied);
  }, [quote, applied]);

  if (!ready) return <div className="skeleton h-64 rounded-sm" />;
  if (cart.length === 0)
    return (
      <div role="status" className="rounded-sm border border-dashed border-line px-6 py-20 text-center">
        <OkanMascot pose="rest" size="10rem" interactive label={t("cart.mascotNap")} className="mx-auto mb-6" />
        <p className="font-display text-3xl">{t("cart.empty")}</p>
        <p className="mt-2 text-stone">{t("cart.emptyText")}</p>
        <Link href="/producten" className="btn btn-primary mt-8">{t("cart.discoverProducts")}</Link>
      </div>
    );

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      {restoreMsg && <p role="status" className="rounded-sm bg-ivory p-4 text-sm font-semibold lg:col-span-12">{restoreMsg}</p>}
      <div className="lg:col-span-7">
        <div className="hidden grid-cols-[1fr_auto_6rem] gap-6 border-b border-line pb-3 text-xs font-semibold uppercase tracking-[0.14em] text-stone sm:grid">
          <span>{t("cart.colProduct")}</span><span>{t("cart.colQuantity")}</span><span className="text-right">{t("cart.colTotal")}</span>
        </div>
        <ul className="divide-y divide-line">
          {cart.map((item) => {
            const line = quote?.lines.find((l) => l.productId === item.productId && (l.variantId ?? null) === (item.variantId ?? null));
            return (
              <li key={`${item.productId}-${item.variantId ?? 0}`} className="grid grid-cols-[6rem_1fr] gap-x-5 gap-y-3 py-6 sm:grid-cols-[7rem_1fr_auto_6rem] sm:items-center sm:gap-6">
                <Link href={`/product/${item.slug}`} className="relative row-span-2 aspect-[4/5] overflow-hidden rounded-sm bg-ivory sm:row-span-1">
                  {item.image && <Image src={item.image} alt={item.name} fill sizes="112px" className="object-contain p-2" />}
                </Link>
                <div>
                  <Link href={`/product/${item.slug}`} className="font-display text-xl leading-tight hover:text-red">{item.name}</Link>
                  <p className="text-sm text-stone">{formatPrice(line?.unitPrice ?? item.unitPrice)}{item.packageSize ? ` · ${item.packageSize}` : ""}</p>
                  {line?.temperature === "frozen" && <p className="mt-1 flex items-center gap-1 text-xs text-stone"><IconSnow size={12} /> {t("cart.frozen")}</p>}
                  {line?.issue && <p className="mt-1 text-xs font-semibold text-red">{line.issue}</p>}
                  <button type="button" onClick={() => removeFromCart(item.productId, item.variantId)} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-stone hover:text-red">
                    <IconTrash size={14} /> {t("cart.remove")}
                  </button>
                </div>
                <div className="flex items-center justify-between sm:block">
                  <QuantityStepper size="sm" value={item.quantity} max={line?.maxQuantity ?? 99} onChange={(n) => setQuantity(item.productId, item.variantId, n)} label={t("cart.quantityOf", { name: item.name })} />
                  <p className="font-semibold sm:hidden">{formatPrice((line?.unitPrice ?? item.unitPrice) * item.quantity)}</p>
                </div>
                <p className="hidden text-right font-semibold sm:block">{formatPrice((line?.unitPrice ?? item.unitPrice) * item.quantity)}</p>
              </li>
            );
          })}
        </ul>
        {quote?.removed.map((r) => <p key={r.productId} className="mt-2 rounded-sm bg-ivory p-3 text-sm text-red">{r.reason}</p>)}
        <Link href="/producten" className="mt-6 inline-block text-sm font-semibold link-underline">← {t("cart.continueShopping")}</Link>
      </div>

      <aside className="lg:col-span-5">
        <div className="rounded-sm bg-ivory p-7 lg:sticky lg:top-28">
          <p className="font-display text-2xl">{t("cart.summary")}</p>
          <form
            className="mt-6 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setApplied(code.trim() || null);
              if (!code.trim()) sessionStorage.removeItem(DISCOUNT_KEY);
            }}
          >
            <label htmlFor="dc" className="sr-only">{t("cart.discountCode")}</label>
            <input id="dc" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder={t("cart.discountCode")} className="field uppercase" aria-invalid={!!quote?.discountError} />
            <button type="submit" className="btn btn-dark btn-sm h-12">{t("cart.apply")}</button>
          </form>
          {applied && quote?.discountError && <p className="field-error" role="alert">{quote.discountError}</p>}
          {applied && quote?.discount && <p className="mt-2 text-sm font-semibold text-success">{t("cart.discountApplied", { code: quote.discount.code })}</p>}
          <div className="mt-6 border-t border-line pt-6">
            <TotalsTable quote={quote} loading={loading} />
          </div>
          <p className="mt-3 text-xs text-stone">{t("cart.shippingNote")}</p>
          <Link href="/afrekenen" className="btn btn-primary btn-block mt-6">{t("cart.secureCheckout")}</Link>
          <p className="mt-4 flex items-center justify-center gap-2 text-xs text-stone"><IconShield size={16} /> {t("cart.securePayMollie")}</p>
        </div>
      </aside>
    </div>
  );
}
