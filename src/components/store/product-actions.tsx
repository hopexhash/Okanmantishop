"use client";

import { useState } from "react";
import { IconBag, IconCheck, IconHeart, IconPlus } from "../icons";
import { useShop, type CartItem } from "./shop-state";
import { useT } from "@/i18n/client";

export function WishlistButton({ productId, name, className = "relative", variant = "icon" }: { productId: number; name: string; className?: string; variant?: "icon" | "full" }) {
  const t = useT();
  const { isWishlisted, toggleWishlist, ready } = useShop();
  const on = ready && isWishlisted(productId);
  const [pop, setPop] = useState(false);
  const click = () => {
    toggleWishlist(productId);
    setPop(true);
    setTimeout(() => setPop(false), 450);
  };
  if (variant === "full") {
    return (
      <button type="button" onClick={click} aria-pressed={on} className={`btn btn-outline ${className}`}>
        <IconHeart size={18} filled={on} className={`${on ? "text-red" : ""} ${pop ? "animate-pop" : ""}`} />
        {on ? t("product.onWishlist") : t("product.wishlist")}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={click}
      aria-pressed={on}
      aria-label={on ? t("product.wishlistRemoveAria", { name }) : t("product.wishlistAddAria", { name })}
      className={`z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition-colors hover:text-red ${on ? "text-red" : ""} ${className}`}
    >
      <IconHeart size={19} filled={on} className={pop ? "animate-pop" : ""} />
    </button>
  );
}

export function QuickAdd({
  product,
  disabled,
  reason,
  compact,
  category,
}: {
  product: Omit<CartItem, "quantity">;
  /** Category name, only used for analytics. */
  category?: string | null;
  disabled?: boolean;
  reason?: string;
  compact?: boolean;
}) {
  const t = useT();
  const { addToCart } = useShop();
  const [added, setAdded] = useState(false);
  const add = () => {
    addToCart(product, 1, { category });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };
  if (compact) {
    return (
      <button
        type="button"
        onClick={add}
        disabled={disabled}
        aria-label={disabled ? t("product.notOrderableAria", { name: product.name }) : t("product.addToCartAria", { name: product.name })}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-red text-white transition-colors hover:bg-ink disabled:bg-sand disabled:text-stone"
      >
        {added ? <IconCheck size={18} /> : <IconPlus size={18} />}
      </button>
    );
  }
  return (
    <button type="button" onClick={add} disabled={disabled} className="btn btn-primary btn-block btn-sm relative z-10 disabled:bg-ink/70! disabled:opacity-100!">
      {disabled ? reason ?? t("product.notAvailable") : added ? (<><IconCheck size={16} /> {t("product.added")}</>) : (<><IconBag size={16} /> {t("product.addToCart")}</>)}
    </button>
  );
}
