"use client";

import { useEffect, useRef, useState } from "react";
import type { Quote } from "@/lib/checkout";
import { useShop } from "./shop-state";

export type QuoteOpts = { country?: string; postalCode?: string; discountCode?: string | null; shippingMethodId?: number | null };

/** Fetches an authoritative quote (database prices, stock, shipping, VAT) for the current cart. */
export function useQuote(opts: QuoteOpts = {}, enabled = true) {
  const { cart, ready, replaceCart } = useShop();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(false);
  const reqId = useRef(0);
  const key = JSON.stringify({ items: cart.map((c) => [c.productId, c.variantId ?? null, c.quantity]), opts });

  useEffect(() => {
    if (!ready || !enabled) return;
    const id = ++reqId.current;
    setLoading(true);
    const t = setTimeout(() => {
      fetch("/api/cart/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })), ...opts }),
      })
        .then((r) => r.json())
        .then((q: Quote) => {
          if (id !== reqId.current) return;
          setQuote(q);
          // Reconcile local cart with server truth (removed items, capped quantities, current prices).
          const next = cart
            .filter((c) => q.lines.some((l) => l.productId === c.productId && (l.variantId ?? null) === (c.variantId ?? null)))
            .map((c) => {
              const l = q.lines.find((x) => x.productId === c.productId && (x.variantId ?? null) === (c.variantId ?? null))!;
              return { ...c, quantity: l.quantity, unitPrice: l.unitPrice, name: l.name, image: l.image, slug: l.slug };
            });
          const changed = next.length !== cart.length || next.some((n, i) => n.quantity !== cart[i]?.quantity || n.unitPrice !== cart[i]?.unitPrice);
          if (changed) replaceCart(next);
        })
        .catch(() => {})
        .finally(() => id === reqId.current && setLoading(false));
    }, 120);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ready, enabled]);

  return { quote, loading };
}
