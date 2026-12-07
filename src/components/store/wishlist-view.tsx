"use client";

import Image from "next/image";
import Link from "@/i18n/link";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/money";
import { IconHeart, IconTrash } from "../icons";
import { useShop } from "./shop-state";
import { QuickAdd } from "./product-actions";
import { useT } from "@/i18n/client";

type Item = { id: number; slug: string; name: string; image: string | null; imageAlt: string; price: number | null; packageSize: string | null; purchasable: boolean; inStock: boolean; shortDescription: string | null };

export function WishlistView() {
  const t = useT();
  const { wishlist, toggleWishlist, ready, isLoggedIn } = useShop();
  const [items, setItems] = useState<Item[] | null>(null);
  const key = wishlist.join(",");
  useEffect(() => {
    if (!ready) return;
    if (!key) return setItems([]);
    fetch(`/api/products?ids=${key}`)
      .then((r) => r.json())
      .then((d: { products: Item[] }) => setItems(d.products))
      .catch(() => setItems([]));
  }, [key, ready]);

  if (items === null)
    return (
      <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton aspect-[4/5] rounded-sm" />)}
      </div>
    );
  if (items.length === 0)
    return (
      <div className="rounded-sm border border-dashed border-line px-6 py-20 text-center">
        <span className="mx-auto mb-6 inline-flex h-16 w-16 items-center justify-center rounded-full bg-ivory text-red"><IconHeart size={28} /></span>
        <p className="font-display text-3xl">{t("pages.wishlistEmptyTitle")}</p>
        <p className="mt-2 text-stone">{t("pages.wishlistEmptyText")}</p>
        <Link href="/producten" className="btn btn-primary mt-8">{t("pages.discoverProducts")}</Link>
      </div>
    );
  return (
    <>
      {!isLoggedIn && (
        <p className="mb-8 rounded-sm bg-ivory p-4 text-sm">
          {t("pages.wishlistLocalNote")} <Link href="/account/inloggen?next=/verlanglijst" className="link-red">{t("pages.wishlistLogIn")}</Link> {t("pages.wishlistLocalNoteAfter")}
        </p>
      )}
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        {items.map((p) => (
          <li key={p.id} className="flex flex-col">
            <div className="relative">
              <Link href={`/product/${p.slug}`} className="relative block aspect-[4/5] overflow-hidden rounded-sm bg-ivory">
                {p.image && <Image quality={85} src={p.image} alt={p.imageAlt} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-contain p-[9%]" />}
              </Link>
              <button type="button" onClick={() => toggleWishlist(p.id)} className="absolute right-2.5 top-2.5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-stone shadow-sm hover:text-red" aria-label={t("pages.wishlistRemove", { name: p.name })}>
                <IconTrash size={18} />
              </button>
            </div>
            <Link href={`/product/${p.slug}`} className="mt-4 font-display text-xl hover:text-red">{p.name}</Link>
            <p className="mb-4 text-sm text-stone">{p.price != null ? formatPrice(p.price) : t("common.priceTba")}{p.packageSize ? ` · ${p.packageSize}` : ""}</p>
            <div className="mt-auto">
              <QuickAdd product={{ productId: p.id, name: p.name, slug: p.slug, image: p.image, unitPrice: p.price ?? 0, packageSize: p.packageSize }} disabled={!p.purchasable} reason={p.price == null ? t("common.priceTba") : t("common.soldOut")} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
