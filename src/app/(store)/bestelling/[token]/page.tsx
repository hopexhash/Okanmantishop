import type { Metadata } from "next";
import { noindexRobots } from "@/lib/seo-meta";
import Link from "@/i18n/link";
import { notFound } from "next/navigation";
import { loadOrderView } from "@/lib/order-view";
import { syncPaymentFromProvider } from "@/lib/orders";
import { isMollieConfigured } from "@/lib/mollie";
import { getSettings } from "@/lib/settings";
import { OrderDetails, OrderProgress, StatusBadge } from "@/components/shared/order-details";
import { CelebratingMascot } from "@/components/mascot/scenes";
import { DEFAULT_PACK, PACKS } from "@/components/mascot/rig";
import { slugify } from "@/lib/text";
import { OrderClient } from "./order-client";
import { getIntlLocale, getT } from "@/i18n/server";
import { euros, toItem } from "@/lib/track";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("order.metaTitle"), robots: await noindexRobots(false) };
}

export default async function OrderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) notFound();
  let view = await loadOrderView({ token });
  if (!view) notFound();

  // Customer returned from Mollie: verify the real payment status with Mollie (never trust the redirect itself).
  if (view.order.status === "awaiting_payment" && view.payment && isMollieConfigured()) {
    try {
      await syncPaymentFromProvider(view.payment.providerPaymentId);
      view = (await loadOrderView({ token }))!;
    } catch (e) {
      console.error("[order page] payment sync failed", (e as Error).message);
    }
  }
  const [settings, t, intl] = await Promise.all([getSettings(), getT(), getIntlLocale()]);
  const { order, payment } = view;
  const paid = ["paid", "processing", "shipped", "delivered"].includes(order.status);
  const awaiting = order.status === "awaiting_payment" || order.status === "pending";
  const canRetry = awaiting && payment?.status === "open" && payment.checkoutUrl;
  // GA4 purchase / Google Ads conversion: only for orders the server verified as paid (Mollie webhook or API sync),
  // and only shortly after payment so re-opening an old order link later does not count again.
  const paidAt = order.paidAt ?? order.createdAt;
  const purchase =
    paid && Date.now() - paidAt.getTime() < 3 * 24 * 60 * 60 * 1000
      ? {
          transaction_id: order.number,
          value: euros(order.total),
          currency: "EUR",
          tax: euros(order.vatTotal),
          shipping: euros(order.shippingTotal),
          ...(order.discountCode ? { coupon: order.discountCode } : {}),
          items: view.items.map((i) => toItem({ sku: i.sku, id: i.productId, name: i.name, priceCents: i.unitPrice, quantity: i.quantity })),
        }
      : null;

  return (
    <div className="container-x container-tight max-w-6xl pb-10 pt-10">
      <OrderClient paid={paid} poll={awaiting} purchase={purchase} />
      <div className="mb-12 text-center">
        {paid ? (
          <>
            <div className="mx-auto mb-4 flex justify-center pl-12">
              <CelebratingMascot size="11rem" product={view.items.map((i) => PACKS[slugify(i.name)]).find(Boolean) ?? DEFAULT_PACK} />
            </div>
            <p className="eyebrow justify-center">{t("order.thanks")}</p>
            <h1 className="display-md mt-3">{t("order.paymentReceived")}</h1>
            <p className="mx-auto mt-4 max-w-xl text-stone">
              {t("order.receivedBefore")}<strong className="text-ink">{order.number}</strong>{t("order.receivedAfter", { email: order.email })}
            </p>
          </>
        ) : awaiting ? (
          <>
            <p className="eyebrow justify-center">{t("order.orderNumber", { number: order.number })}</p>
            <h1 className="display-md mt-3">{t("order.awaitingPayment")}</h1>
            <p className="mx-auto mt-4 max-w-xl text-stone" aria-live="polite">
              {t("order.awaitingText")}
            </p>
            {canRetry && <a href={payment.checkoutUrl!} className="btn btn-primary mt-8">{t("order.completePayment")}</a>}
          </>
        ) : order.status === "cancelled" ? (
          <>
            <p className="eyebrow justify-center">{t("order.orderNumber", { number: order.number })}</p>
            <h1 className="display-md mt-3">{t("order.cancelled")}</h1>
            <p className="mx-auto mt-4 max-w-xl text-stone">
              {payment && ["failed", "canceled", "expired"].includes(payment.status)
                ? t("order.paymentNotCompleted")
                : t("order.cancelledContact")}
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <Link href="/winkelwagen" className="btn btn-primary">{t("order.toCart")}</Link>
              <Link href="/contact" className="btn btn-outline">{t("order.contact")}</Link>
            </div>
          </>
        ) : (
          <>
            <p className="eyebrow justify-center">{t("order.orderNumber", { number: order.number })}</p>
            <h1 className="display-md mt-3">{t("order.yourOrder")}</h1>
          </>
        )}
      </div>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="font-display text-2xl">{t("order.orderNumber", { number: order.number })}</p>
          <p className="text-sm text-stone">{t("order.placedOn", { date: order.createdAt.toLocaleDateString(intl, { day: "numeric", month: "long", year: "numeric" }) })}</p>
        </div>
        <StatusBadge status={order.status} label={t(`order.status_${order.status}`)} />
      </div>
      {paid && <div className="mb-10"><OrderProgress status={order.status} /></div>}
      <OrderDetails view={view} />
      <p className="mt-12 text-center text-sm text-stone">
        {t("order.questionsBefore")}<a href={`mailto:${settings.business.email}`} className="link-underline">{settings.business.email}</a>{t("order.questionsAfter")}
      </p>
    </div>
  );
}
