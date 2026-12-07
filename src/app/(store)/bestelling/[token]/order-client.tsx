"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useShop } from "@/components/store/shop-state";
import { track, type TrackParams } from "@/lib/track";

/**
 * Clears the local cart once payment is verified, polls while the payment is still being confirmed, and
 * sends the GA4 purchase (+ Google Ads conversion) once per order: `purchase` is only passed by the server
 * for verified paid orders; a localStorage key per order number prevents duplicates on reload/revisit.
 */
export function OrderClient({ paid, poll, purchase }: { paid: boolean; poll: boolean; purchase?: (TrackParams & { transaction_id: string }) | null }) {
  const { clearCart, ready } = useShop();
  const router = useRouter();
  const cleared = useRef(false);
  useEffect(() => {
    if (paid && ready && !cleared.current) {
      cleared.current = true;
      clearCart();
      sessionStorage.removeItem("om_discount");
    }
  }, [paid, ready, clearCart]);
  const purchaseSent = useRef(false);
  useEffect(() => {
    if (!paid || !purchase || purchaseSent.current) return;
    purchaseSent.current = true;
    const key = `om_purchase_${purchase.transaction_id}`;
    try {
      if (localStorage.getItem(key)) return;
    } catch {
      return;
    }
    track("purchase", purchase, {
      onSent: () => {
        try {
          localStorage.setItem(key, String(Date.now()));
        } catch {}
      },
    });
  }, [paid, purchase]);
  useEffect(() => {
    if (!poll) return;
    let n = 0;
    const t = setInterval(() => {
      if (++n > 20) return clearInterval(t);
      router.refresh();
    }, 4000);
    return () => clearInterval(t);
  }, [poll, router]);
  return null;
}
