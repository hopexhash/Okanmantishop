"use client";

import { useRef } from "react";
import { OkanMascot, type MascotHandle, type MascotPose } from "@/components/mascot/okan-mascot";
import type { ActionName } from "@/components/mascot/actions";
import { PACKS } from "@/components/mascot/rig";

const POSES: MascotPose[] = ["idle", "sit", "walk", "present", "rest"];
const ACTIONS: ActionName[] = ["enter", "wave", "point", "jump", "look", "celebrate", "ok", "lift", "peekIn", "glanceLeft"];

export function MascotLab() {
  const refs = useRef<(MascotHandle | null)[]>([]);
  return (
    <main className="min-h-screen bg-paper p-10">
      <div className="mb-8 flex flex-wrap gap-2">
        {ACTIONS.map((a) => (
          <button key={a} className="btn btn-outline btn-sm" data-action={a} onClick={() => refs.current.forEach((r) => r?.play(a))}>{a}</button>
        ))}
      </div>
      <div className="grid grid-cols-5 gap-10">
        {POSES.map((p, i) => (
          <div key={p} className="flex flex-col items-center gap-4">
            <div className={`flex h-72 w-full items-end justify-center ${p === "sit" ? "" : ""}`}>
              {p === "sit" ? (
                <div className="relative h-24 w-full bg-red">
                  <div className="absolute left-1/2 top-0 -translate-x-1/2" style={{ transform: "translate(-50%, -78.8%)" }}>
                    <OkanMascot ref={(r) => { refs.current[i] = r; }} pose="sit" size="12rem" eager />
                  </div>
                </div>
              ) : (
                <OkanMascot ref={(r) => { refs.current[i] = r; }} pose={p} size="12rem" eager product={p === "present" ? PACKS["kayseri-mantisi"] : undefined} interactive />
              )}
            </div>
            <p className="font-bold">{p}</p>
          </div>
        ))}
      </div>
      <div className="mt-16 flex items-end gap-10 bg-ink p-10">
        <OkanMascot pose="present" size="16rem" eager product={PACKS["patatesli-hingel"]} className="om-on-dark" />
        <OkanMascot pose="idle" size="10rem" eager flip bubble="Merhaba!" intro={["enter", "wave"]} />
      </div>
    </main>
  );
}
