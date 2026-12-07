/**
 * Tiny client-side analytics helper (GA4 / Google Ads via gtag.js and/or Google Tag Manager).
 *
 * - `track(event, params)` never throws and does nothing on the server or when no tag is configured.
 * - Events fired before the cookie-consent component has initialised are held in memory (max 50) and
 *   sent once the visitor's consent is known: sent when analytics/marketing is granted and a tag is
 *   configured, dropped otherwise. Nothing is sent before consent.
 * - With GTM, ecommerce events are pushed to `dataLayer` in the GA4 ecommerce format
 *   (`{ event, ecommerce: { … } }`, preceded by `{ ecommerce: null }`).
 */

export type TrackParams = Record<string, unknown>;

export type TrackItem = {
  item_id: string;
  item_name: string;
  item_category?: string;
  item_variant?: string;
  item_list_name?: string;
  index?: number;
  /** Unit price in euros (only when known). */
  price?: number;
  quantity?: number;
};

/** Runtime tag configuration, set by the consent component (`configureTracking`). */
export type TrackingConfig = {
  /** gtag.js is loaded (GA4 and/or Google Ads). */
  gtag: boolean;
  /** Google Tag Manager container is loaded. */
  gtm: boolean;
  /** "AW-XXXX/label" for the purchase conversion; only set with marketing consent. */
  adsSendTo?: string;
};

type Pending = { event: string; params: TrackParams; onSent?: () => void };
type TrackState = { cfg?: TrackingConfig | null; queue: Pending[] };

type TrackWindow = {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  __omTrack?: TrackState;
};

export const ECOMMERCE_EVENTS = new Set([
  "view_item",
  "view_item_list",
  "select_item",
  "add_to_cart",
  "remove_from_cart",
  "view_cart",
  "begin_checkout",
  "add_shipping_info",
  "add_payment_info",
  "purchase",
]);

const MAX_QUEUE = 50;

function win(): TrackWindow | null {
  return typeof window === "undefined" ? null : (window as unknown as TrackWindow);
}

function state(w: TrackWindow): TrackState {
  if (!w.__omTrack) w.__omTrack = { queue: [] };
  return w.__omTrack;
}

function dispatch(w: TrackWindow, cfg: TrackingConfig, p: Pending): boolean {
  let sent = false;
  if (cfg.gtag && typeof w.gtag === "function") {
    w.gtag("event", p.event, p.params);
    if (p.event === "purchase" && cfg.adsSendTo) {
      const { value, currency, transaction_id } = p.params;
      w.gtag("event", "conversion", { send_to: cfg.adsSendTo, value, currency, transaction_id });
    }
    sent = true;
  }
  if (cfg.gtm && Array.isArray(w.dataLayer)) {
    if (ECOMMERCE_EVENTS.has(p.event)) {
      w.dataLayer.push({ ecommerce: null });
      w.dataLayer.push({ event: p.event, ecommerce: p.params });
    } else {
      w.dataLayer.push({ event: p.event, ...p.params });
    }
    sent = true;
  }
  if (sent) p.onSent?.();
  return sent;
}

/**
 * Sends an analytics event. Returns "sent", "queued" (consent not yet known) or "skipped".
 * `onSent` runs only when the event was actually handed to a tag.
 */
export function track(event: string, params: TrackParams = {}, opts: { onSent?: () => void } = {}): "sent" | "queued" | "skipped" {
  try {
    const w = win();
    if (!w || !event) return "skipped";
    const st = state(w);
    const p: Pending = { event, params, onSent: opts.onSent };
    if (st.cfg === undefined) {
      if (st.queue.length >= MAX_QUEUE) return "skipped";
      st.queue.push(p);
      return "queued";
    }
    if (!st.cfg) return "skipped";
    return dispatch(w, st.cfg, p) ? "sent" : "skipped";
  } catch {
    return "skipped";
  }
}

/** Called by the consent component: `null` = tracking off (queue dropped); a config = flush the queue. */
export function configureTracking(cfg: TrackingConfig | null) {
  try {
    const w = win();
    if (!w) return;
    const st = state(w);
    st.cfg = cfg && (cfg.gtag || cfg.gtm) ? cfg : null;
    const queued = st.queue.splice(0);
    if (st.cfg) for (const p of queued) dispatch(w, st.cfg, p);
  } catch {
    /* never break the page for analytics */
  }
}

/** Cents → euros with 2 decimals (GA4 expects currency units). */
export const euros = (cents: number) => Math.round(cents) / 100;

/** Builds a GA4 item. `priceCents` is omitted when unknown. */
export function toItem(p: {
  sku?: string | null;
  slug?: string | null;
  id?: number | string | null;
  name: string;
  category?: string | null;
  variant?: string | null;
  priceCents?: number | null;
  quantity?: number;
  listName?: string;
  index?: number;
}): TrackItem {
  const item: TrackItem = { item_id: String(p.sku || p.slug || p.id || p.name), item_name: p.name };
  if (p.category) item.item_category = p.category;
  if (p.variant) item.item_variant = p.variant;
  if (p.listName) item.item_list_name = p.listName;
  if (p.index != null) item.index = p.index;
  if (p.priceCents != null && Number.isFinite(p.priceCents)) item.price = euros(p.priceCents);
  if (p.quantity != null) item.quantity = p.quantity;
  return item;
}

/** Sum of price × quantity of items that have a known price, in euros. */
export function itemsValue(items: TrackItem[]): number {
  return Math.round(items.reduce((s, i) => s + (i.price ?? 0) * 100 * (i.quantity ?? 1), 0)) / 100;
}
