import Image from "next/image";
import type { OrderView } from "@/lib/order-view";
import { ORDER_STATUS_LABELS } from "@/lib/orders";
import { formatPrice } from "@/lib/money";
import { getT } from "@/i18n/server";

const COUNTRY_CODES = ["NL", "BE", "DE", "LU", "FR", "AT"];

/** Admin shows the Dutch ORDER_STATUS_LABELS; the storefront passes a localized `label` (t(`order.status_${status}`)). */
export function StatusBadge({ status, label }: { status: keyof typeof ORDER_STATUS_LABELS; label?: string }) {
  const tone =
    status === "paid" || status === "processing" || status === "shipped" || status === "delivered"
      ? "bg-success/10 text-success"
      : status === "cancelled" || status === "refunded"
        ? "bg-stone/15 text-stone"
        : "bg-red/10 text-red";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{label ?? ORDER_STATUS_LABELS[status]}</span>;
}

const STEPS = ["paid", "processing", "shipped", "delivered"] as const;

export async function OrderProgress({ status }: { status: string }) {
  if (!STEPS.includes(status as (typeof STEPS)[number])) return null;
  const idx = STEPS.indexOf(status as (typeof STEPS)[number]);
  const t = await getT();
  const labels = STEPS.map((s) => t(`order.status_${s}`));
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label={t("order.progressLabel")}>
      {labels.map((l, i) => (
        <li key={l} className="text-center text-xs">
          <span className={`mb-2 block h-1.5 rounded-full ${i <= idx ? "bg-red" : "bg-line"}`} />
          <span className={i <= idx ? "font-semibold text-ink" : "text-stone"} aria-current={i === idx ? "step" : undefined}>{l}</span>
        </li>
      ))}
    </ol>
  );
}

export async function OrderDetails({ view }: { view: OrderView }) {
  const { order, items } = view;
  const t = await getT();
  const country = (c: string) => (COUNTRY_CODES.includes(c) ? t(`checkout.country${c}`) : c);
  const s = order.shippingAddress;
  const b = order.billingAddress;
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <ul className="divide-y divide-line border-y border-line">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-4 py-4">
              <span className="relative h-16 w-14 flex-none rounded-sm bg-ivory">
                {i.image && <Image src={i.image} alt="" aria-hidden fill sizes="56px" className="object-contain p-1" />}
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
          <Row k={t("cart.subtotal")} v={formatPrice(order.subtotal)} />
          {order.discountTotal > 0 && <Row k={`${t("cart.discount")}${order.discountCode ? ` (${order.discountCode})` : ""}`} v={`− ${formatPrice(order.discountTotal)}`} />}
          <Row k={`${t("cart.shipping")}${order.shippingMethodName ? ` · ${order.shippingMethodName}` : ""}`} v={order.shippingTotal ? formatPrice(order.shippingTotal) : t("cart.free")} />
          <div className="flex items-baseline justify-between border-t border-line pt-3">
            <dt className="font-bold">{t("cart.total")}</dt>
            <dd className="font-display text-2xl">{formatPrice(order.total)}</dd>
          </div>
          <Row k={t("order.vatIncluded")} v={formatPrice(order.vatTotal)} muted />
        </dl>
      </div>
      <div className="space-y-6 text-sm lg:col-span-5">
        <div className="rounded-sm bg-ivory p-6">
          <p className="mb-2 font-semibold">{t("checkout.shippingAddress")}</p>
          <Address a={s} countryName={country(s.country)} />
          {order.trackingCode && (
            <p className="mt-4">
              <span className="font-semibold">{t("order.trackTrace")} </span>
              {order.trackingUrl ? (
                <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className="link-underline">{order.trackingCode}</a>
              ) : (
                order.trackingCode
              )}
            </p>
          )}
        </div>
        <div className="rounded-sm bg-ivory p-6">
          <p className="mb-2 font-semibold">{t("checkout.billingAddress")}</p>
          <Address a={b} countryName={country(b.country)} />
          <p className="mt-4 text-stone">{order.email}{order.phone ? ` · ${order.phone}` : ""}</p>
        </div>
        {order.customerNote && (
          <div className="rounded-sm border border-line p-6">
            <p className="mb-2 font-semibold">{t("order.yourNote")}</p>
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

function Address({ a, countryName }: { a: OrderView["order"]["shippingAddress"]; countryName: string }) {
  return (
    <address className="not-italic leading-relaxed text-stone">
      {a.firstName} {a.lastName}
      <br />
      {a.company && (<>{a.company}<br /></>)}
      {a.street} {a.houseNumber}
      <br />
      {a.postalCode} {a.city}
      <br />
      {countryName}
    </address>
  );
}
