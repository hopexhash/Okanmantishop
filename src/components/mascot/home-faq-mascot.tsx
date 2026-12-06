"use client";

import { useEffect, useRef } from "react";
import { OkanMascot, type MascotHandle } from "./okan-mascot";
import { SEAT_LINE } from "./rig";

/** Sits on the top edge of the homepage FAQ list and reacts when a question is opened. */
export function HomeFaqMascot({ listId, size = "clamp(4.5rem, 16vw, 6rem)" }: { listId: string; size?: string }) {
  const m = useRef<MascotHandle>(null);
  useEffect(() => {
    const reacts = ["pinch", "jump", "look", "wave"] as const;
    let n = 0;
    const list = document.getElementById(listId);
    const onToggle = (e: Event) => {
      if ((e.target as HTMLDetailsElement).open) m.current?.play(reacts[n++ % reacts.length]);
    };
    list?.addEventListener("toggle", onToggle, true);
    return () => list?.removeEventListener("toggle", onToggle, true);
  }, [listId]);
  return (
    <div className="absolute bottom-full right-4 z-10" style={{ marginBottom: `calc(${size} * ${-(1 - SEAT_LINE)})` }}>
      <OkanMascot ref={m} pose="sit" size={size} hiddenUntilIntro intro={["enter", "wave"]} bubble="Vraag maar!" bubbleSide="left" ambient={["look", "pinch"]} ambientEvery={[12000, 20000]} interactive />
    </div>
  );
}
