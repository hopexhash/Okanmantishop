"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { IconChevron, IconClose, IconPlus } from "../icons";
import { useT } from "@/i18n/client";

type Img = { url: string; alt: string };

export function ProductGallery({ images, name }: { images: Img[]; name: string }) {
  const t = useT();
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [lightbox, setLightbox] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const list = images.length ? images : [{ url: "", alt: name }];
  const isPack = (u: string) => /\.png$/i.test(u);

  const go = useCallback((n: number) => setI((n + list.length) % list.length), [list.length]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") go(i + 1);
      if (e.key === "ArrowLeft") go(i - 1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox, i, go]);

  // Mobile swipe: sync index with scroll position
  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const n = Math.round(el.scrollLeft / el.clientWidth);
    if (n !== i) setI(n);
  };

  return (
    <div className="lg:sticky lg:top-28">
      {/* Mobile: swipe carousel */}
      <div className="relative -mx-[clamp(1.15rem,4vw,3rem)] lg:hidden">
        <div ref={scroller} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto">
          {list.map((img, n) => (
            <button key={n} type="button" onClick={() => { setI(n); setLightbox(true); }} className="relative aspect-square w-full flex-none snap-center bg-ivory" aria-label={t("product.enlargeImage", { n: n + 1 })}>
              {img.url && <Image quality={85} src={img.url} alt={img.alt || name} fill loading={n === 0 ? "eager" : "lazy"} fetchPriority={n === 0 ? "high" : undefined} sizes="(min-width:1024px) 16px, 100vw" className={isPack(img.url) ? "object-contain p-8" : "object-cover"} />}
            </button>
          ))}
        </div>
        {list.length > 1 && (
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5" aria-hidden>
            {list.map((_, n) => (
              <span key={n} className={`h-1.5 rounded-full transition-all ${n === i ? "w-6 bg-red" : "w-1.5 bg-ink/25"}`} />
            ))}
          </div>
        )}
      </div>

      {/* Desktop: thumbnails + zoom */}
      <div className="hidden gap-4 lg:grid lg:grid-cols-[5rem_1fr]">
        <ul className="no-scrollbar flex max-h-[38rem] flex-col gap-3 overflow-y-auto" aria-label={t("product.productImages")}>
          {list.map((img, n) => (
            <li key={n}>
              <button
                type="button"
                onClick={() => setI(n)}
                aria-label={t("product.showImage", { n: n + 1 })}
                aria-current={n === i}
                className={`relative block aspect-[4/5] w-full overflow-hidden rounded-sm bg-ivory ring-offset-2 ring-offset-paper transition ${n === i ? "ring-[1.5px] ring-red" : "opacity-70 hover:opacity-100"}`}
              >
                {img.url && <Image src={img.url} alt="" aria-hidden fill sizes="80px" className={isPack(img.url) ? "object-contain p-1" : "object-cover"} />}
              </button>
            </li>
          ))}
        </ul>
        <div
          className="group relative aspect-[4/5] cursor-zoom-in overflow-hidden rounded-sm bg-ivory"
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
          }}
          onMouseLeave={() => setZoom(null)}
          onClick={() => setLightbox(true)}
        >
          {list[i].url && (
            <Image
              key={list[i].url}
              src={list[i].url}
              alt={list[i].alt || name}
              fill
              loading="eager"
              fetchPriority="high"
              // Hidden below lg (the mobile slider shows there): a tiny candidate keeps phones from downloading it.
              sizes="(min-width:1280px) 44vw, (min-width:1024px) 50vw, 16px"
              quality={85}
              className={`animate-fade-in transition-transform duration-200 ${isPack(list[i].url) ? "object-contain p-[8%]" : "object-cover"}`}
              style={zoom ? { transform: "scale(1.9)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            />
          )}
          <span className="pointer-events-none absolute bottom-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 opacity-0 shadow transition-opacity group-hover:opacity-100" aria-hidden>
            <IconPlus size={18} />
          </span>
          {list.length > 1 && (
            <>
              <button type="button" onClick={(e) => { e.stopPropagation(); go(i - 1); }} className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 rotate-180 items-center justify-center rounded-full bg-white/90 opacity-0 shadow transition-opacity group-hover:opacity-100" aria-label={t("product.prevImage")}><IconChevron size={18} /></button>
              <button type="button" onClick={(e) => { e.stopPropagation(); go(i + 1); }} className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 opacity-0 shadow transition-opacity group-hover:opacity-100" aria-label={t("product.nextImage")}><IconChevron size={18} /></button>
            </>
          )}
        </div>
      </div>

      {lightbox && (
        <div role="dialog" aria-modal="true" aria-label={t("product.imagesOf", { name })} className="fixed inset-0 z-[80] flex animate-fade-in items-center justify-center bg-ink/95 p-4">
          <button type="button" onClick={() => setLightbox(false)} className="absolute right-4 top-4 inline-flex h-12 w-12 items-center justify-center text-white" aria-label={t("product.close")}><IconClose size={26} /></button>
          {list.length > 1 && (
            <>
              <button type="button" onClick={() => go(i - 1)} className="absolute left-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 rotate-180 items-center justify-center text-white sm:left-6" aria-label={t("product.previous")}><IconChevron size={28} /></button>
              <button type="button" onClick={() => go(i + 1)} className="absolute right-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center text-white sm:right-6" aria-label={t("product.next")}><IconChevron size={28} /></button>
            </>
          )}
          <div className="relative h-[80vh] w-full max-w-4xl">
            {list[i].url && <Image src={list[i].url} alt={list[i].alt || name} fill sizes="90vw" quality={85} className="object-contain" />}
          </div>
          <p className="absolute bottom-5 text-sm text-white/70">{i + 1} / {list.length}</p>
        </div>
      )}
    </div>
  );
}
