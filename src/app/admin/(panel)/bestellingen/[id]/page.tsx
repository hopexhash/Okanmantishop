import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ne } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { formatPrice, centsToInput } from "@/lib/money";
import { MANUAL_TRANSITIONS, ORDER_STATUS_LABELS } from "@/lib/orders";
import { loadOrderView } from "@/lib/order-view";
import { isMollieConfigured } from "@/lib/mollie";
import { addOrderNote, changeOrderStatus, refreshPayment, refundOrder, resendConfirmation, saveTracking } from "@/app/admin/_actions/orders";
import { StatusBadge } from "@/components/shared/order-details";
import { ActionButton, AdminForm, Submit } from "@/components/admin/form";
import { Card, Checkbox, PageHeader, Pill, TextArea, TextField } from "@/components/admin/ui";

export const metadata = { title: "Bestelling" };

const COUNTRY: Record<string, string> = { NL: "Nederland", BE: "België", DE: "Duitsland", LU: "Luxemburg", FR: "Frankrijk" };

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const view = await loadOrderView({ id });
  if (!view) notFound();
  const { order: o, items, payments, events } = view;
  const authors = new Map((await db.select({ id: schema.users.id, email: schema.users.email }).from(schema.users).where(ne(schema.users.role, "customer"))).map((u) => [u.id, u.email]));
  const transitions = MANUAL_TRANSITIONS[o.status];
  const paidPayment = payments.find((p) => p.status === "paid" || p.status === "partially_refunded");
  const refundable = paidPayment ? paidPayment.amount - paidPayment.amountRefunded : 0;
  const isPaid = ["paid", "processing", "shipped", "delivered"].includes(o.status);

  return (
    <>
      <PageHeader
        title={`Bestelling ${o.number}`}
        back={{ href: "/admin/bestellingen", label: "Bestellingen" }}
        description={<>Geplaatst op {o.createdAt.toLocaleString("nl-NL", { dateStyle: "long", timeStyle: "short" })}{o.paidAt && <> · betaald op {o.paidAt.toLocaleString("nl-NL", { dateStyle: "long", timeStyle: "short" })}</>}</>}
        actions={<><StatusBadge status={o.status} /><a href={`/bestelling/${o.accessToken}`} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">Klantweergave ↗</a></>}
      />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card title="Producten">
            <ul className="divide-y divide-line">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 py-3">
                  <span className="relative h-12 w-12 flex-none overflow-hidden rounded-sm bg-ivory">{i.image && <Image src={i.image} alt="" fill sizes="48px" className="object-contain" />}</span>
                  <span className="flex-1">
                    {i.productId ? <Link href={`/admin/producten/${i.productId}`} className="font-semibold hover:text-red">{i.name}</Link> : <span className="font-semibold">{i.name}</span>}
                    <span className="block text-xs text-stone">{i.sku ? `SKU ${i.sku} · ` : ""}{i.vatRate}% btw</span>
                  </span>
                  <span className="text-sm">{i.quantity} × {formatPrice(i.unitPrice)}</span>
                  <span className="w-24 text-right font-semibold">{formatPrice(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
              <Row k="Subtotaal" v={formatPrice(o.subtotal)} />
              {o.discountTotal > 0 && <Row k={`Korting (${o.discountCode})`} v={`− ${formatPrice(o.discountTotal)}`} />}
              {o.discountCode && o.discountTotal === 0 && <Row k={`Kortingscode`} v={o.discountCode} />}
              <Row k={`Verzending (${o.shippingMethodName ?? "—"})`} v={formatPrice(o.shippingTotal)} />
              <Row k="Btw (inbegrepen)" v={formatPrice(o.vatTotal)} />
              <div className="flex justify-between pt-2 text-base font-bold"><dt>Totaal</dt><dd>{formatPrice(o.total)}</dd></div>
            </dl>
          </Card>

          <Card title="Betalingen" actions={payments.length > 0 && isMollieConfigured() ? <ActionButton action={refreshPayment} fields={{ orderId: o.id }} className="text-sm font-semibold link-underline">Status ophalen bij Mollie</ActionButton> : null}>
            {payments.length === 0 ? <p className="text-sm text-stone">Geen betalingen.</p> : (
              <table className="admin-table -mx-6 w-[calc(100%+3rem)]">
                <thead><tr><th>Mollie-ID</th><th>Methode</th><th>Status</th><th className="text-right">Bedrag</th><th className="text-right">Terugbetaald</th></tr></thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="font-mono text-xs">{p.providerPaymentId}</td>
                      <td>{p.method ?? "—"}</td>
                      <td><Pill tone={p.status === "paid" ? "good" : ["failed", "canceled", "expired"].includes(p.status) ? "bad" : "neutral"}>{p.status}</Pill></td>
                      <td className="text-right">{formatPrice(p.amount)}</td>
                      <td className="text-right">{p.amountRefunded ? formatPrice(p.amountRefunded) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {user.role === "admin" && paidPayment && refundable > 0 && (
              <details className="mt-5 rounded-sm border border-line p-4">
                <summary className="cursor-pointer text-sm font-semibold">Terugbetalen via Mollie</summary>
                <AdminForm action={refundOrder} className="mt-4 grid gap-4 sm:grid-cols-2">
                  <input type="hidden" name="orderId" value={o.id} />
                  <TextField label={`Bedrag (max. ${formatPrice(refundable)})`} name="amount" defaultValue={centsToInput(refundable)} inputMode="decimal" />
                  <TextField label="Reden (zichtbaar voor klant bij Mollie)" name="reason" placeholder="Bijv. product niet leverbaar" />
                  <div className="sm:col-span-2"><Checkbox label="Ik bevestig dat dit bedrag wordt teruggestort naar de klant." name="confirm" /></div>
                  <div className="sm:col-span-2"><Submit className="btn btn-primary btn-sm" pendingText="Bezig…">Terugbetaling uitvoeren</Submit></div>
                </AdminForm>
              </details>
            )}
          </Card>

          <Card title="Geschiedenis & notities">
            <AdminForm action={addOrderNote} resetOnSuccess className="mb-6 space-y-3">
              <input type="hidden" name="orderId" value={o.id} />
              <TextArea label="Notitie toevoegen" name="message" rows={2} />
              <div className="flex items-center justify-between gap-4">
                <Checkbox label="Zichtbaar voor klant" name="visible" />
                <Submit className="btn btn-dark btn-sm">Toevoegen</Submit>
              </div>
            </AdminForm>
            <ol className="space-y-3 border-l border-line pl-5">
              {[...events].reverse().map((e) => (
                <li key={e.id} className="relative text-sm">
                  <span className={`absolute -left-[1.45rem] top-1.5 h-2 w-2 rounded-full ${e.isInternal ? "bg-stone" : "bg-red"}`} />
                  <p>{e.message}</p>
                  <p className="text-xs text-stone">
                    {e.createdAt.toLocaleString("nl-NL", { dateStyle: "short", timeStyle: "short" })} · {e.type}
                    {e.authorId ? ` · ${authors.get(e.authorId) ?? "medewerker"}` : ""}
                    {!e.isInternal && " · zichtbaar voor klant"}
                  </p>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Status wijzigen" description={"\"Betaald\" wordt alleen automatisch gezet na bevestiging door Mollie."}>
            {transitions.length === 0 ? <p className="text-sm text-stone">Geen handmatige wijzigingen mogelijk vanuit {ORDER_STATUS_LABELS[o.status]}.</p> : (
              <AdminForm action={changeOrderStatus} className="space-y-4" confirm="Status wijzigen?">
                <input type="hidden" name="orderId" value={o.id} />
                <select name="status" className="field" aria-label="Nieuwe status">
                  {transitions.map((t) => <option key={t} value={t}>{ORDER_STATUS_LABELS[t]}</option>)}
                </select>
                <Checkbox label="Klant per e-mail informeren" name="notify" defaultChecked />
                {transitions.includes("cancelled") && isPaid && <p className="text-xs text-stone">Annuleren zet de voorraad terug maar betaalt níet automatisch terug; gebruik daarvoor &quot;Terugbetalen&quot;.</p>}
                <Submit className="btn btn-primary btn-sm">Wijzigen</Submit>
              </AdminForm>
            )}
          </Card>
          <Card title="Track & trace">
            <AdminForm action={saveTracking} className="space-y-4">
              <input type="hidden" name="orderId" value={o.id} />
              <TextField label="Trackingcode" name="trackingCode" defaultValue={o.trackingCode ?? ""} />
              <TextField label="Tracking-link" name="trackingUrl" defaultValue={o.trackingUrl ?? ""} placeholder="https://" />
              <Submit className="btn btn-dark btn-sm">Opslaan</Submit>
            </AdminForm>
          </Card>
          <Card title="Klant">
            <p className="text-sm">{o.email}<br />{o.phone}</p>
            {o.userId ? <Link href={`/admin/klanten/${o.userId}`} className="mt-2 inline-block text-sm font-semibold link-underline">Klantprofiel</Link> : <p className="mt-2 text-xs text-stone">Gastbestelling</p>}
            {o.customerNote && <div className="mt-4 rounded-sm bg-ivory p-3 text-sm"><p className="mb-1 font-semibold">Opmerking klant</p><p className="whitespace-pre-line">{o.customerNote}</p></div>}
            {isPaid && <div className="mt-4"><ActionButton action={resendConfirmation} fields={{ orderId: o.id }} className="text-sm font-semibold link-underline">Orderbevestiging opnieuw sturen</ActionButton></div>}
          </Card>
          <Card title="Bezorgadres"><Addr a={o.shippingAddress} /></Card>
          <Card title="Factuuradres"><Addr a={o.billingAddress} /></Card>
        </div>
      </div>
    </>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between"><dt className="text-stone">{k}</dt><dd>{v}</dd></div>;
}
function Addr({ a }: { a: typeof schema.orders.$inferSelect["shippingAddress"] }) {
  return (
    <address className="text-sm not-italic leading-relaxed">
      {a.firstName} {a.lastName}<br />{a.company && <>{a.company}<br /></>}{a.street} {a.houseNumber}<br />{a.postalCode} {a.city}<br />{COUNTRY[a.country] ?? a.country}
    </address>
  );
}
