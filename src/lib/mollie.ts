import "server-only";

/**
 * Minimal Mollie Payments API v2 client (REST, no SDK dependency).
 * Docs: https://docs.mollie.com/reference/payments-api
 *
 * Security model: Mollie webhooks only POST a payment id. We NEVER trust the request body
 * for status; we always fetch the payment from Mollie with our secret API key.
 */
const API_BASE = () => (process.env.MOLLIE_API_BASE ?? "https://api.mollie.com/v2").replace(/\/+$/, "");

export function isMollieConfigured(): boolean {
  return /^(live|test)_[A-Za-z0-9]{20,}$/.test(process.env.MOLLIE_API_KEY ?? "");
}

export function mollieMode(): "live" | "test" | null {
  const k = process.env.MOLLIE_API_KEY ?? "";
  return k.startsWith("live_") ? "live" : k.startsWith("test_") ? "test" : null;
}

export type MolliePayment = {
  id: string;
  status: "open" | "canceled" | "pending" | "authorized" | "expired" | "failed" | "paid";
  amount: { value: string; currency: string };
  amountRefunded?: { value: string; currency: string };
  method?: string | null;
  metadata?: { orderId?: number; orderNumber?: string } | null;
  _links: { checkout?: { href: string } };
};

export class MollieError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!isMollieConfigured()) throw new MollieError("Mollie is niet geconfigureerd (MOLLIE_API_KEY ontbreekt).", 0);
  const res = await fetch(API_BASE() + path, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.MOLLIE_API_KEY}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new MollieError((body as { detail?: string }).detail ?? `Mollie API error ${res.status}`, res.status);
  return body as T;
}

export const centsToMollie = (cents: number) => (cents / 100).toFixed(2);
export const mollieToCents = (v: string | undefined) => (v ? Math.round(parseFloat(v) * 100) : 0);

export function createPayment(p: {
  amountCents: number;
  description: string;
  redirectUrl: string;
  webhookUrl?: string;
  orderId: number;
  orderNumber: string;
  locale?: string;
}) {
  return call<MolliePayment>("/payments", {
    method: "POST",
    headers: { "Idempotency-Key": `order-${p.orderId}-${p.amountCents}` },
    body: JSON.stringify({
      amount: { currency: "EUR", value: centsToMollie(p.amountCents) },
      description: p.description,
      redirectUrl: p.redirectUrl,
      webhookUrl: p.webhookUrl,
      locale: p.locale ?? "nl_NL",
      metadata: { orderId: p.orderId, orderNumber: p.orderNumber },
    }),
  });
}

export function getPayment(id: string) {
  if (!/^tr_[A-Za-z0-9]+$/.test(id)) throw new MollieError("Ongeldig betaal-ID", 400);
  return call<MolliePayment>(`/payments/${id}`);
}

export function createRefund(paymentId: string, amountCents: number, description: string) {
  return call<{ id: string; status: string }>(`/payments/${paymentId}/refunds`, {
    method: "POST",
    body: JSON.stringify({ amount: { currency: "EUR", value: centsToMollie(amountCents) }, description }),
  });
}
