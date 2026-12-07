"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "@/i18n/link";
import { formatPrice } from "@/lib/money";
import { useShop } from "./shop-state";
import { useT } from "@/i18n/client";

type Item = { id: number; slug: string; name: string; image: string | null; price: number | null };

export function RecentlyViewed({ excludeId, title: titleProp }: { excludeId?: number; title?: string }) {
  const t = useT();
  const title = titleProp ?? t("pages.recentlyViewed");
  const { recentlyViewed, ready } = useShop();
  const [items, setItems] = useState<Item[]>([]);
  const ids = recentlyViewed.filter((id) => id !== excludeId).slice(0, 6);
  const key = ids.join(",");
  useEffect(() => {
    if (!ready || !key) return setItems([]);
    fetch(`/api/products?ids=${key}`)
      .then((r) => r.json())
      .then((d: { products: Item[] }) => setItems(d.products ?? []))
      .catch(() => {});
  }, [key, ready]);
  if (items.length === 0) return null;
  return (
    <section className="container-x py-14" aria-label={title}>
      <p className="eyebrow eyebrow-rule mb-6">{title}</p>
      <ul className="no-scrollbar -mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2">
        {items.map((p) => (
          <li key={p.id} className="w-40 flex-none snap-start sm:w-48">
            <Link href={`/product/${p.slug}`} className="group block">
              <span className="relative mb-3 block aspect-[4/5] overflow-hidden rounded-sm bg-ivory">
                {p.image && <Image quality={85} src={p.image} alt={p.name} fill sizes="192px" className="object-contain p-3 transition-transform duration-500 group-hover:scale-105" />}
              </span>
              <span className="block font-display text-lg leading-tight group-hover:text-red">{p.name}</span>
              <span className="text-sm text-stone">{p.price != null ? formatPrice(p.price) : t("common.priceTba")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
