import Image from "next/image";
import Link from "next/link";
import type { ProductCardData } from "@/lib/catalog";
import { formatPrice } from "@/lib/money";
import { effectiveUnitPrice } from "@/lib/pricing";
import { IconSnow, IconStar } from "../icons";
import { QuickAdd, WishlistButton } from "./product-actions";

export function formatWeight(g: number | null | undefined) {
  if (!g) return null;
  return g >= 1000 ? `${(g / 1000).toLocaleString("nl-NL")} kg` : `${g} g`;
}

export function ProductCard({ p, priority, index = 0 }: { p: ProductCardData; priority?: boolean; index?: number }) {
  const unit = effectiveUnitPrice(p);
  const onSale = unit != null && p.price != null && unit < p.price;
  const size = p.packageSize || formatWeight(p.weightGrams);
  return (
    <article className="group relative flex flex-col" suppressHydrationWarning data-reveal data-product-card style={{ ["--reveal-delay" as string]: `${(index % 4) * 80}ms` }}>
      <div className="relative overflow-hidden rounded-sm bg-ivory">
        <Link href={`/product/${p.slug}`} className="relative block aspect-[4/5]" aria-label={p.name} tabIndex={-1}>
          {p.image ? (
            <>
              <Image
                src={p.image}
                alt={p.imageAlt}
                fill
                priority={priority}
                sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw"
                className={`object-contain p-[9%] transition-[opacity,transform] duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04] ${p.hoverImage ? "group-hover:opacity-0" : ""}`}
              />
              {p.hoverImage && (
                <Image quality={85} src={p.hoverImage} alt="" fill sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw" className="scale-105 object-cover opacity-0 transition-[opacity,transform] duration-700 ease-[var(--ease-out-soft)] group-hover:scale-100 group-hover:opacity-100" />
              )}
            </>
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-sm text-stone">Afbeelding volgt</span>
          )}
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {onSale && <span className="badge badge-red">Actie</span>}
          {p.isBestseller && <span className="badge badge-paper">Bestseller</span>}
          {!p.inStock && <span className="badge badge-ink">Uitverkocht</span>}
        </div>
        <WishlistButton productId={p.id} name={p.name} className="absolute right-2.5 top-2.5" />
        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-300 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 max-lg:hidden">
          <QuickAdd product={{ productId: p.id, name: p.name, slug: p.slug, image: p.image, unitPrice: unit ?? 0, packageSize: size }} disabled={!p.purchasable} reason={p.price == null ? "Prijs volgt" : !p.inStock ? "Uitverkocht" : undefined} />
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <div className="mb-1 flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-stone">
          {p.categoryName && <span>{p.categoryName}</span>}
          {p.temperature === "frozen" && (
            <span className="inline-flex items-center gap-1" title="Diepvriesproduct">
              <IconSnow size={12} /> Diepvries
            </span>
          )}
        </div>
        <h3 className="font-display text-[1.45rem] leading-[1.1]">
          <Link href={`/product/${p.slug}`} className="transition-colors after:absolute after:inset-0 after:content-[''] hover:text-red">
            {p.name}
          </Link>
        </h3>
        {p.shortDescription && <p className="mt-1.5 line-clamp-2 text-[0.9rem] text-stone">{p.shortDescription}</p>}
        {p.rating && (
          <p className="mt-2 flex items-center gap-1 text-xs text-stone" aria-label={`Beoordeeld met ${p.rating.average} van 5 (${p.rating.count} reviews)`}>
            <IconStar size={14} className="text-red" /> {p.rating.average.toLocaleString("nl-NL")} ({p.rating.count})
          </p>
        )}
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            {unit != null ? (
              <p className="flex items-baseline gap-2">
                <span className={`text-lg font-bold ${onSale ? "text-red" : ""}`}>{formatPrice(unit)}</span>
                {onSale && <s className="text-sm text-stone">{formatPrice(p.price)}</s>}
              </p>
            ) : (
              <p className="text-sm font-semibold text-stone">Prijs volgt binnenkort</p>
            )}
            <p className="text-xs text-stone">
              {size ? `${size} · ` : ""}
              {p.inStock ? (p.lowStock ? "Nog maar enkele op voorraad" : "Op voorraad") : "Tijdelijk uitverkocht"}
            </p>
          </div>
          <div className="relative z-10 lg:hidden">
            <QuickAdd compact product={{ productId: p.id, name: p.name, slug: p.slug, image: p.image, unitPrice: unit ?? 0, packageSize: size }} disabled={!p.purchasable} />
          </div>
        </div>
      </div>
    </article>
  );
}
