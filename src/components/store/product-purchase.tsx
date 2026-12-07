"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { formatPrice } from "@/lib/money";
import { IconBag, IconCheck } from "../icons";
import { QuantityStepper } from "./quantity";
import { useShop } from "./shop-state";
import { WishlistButton } from "./product-actions";
import { useT } from "@/i18n/client";
import { euros, toItem, track } from "@/lib/track";

type Variant = { id: number; name: string; unitPrice: number | null; regularPrice: number | null; stock: number; };

export function ProductPurchase({
  product,
}: {
  product: {
    id: number;
    slug: string;
    name: string;
    sku?: string | null;
    category?: string | null;
    image: string | null;
    unitPrice: number | null;
    regularPrice: number | null;
    packageSize: string | null;
    trackStock: boolean;
    stock: number;
    variants: Variant[];
  };
}) {
  const t = useT();
  const { addToCart, trackViewed } = useShop();
  const [variantId, setVariantId] = useState<number | null>(product.variants[0]?.id ?? null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [showSticky, setShowSticky] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => trackViewed(product.id), [product.id, trackViewed]);
  // GA4 view_item once per product view (price only when known).
  const viewTracked = useRef<number | null>(null);
  useEffect(() => {
    if (viewTracked.current === product.id) return;
    viewTracked.current = product.id;
    const price = product.unitPrice;
    track("view_item", {
      currency: "EUR",
      ...(price != null ? { value: euros(price) } : {}),
      items: [toItem({ sku: product.sku, slug: product.slug, name: product.name, category: product.category, priceCents: price, quantity: 1 })],
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);
  useEffect(() => {
    const el = buttonRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const v = product.variants.find((x) => x.id === variantId) ?? null;
  const unit = v ? v.unitPrice : product.unitPrice;
  const regular = v ? v.regularPrice : product.regularPrice;
  const stock = v ? v.stock : product.stock;
  const inStock = !product.trackStock || stock > 0;
  const max = product.trackStock ? Math.max(1, Math.min(99, stock)) : 99;
  const purchasable = unit != null && inStock;
  const onSale = unit != null && regular != null && unit < regular;

  const add = () => {
    if (!purchasable) return;
    addToCart(
      {
        productId: product.id,
        variantId: v?.id ?? null,
        name: v ? `${product.name} — ${v.name}` : product.name,
        slug: product.slug,
        image: product.image,
        unitPrice: unit!,
        packageSize: v?.name ?? product.packageSize,
      },
      qty,
      { category: product.category },
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const label = !purchasable ? (unit == null ? t("product.comingSoon") : t("product.temporarilySoldOut")) : added ? t("product.added") : t("product.addToCart");

  return (
    <div>
      <div className="flex items-baseline gap-3">
        {unit != null ? (
          <>
            <span className={`font-display text-4xl ${onSale ? "text-red" : ""}`}>{formatPrice(unit)}</span>
            {onSale && <s className="text-lg text-stone">{formatPrice(regular)}</s>}
            {onSale && regular && <span className="badge badge-red">−{Math.round(((regular - unit) / regular) * 100)}%</span>}
          </>
        ) : (
          <span className="font-display text-2xl text-stone">{t("product.priceComingSoon")}</span>
        )}
      </div>
      {unit != null && <p className="mt-1 text-xs text-stone">{t("product.vatNote")}</p>}

      {product.variants.length > 0 && (
        <fieldset className="mt-7">
          <legend className="mb-3 text-sm font-semibold">{t("product.packaging")}</legend>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((x) => (
              <label key={x.id} className={`cursor-pointer rounded-sm border px-4 py-2.5 text-sm font-semibold transition-colors ${x.id === variantId ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink"} ${x.stock <= 0 && product.trackStock ? "opacity-50" : ""}`}>
                <input type="radio" name="variant" value={x.id} checked={x.id === variantId} onChange={() => setVariantId(x.id)} className="sr-only" />
                {x.name}
                {x.unitPrice != null && <span className="ml-2 font-normal opacity-75">{formatPrice(x.unitPrice)}</span>}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <p className="mt-6 flex items-center gap-2 text-sm">
        <span className={`h-2 w-2 rounded-full ${inStock ? "bg-success" : "bg-stone"}`} aria-hidden />
        {inStock ? (product.trackStock && stock <= 5 ? t("product.stockLeft", { n: stock }) : t("product.inStock")) : t("product.temporarilySoldOut")}
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <QuantityStepper value={qty} onChange={setQty} max={max} />
        <button ref={buttonRef} type="button" onClick={add} disabled={!purchasable} className="btn btn-primary min-w-[12rem] flex-1">
          {added ? <IconCheck size={18} /> : <IconBag size={18} />} {label}
        </button>
      </div>
      <WishlistButton productId={product.id} name={product.name} variant="full" className="mt-3 w-full" />

      {/* Mobile sticky add-to-cart */}
      <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur-md transition-transform duration-300 lg:hidden ${showSticky ? "translate-y-0" : "translate-y-full"}`} style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }} aria-hidden={!showSticky} inert={!showSticky}>
        <div className="flex items-center gap-3">
          {product.image && (
            <span className="relative h-12 w-10 flex-none overflow-hidden rounded-sm bg-ivory">
              <Image src={product.image} alt="" aria-hidden fill sizes="40px" className="object-contain" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-lg leading-tight">{product.name}</p>
            <p className="text-sm text-stone">{unit != null ? formatPrice(unit) : t("product.priceComingShort")}</p>
          </div>
          <button type="button" onClick={add} disabled={!purchasable} tabIndex={showSticky ? 0 : -1} className="btn btn-primary btn-sm h-12">
            {added ? <IconCheck size={16} /> : <IconBag size={16} />} {purchasable ? (added ? t("product.added") : t("product.add")) : t("product.notAvailable")}
          </button>
        </div>
      </div>
    </div>
  );
}
