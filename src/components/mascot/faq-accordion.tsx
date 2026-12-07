"use client";

import Link from "@/i18n/link";

import { useEffect, useRef } from "react";
import { OkanMascot, type MascotHandle } from "./okan-mascot";
import { useT } from "@/i18n/client";

/**
 * FAQ: accordion items; the mascot beside the introduction reacts when a question opens and waves
 * goodbye when the visitor reaches the end of the list.
 */
export function FaqAccordion({ items }: { items: { title: string; html: string }[] }) {
  const t = useT();
  const m = useRef<MascotHandle>(null);
  const bye = useRef<MascotHandle>(null);
  const reacts = ["ok", "jump", "look", "ok"] as const;
  const n = useRef(0);

  useEffect(() => {
    const onToggle = (e: Event) => {
      const d = e.target as HTMLDetailsElement;
      if (d.open) m.current?.play(reacts[n.current++ % reacts.length]);
    };
    const list = document.getElementById("faq-list");
    list?.addEventListener("toggle", onToggle, true);
    return () => list?.removeEventListener("toggle", onToggle, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_15rem] lg:gap-14">
      <div id="faq-list" className="divide-y divide-line border-y border-line">
        {items.map((it, i) => (
          <details key={i} className="group py-1" open={i === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-xl marker:hidden sm:text-2xl [&::-webkit-details-marker]:hidden">
              {it.title}
              <span aria-hidden className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-full border border-line text-red transition-transform duration-300 group-open:rotate-45">+</span>
            </summary>
            <div className="prose-okan pb-6" dangerouslySetInnerHTML={{ __html: it.html }} />
          </details>
        ))}
      </div>
      <aside className="order-first flex items-end justify-center lg:order-none lg:sticky lg:top-32 lg:block lg:self-start">
        <OkanMascot ref={m} size="clamp(8rem, 14vw, 14rem)" hiddenUntilIntro intro={["enter", "wave"]} bubble={t("mascot.askAway")} bubbleSide="left" ambient={["look", "ok"]} ambientEvery={[12000, 20000]} interactive />
      </aside>
      <div className="flex items-center gap-4 lg:col-span-2">
        <OkanMascot ref={bye} size="6rem" hiddenUntilIntro intro={["enter", "wave"]} interactive />
        <p className="text-stone">
          {t("mascot.faqMissingBefore")} <Link href="/contact" className="link-red font-semibold">{t("mascot.faqContactLink")}</Link>{t("mascot.faqMissingAfter")}
        </p>
      </div>
    </div>
  );
}
