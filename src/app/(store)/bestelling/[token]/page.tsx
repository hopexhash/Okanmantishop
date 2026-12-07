import type { Metadata } from "next";
import Link from "next/link";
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

export const metadata: Metadata = { title: "Je bestelling", robots: { index: false, follow: false } };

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
  const settings = await getSettings();
  const { order, payment } = view;
  const paid = ["paid", "processing", "shipped", "delivered"].includes(order.status);
  const awaiting = order.status === "awaiting_payment" || order.status === "pending";
  const canRetry = awaiting && payment?.status === "open" && payment.checkoutUrl;

  return (
    <div className="container-x max-w-6xl pb-10 pt-10">
      <OrderClient paid={paid} poll={awaiting} />
      <div className="mb-12 text-center">
        {paid ? (
          <>
            <div className="mx-auto mb-4 flex justify-center pl-12">
              <CelebratingMascot size="11rem" product={view.items.map((i) => PACKS[slugify(i.name)]).find(Boolean) ?? DEFAULT_PACK} />
            </div>
            <p className="eyebrow justify-center">Bedankt voor je bestelling</p>
            <h1 className="display-md mt-3">Je betaling is ontvangen</h1>
            <p className="mx-auto mt-4 max-w-xl text-stone">
              We hebben je bestelling <strong className="text-ink">{order.number}</strong> goed ontvangen. Je ontvangt een bevestiging per e-mail op {order.email}.
            </p>
          </>
        ) : awaiting ? (
          <>
            <p className="eyebrow justify-center">Bestelling {order.number}</p>
            <h1 className="display-md mt-3">We wachten op je betaling</h1>
            <p className="mx-auto mt-4 max-w-xl text-stone" aria-live="polite">
              Zodra Mollie je betaling heeft bevestigd, wordt deze pagina automatisch bijgewerkt. Dit duurt meestal enkele seconden.
            </p>
            {canRetry && <a href={payment.checkoutUrl!} className="btn btn-primary mt-8">Betaling afronden</a>}
          </>
        ) : order.status === "cancelled" ? (
          <>
            <p className="eyebrow justify-center">Bestelling {order.number}</p>
            <h1 className="display-md mt-3">Deze bestelling is geannuleerd</h1>
            <p className="mx-auto mt-4 max-w-xl text-stone">
              {payment && ["failed", "canceled", "expired"].includes(payment.status)
                ? "De betaling is niet voltooid, er is niets afgeschreven. Je producten staan nog in je winkelwagen."
                : "Neem contact met ons op als je vragen hebt over deze bestelling."}
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <Link href="/winkelwagen" className="btn btn-primary">Naar winkelwagen</Link>
              <Link href="/contact" className="btn btn-outline">Contact</Link>
            </div>
          </>
        ) : (
          <>
            <p className="eyebrow justify-center">Bestelling {order.number}</p>
            <h1 className="display-md mt-3">Je bestelling</h1>
          </>
        )}
      </div>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="font-display text-2xl">Bestelling {order.number}</p>
          <p className="text-sm text-stone">Geplaatst op {order.createdAt.toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" })}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>
      {paid && <div className="mb-10"><OrderProgress status={order.status} /></div>}
      <OrderDetails view={view} />
      <p className="mt-12 text-center text-sm text-stone">
        Vragen over je bestelling? Mail naar <a href={`mailto:${settings.business.email}`} className="link-underline">{settings.business.email}</a> en vermeld je bestelnummer.
      </p>
    </div>
  );
}
