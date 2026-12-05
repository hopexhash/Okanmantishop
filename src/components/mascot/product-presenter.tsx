"use client";

import { OkanMascot } from "./okan-mascot";
import { PACKS } from "./rig";

/**
 * Product page: the mascot proudly presents the REAL pack of this product. Gestures differ per
 * product so each page feels individual; products without a pack image get a pointing mascot.
 */
export function ProductPresenter({ slug, name, subtitle }: { slug: string; name: string; subtitle: string | null }) {
  const pack = PACKS[slug];
  const variant = [...slug].reduce((a, c) => a + c.charCodeAt(0), 0) % 2;
  return (
    <div className="relative mt-8 flex items-end gap-4 rounded-t-[3rem] rounded-b-sm bg-ivory px-5 pt-8 sm:gap-7 sm:px-8">
      <div className="relative flex-none pb-3 pl-[clamp(3.6rem,13vw,5.6rem)]">
        {pack ? (
          <OkanMascot
            pose="present"
            product={pack}
            productAlt={`Verpakking ${name}`}
            size="clamp(7rem, 26vw, 9.5rem)"
            hiddenUntilIntro
            intro={variant ? ["enter", "jump", "lift"] : ["enter", "lift", "ok"]}
            ambient={variant ? ["ok", "look", "lift"] : ["lift", "waveR", "ok"]}
            ambientEvery={[8000, 14000]}
            interactive
          />
        ) : (
          <OkanMascot size="clamp(6rem, 22vw, 8rem)" hiddenUntilIntro intro={["enter", "point"]} ambient={["point", "look", "wave"]} interactive />
        )}
      </div>
      <div className="pb-7">
        <p className="eyebrow">Okan presenteert</p>
        <p className="mt-2 font-display text-2xl leading-tight">{name}</p>
        {subtitle && <p className="mt-1 text-sm text-stone">{subtitle}</p>}
      </div>
    </div>
  );
}
