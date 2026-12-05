"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useShop } from "@/components/store/shop-state";

/** Clears the local cart once payment is verified, and polls while the payment is still being confirmed. */
export function OrderClient({ paid, poll }: { paid: boolean; poll: boolean }) {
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
