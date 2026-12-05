import Image from "next/image";
import type { OrderView } from "@/lib/order-view";
import { ORDER_STATUS_LABELS } from "@/lib/orders";
import { formatPrice } from "@/lib/money";

const COUNTRY: Record<string, string> = { NL: "Nederland", BE: "België", DE: "Duitsland", LU: "Luxemburg", FR: "Frankrijk" };

export function StatusBadge({ status }: { status: keyof typeof ORDER_STATUS_LABELS }) {
  const tone =
    status === "paid" || status === "processing" || status === "shipped" || status === "delivered"
      ? "bg-success/10 text-success"
      : status === "cancelled" || status === "refunded"
        ? "bg-stone/15 text-stone"
        : "bg-red/10 text-red";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{ORDER_STATUS_LABELS[status]}</span>;
}

const STEPS = ["paid", "processing", "shipped", "delivered"] as const;

export function OrderProgress({ status }: { status: string }) {
  if (!STEPS.includes(status as (typeof STEPS)[number])) return null;
  const idx = STEPS.indexOf(status as (typeof STEPS)[number]);
  const labels = ["Betaald", "In behandeling", "Verzonden", "Bezorgd"];
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Status van je bestelling">
      {labels.map((l, i) => (
        <li key={l} className="text-center text-xs">
          <span className={`mb-2 block h-1.5 rounded-full ${i <= idx ? "bg-red" : "bg-line"}`} />
          <span className={i <= idx ? "font-semibold text-ink" : "text-stone"} aria-current={i === idx ? "step" : undefined}>{l}</span>
        </li>
      ))}
    </ol>
  );
}

export function OrderDetails({ view }: { view: OrderView }) {
  const { order, items } = view;
  const s = order.shippingAddress;
  const b = order.billingAddress;
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <ul className="divide-y divide-line border-y border-line">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-4 py-4">
              <span className="relative h-16 w-14 flex-none rounded-sm bg-ivory">
                {i.image && <Image src={i.image} alt="" fill sizes="56px" className="object-contain p-1" />}
              </span>
              <span className="flex-1">
                <span className="block font-semibold">{i.name}</span>
                <span className="text-sm text-stone">{i.quantity} × {formatPrice(i.unitPrice)}</span>
              </span>
              <span className="font-semibold">{formatPrice(i.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-6 space-y-2 text-sm">
          <Row k="Subtotaal" v={formatPrice(order.subtotal)} />
          {order.discountTotal > 0 && <Row k={`Korting${order.discountCode ? ` (${order.discountCode})` : ""}`} v={`− ${formatPrice(order.discountTotal)}`} />}
          <Row k={`Verzending${order.shippingMethodName ? ` · ${order.shippingMethodName}` : ""}`} v={order.shippingTotal ? formatPrice(order.shippingTotal) : "Gratis"} />
          <div className="flex items-baseline justify-between border-t border-line pt-3">
            <dt className="font-bold">Totaal</dt>
            <dd className="font-display text-2xl">{formatPrice(order.total)}</dd>
          </div>
          <Row k="Waarvan btw" v={formatPrice(order.vatTotal)} muted />
        </dl>
      </div>
      <div className="space-y-6 text-sm lg:col-span-5">
        <div className="rounded-sm bg-ivory p-6">
          <p className="mb-2 font-semibold">Bezorgadres</p>
          <Address a={s} />
          {order.trackingCode && (
            <p className="mt-4">
              <span className="font-semibold">Track & trace: </span>
              {order.trackingUrl ? (
                <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className="link-underline">{order.trackingCode}</a>
              ) : (
                order.trackingCode
              )}
            </p>
          )}
        </div>
        <div className="rounded-sm bg-ivory p-6">
          <p className="mb-2 font-semibold">Factuuradres</p>
          <Address a={b} />
          <p className="mt-4 text-stone">{order.email}{order.phone ? ` · ${order.phone}` : ""}</p>
        </div>
        {order.customerNote && (
          <div className="rounded-sm border border-line p-6">
            <p className="mb-2 font-semibold">Je opmerking</p>
            <p className="whitespace-pre-line text-stone">{order.customerNote}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ k, v, muted }: { k: string; v: string; muted?: boolean }) {
  return (
    <div className={`flex justify-between ${muted ? "text-xs text-stone" : ""}`}>
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

function Address({ a }: { a: OrderView["order"]["shippingAddress"] }) {
  return (
    <address className="not-italic leading-relaxed text-stone">
      {a.firstName} {a.lastName}
      <br />
      {a.company && (<>{a.company}<br /></>)}
      {a.street} {a.houseNumber}
      <br />
      {a.postalCode} {a.city}
      <br />
      {COUNTRY[a.country] ?? a.country}
    </address>
  );
}
