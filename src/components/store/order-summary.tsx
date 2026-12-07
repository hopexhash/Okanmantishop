"use client";

import Image from "next/image";
import type { Quote } from "@/lib/checkout";
import { formatPrice } from "@/lib/money";
import { useT } from "@/i18n/client";

export function TotalsTable({ quote, loading, showShipping = true }: { quote: Quote | null; loading?: boolean; showShipping?: boolean }) {
  const tr = useT();
  if (!quote) return <div className="skeleton h-40 rounded-sm" />;
  const t = quote.totals;
  const selected = quote.shippingOptions.find((o) => o.id === quote.selectedShippingId);
  return (
    <dl className={`space-y-2.5 text-sm transition-opacity ${loading ? "opacity-60" : ""}`}>
      <div className="flex justify-between"><dt>{tr("cart.subtotal")}</dt><dd>{formatPrice(t.subtotal)}</dd></div>
      {t.discountTotal > 0 && (
        <div className="flex justify-between text-red"><dt>{tr("cart.discount")}{quote.discount ? ` (${quote.discount.code})` : ""}</dt><dd>− {formatPrice(t.discountTotal)}</dd></div>
      )}
      {quote.discount?.freeShipping && <div className="flex justify-between text-red"><dt>{tr("cart.discountCodeNamed", { code: quote.discount.code })}</dt><dd>{tr("cart.freeShipping")}</dd></div>}
      {showShipping && (
        <div className="flex justify-between">
          <dt>{tr("cart.shipping")}{selected ? <span className="text-stone"> · {selected.name}</span> : null}</dt>
          <dd>{selected ? (t.shippingTotal ? formatPrice(t.shippingTotal) : tr("cart.free")) : <span className="text-stone">{tr("cart.atCheckout")}</span>}</dd>
        </div>
      )}
      <div className="flex items-baseline justify-between border-t border-line pt-4">
        <dt className="text-base font-bold">{tr("cart.total")}</dt>
        <dd className="font-display text-3xl">{formatPrice(t.total)}</dd>
      </div>
      {t.vatBreakdown.map((v) => (
        <div key={v.rate} className="flex justify-between text-xs text-stone"><dt>{tr("cart.vatIncluded", { rate: v.rate })}</dt><dd>{formatPrice(v.amount)}</dd></div>
      ))}
    </dl>
  );
}

export function SummaryLines({ quote }: { quote: Quote | null }) {
  if (!quote) return null;
  return (
    <ul className="divide-y divide-line">
      {quote.lines.map((l) => (
        <li key={`${l.productId}-${l.variantId ?? 0}`} className="flex items-center gap-4 py-4">
          <span className="relative h-16 w-14 flex-none rounded-sm bg-ivory">
            {l.image && <Image src={l.image} alt="" aria-hidden fill sizes="56px" className="object-contain p-1" />}
            <span className="absolute -right-2 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[0.65rem] font-bold text-white">{l.quantity}</span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold">{l.name}</span>
            {l.packageSize && <span className="text-xs text-stone">{l.packageSize}</span>}
          </span>
          <span className="text-sm font-semibold">{formatPrice(l.unitPrice * l.quantity)}</span>
        </li>
      ))}
    </ul>
  );
}
