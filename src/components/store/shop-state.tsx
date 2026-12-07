"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { euros, toItem, track } from "@/lib/track";

/**
 * Client shopping state: cart, wishlist and recently-viewed, persisted in localStorage.
 * Prices kept here are display hints only — the server recalculates everything from the
 * database for quotes and at checkout.
 */
export type CartItem = {
  productId: number;
  variantId?: number | null;
  quantity: number;
  name: string;
  slug: string;
  image: string | null;
  unitPrice: number;
  packageSize?: string | null;
};

type ShopState = {
  ready: boolean;
  cart: CartItem[];
  cartCount: number;
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number, opts?: { openDrawer?: boolean; category?: string | null }) => void;
  setQuantity: (productId: number, variantId: number | null | undefined, quantity: number) => void;
  removeFromCart: (productId: number, variantId?: number | null) => void;
  replaceCart: (items: CartItem[]) => void;
  clearCart: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  lastAdded: { name: string; at: number } | null;
  wishlist: number[];
  toggleWishlist: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;
  recentlyViewed: number[];
  trackViewed: (productId: number) => void;
  isLoggedIn: boolean;
};

const Ctx = createContext<ShopState | null>(null);
const K = { cart: "om_cart_v1", wish: "om_wishlist_v1", recent: "om_recent_v1" };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
const sameLine = (a: { productId: number; variantId?: number | null }, pid: number, vid?: number | null) =>
  a.productId === pid && (a.variantId ?? null) === (vid ?? null);

/** GA4 add_to_cart / remove_from_cart for a cart line (only user actions; never server reconciliation). */
function trackCartChange(event: "add_to_cart" | "remove_from_cart", line: Omit<CartItem, "quantity">, quantity: number, category?: string | null) {
  if (quantity <= 0) return;
  const item = toItem({ slug: line.slug, id: line.productId, name: line.name, variant: line.packageSize, category, priceCents: line.unitPrice, quantity });
  track(event, { currency: "EUR", value: euros(line.unitPrice * quantity), items: [item] });
}

export function ShopStateProvider({ children, isLoggedIn }: { children: ReactNode; isLoggedIn: boolean }) {
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [recentlyViewed, setRecent] = useState<number[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<ShopState["lastAdded"]>(null);
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cartRef = useRef<CartItem[]>([]);
  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);

  useEffect(() => {
    setCart(read<CartItem[]>(K.cart, []).filter((i) => i && i.productId && i.quantity > 0));
    setWishlist(read<number[]>(K.wish, []));
    setRecent(read<number[]>(K.recent, []));
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === K.cart) setCart(read(K.cart, []));
      if (e.key === K.wish) setWishlist(read(K.wish, []));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Logged-in customers: merge wishlist with the server once, then keep it in sync.
  // Logged-in customers on a new device: restore the saved server cart when the local cart is empty.
  useEffect(() => {
    if (!ready || !isLoggedIn || read<CartItem[]>(K.cart, []).length) return;
    fetch("/api/cart/sync")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { items?: CartItem[] } | null) => d?.items?.length && setCart((prev) => (prev.length ? prev : d.items!)))
      .catch(() => {});
  }, [ready, isLoggedIn]);

  useEffect(() => {
    if (!ready || !isLoggedIn) return;
    fetch("/api/wishlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ merge: read<number[]>(K.wish, []) }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { items?: number[] } | null) => d?.items && setWishlist(d.items))
      .catch(() => {});
  }, [ready, isLoggedIn]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(K.cart, JSON.stringify(cart));
    // Persist cart server-side for logged-in users (cross-device + abandoned-cart overview).
    if (isLoggedIn) {
      if (syncTimer.current) clearTimeout(syncTimer.current);
      syncTimer.current = setTimeout(() => {
        fetch("/api/cart/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: cart.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })) }),
        }).catch(() => {});
      }, 800);
    }
  }, [cart, ready, isLoggedIn]);
  useEffect(() => void (ready && localStorage.setItem(K.wish, JSON.stringify(wishlist))), [wishlist, ready]);
  useEffect(() => void (ready && localStorage.setItem(K.recent, JSON.stringify(recentlyViewed))), [recentlyViewed, ready]);

  const addToCart = useCallback<ShopState["addToCart"]>((item, quantity = 1, opts = {}) => {
    setCart((prev) => {
      const existing = prev.find((l) => sameLine(l, item.productId, item.variantId));
      if (existing)
        return prev.map((l) => (sameLine(l, item.productId, item.variantId) ? { ...l, ...item, quantity: Math.min(99, l.quantity + quantity) } : l));
      return [...prev, { ...item, quantity: Math.min(99, quantity) }];
    });
    setLastAdded({ name: item.name, at: Date.now() });
    trackCartChange("add_to_cart", item, Math.min(99, quantity), opts.category);
    if (opts.openDrawer !== false) setDrawerOpen(true);
  }, []);

  const setQuantity = useCallback<ShopState["setQuantity"]>((pid, vid, q) => {
    const line = cartRef.current.find((l) => sameLine(l, pid, vid));
    if (line) {
      const delta = Math.min(99, Math.max(0, q)) - line.quantity;
      if (delta) trackCartChange(delta > 0 ? "add_to_cart" : "remove_from_cart", line, Math.abs(delta));
    }
    setCart((prev) =>
      q <= 0 ? prev.filter((l) => !sameLine(l, pid, vid)) : prev.map((l) => (sameLine(l, pid, vid) ? { ...l, quantity: Math.min(99, q) } : l)),
    );
  }, []);
  const removeFromCart = useCallback((pid: number, vid?: number | null) => {
    const line = cartRef.current.find((l) => sameLine(l, pid, vid));
    if (line) trackCartChange("remove_from_cart", line, line.quantity);
    setCart((prev) => prev.filter((l) => !sameLine(l, pid, vid)));
  }, []);
  const replaceCart = useCallback((items: CartItem[]) => setCart(items), []);
  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (pid: number) => {
      setWishlist((prev) => {
        const has = prev.includes(pid);
        if (isLoggedIn) fetch("/api/wishlist", { method: has ? "DELETE" : "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: pid }) }).catch(() => {});
        return has ? prev.filter((x) => x !== pid) : [pid, ...prev];
      });
    },
    [isLoggedIn],
  );
  const trackViewed = useCallback((pid: number) => setRecent((prev) => [pid, ...prev.filter((x) => x !== pid)].slice(0, 12)), []);

  const value = useMemo<ShopState>(
    () => ({
      ready,
      cart,
      cartCount: cart.reduce((s, l) => s + l.quantity, 0),
      addToCart,
      setQuantity,
      removeFromCart,
      replaceCart,
      clearCart,
      drawerOpen,
      setDrawerOpen,
      lastAdded,
      wishlist,
      toggleWishlist,
      isWishlisted: (pid) => wishlist.includes(pid),
      recentlyViewed,
      trackViewed,
      isLoggedIn,
    }),
    [ready, cart, addToCart, setQuantity, removeFromCart, replaceCart, clearCart, drawerOpen, lastAdded, wishlist, toggleWishlist, recentlyViewed, trackViewed, isLoggedIn],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useShop(): ShopState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useShop must be used within ShopStateProvider");
  return v;
}
