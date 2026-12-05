/**
 * One-shot mascot actions, played with the Web Animations API on individual rig parts.
 *
 * Looping "base poses" (idle, sit, walk, present, rest) live in mascot.css; actions temporarily
 * override a part's transform while they run and hand control back to the loop when they finish.
 * Only transform and opacity are animated, so everything stays on the compositor.
 *
 * Add a new action by adding an entry to ACTIONS: it receives the rig parts and returns animations.
 */
export type RigParts = {
  root: HTMLElement;
  rig: HTMLElement;
  upper: HTMLElement;
  armL: HTMLElement;
  armR: HTMLElement;
  legL: HTMLElement;
  legR: HTMLElement;
  lid: HTMLElement;
  shadow: HTMLElement;
  fx: HTMLElement;
  product: HTMLElement | null;
};

export type ActionName =
  | "enter"
  | "exit"
  | "wave"
  | "point"
  | "jump"
  | "land"
  | "look"
  | "celebrate"
  | "peekIn"
  | "peekOut"
  | "glanceLeft"
  | "glanceRight"
  | "ok"
  | "blink"
  | "lift"
  | "wake"
  | "crouch"
  | "air"
  | "turn"
  | "waveR";

const BACK = "cubic-bezier(.34,1.56,.64,1)";
const SOFT = "cubic-bezier(.22,1,.36,1)";
const INOUT = "cubic-bezier(.65,0,.35,1)";

const rot = (deg: number) => `rotate(${deg}deg)`;

/** Builds keyframes from [value, offset?, easing?] tuples. */
function kf(values: [string, number?, string?][], prop: "transform" | "opacity" = "transform"): Keyframe[] {
  return values.map(([v, offset, easing]) => ({ [prop]: v, ...(offset != null ? { offset } : {}), ...(easing ? { easing } : {}) }));
}

type Def = (p: RigParts) => { el: HTMLElement | null; frames: Keyframe[]; opts: KeyframeAnimationOptions }[];

const ACTIONS: Record<ActionName, Def> = {
  enter: (p) => [
    {
      el: p.rig,
      frames: [
        { transform: "translateY(18%) scale(.35)", opacity: 0 },
        { transform: "translateY(-5%) scale(1.04,.97)", opacity: 1, offset: 0.62, easing: SOFT },
        { transform: "translateY(0) scale(.99,1.01)", offset: 0.85 },
        { transform: "none", opacity: 1 },
      ],
      opts: { duration: 760, easing: BACK, fill: "backwards" },
    },
    { el: p.shadow, frames: kf([["scale(.2)"], ["scale(1.05)", 0.62], ["none"]]), opts: { duration: 760, easing: SOFT } },
  ],
  exit: (p) => [
    { el: p.rig, frames: [{ transform: "none", opacity: 1 }, { transform: "translateY(-4%) scale(1.02,.98)", offset: 0.25 }, { transform: "translateY(16%) scale(.3)", opacity: 0 }], opts: { duration: 480, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" } },
  ],
  wave: (p) => [
    {
      el: p.armL,
      frames: kf([[rot(0)], [rot(110), 0.17, SOFT], [rot(94), 0.31, INOUT], [rot(114), 0.45, INOUT], [rot(95), 0.59, INOUT], [rot(112), 0.73, INOUT], [rot(108), 0.82, INOUT], [rot(0), 1]]),
      opts: { duration: 2200, easing: INOUT },
    },
    { el: p.upper, frames: kf([[rot(0)], [rot(-2.5), 0.2], [rot(-3), 0.75], [rot(0), 1]]), opts: { duration: 2200, easing: INOUT } },
  ],
  point: (p) => [
    { el: p.armL, frames: kf([[rot(0)], [rot(66), 0.22, BACK], [rot(60), 0.5, INOUT], [rot(66), 0.78, INOUT], [rot(0), 1]]), opts: { duration: 1900, easing: INOUT } },
    { el: p.upper, frames: kf([[rot(0)], [rot(-4), 0.25], [rot(-4), 0.8], [rot(0), 1]]), opts: { duration: 1900, easing: INOUT } },
  ],
  jump: (p) => [
    {
      el: p.rig,
      frames: kf([
        ["none"],
        ["translateY(0) scale(1.07,.9)", 0.2, "cubic-bezier(.3,0,.2,1)"],
        ["translateY(-34%) scale(.95,1.05)", 0.5, "cubic-bezier(.4,0,.8,.6)"],
        ["translateY(0) scale(1.09,.88)", 0.78, SOFT],
        ["translateY(0) scale(.98,1.02)", 0.9],
        ["none"],
      ]),
      opts: { duration: 980 },
    },
    { el: p.legL, frames: kf([[rot(0)], [rot(4), 0.2], [rot(-18), 0.5], [rot(5), 0.78], [rot(0)]]), opts: { duration: 980 } },
    { el: p.legR, frames: kf([[rot(0)], [rot(-4), 0.2], [rot(16), 0.5], [rot(-5), 0.78], [rot(0)]]), opts: { duration: 980 } },
    { el: p.armL, frames: kf([[rot(0)], [rot(-12), 0.2], [rot(42), 0.5], [rot(-6), 0.8], [rot(0)]]), opts: { duration: 980 } },
    { el: p.armR, frames: kf([[rot(0)], [rot(6), 0.2], [rot(28), 0.5], [rot(-4), 0.8], [rot(0)]]), opts: { duration: 980 } },
    { el: p.shadow, frames: kf([["none"], ["scale(1.1)", 0.2], ["scale(.5)", 0.5], ["scale(1.15)", 0.78], ["none"]]), opts: { duration: 980 } },
  ],
  land: (p) => [
    { el: p.rig, frames: kf([["translateY(0) scale(1.12,.84)"], ["translateY(-3%) scale(.96,1.04)", 0.45, SOFT], ["none"]]), opts: { duration: 520 } },
    { el: p.shadow, frames: kf([["scale(1.25)"], ["none"]]), opts: { duration: 520, easing: SOFT } },
  ],
  look: (p) => [
    { el: p.upper, frames: kf([[rot(0)], [rot(-7), 0.22], [rot(-7), 0.42], [rot(6), 0.66], [rot(6), 0.84], [rot(0)]]), opts: { duration: 2300, easing: INOUT } },
    { el: p.lid, frames: kf([["scaleY(0)"], ["scaleY(0)", 0.5], ["scaleY(1)", 0.54], ["scaleY(0)", 0.58], ["scaleY(0)"]]), opts: { duration: 2300 } },
  ],
  celebrate: (p) => {
    burst(p.fx);
    return [
      {
        el: p.rig,
        frames: kf([
          ["none"],
          ["scale(1.07,.9)", 0.1],
          ["translateY(-30%) scale(.96,1.05)", 0.3, "cubic-bezier(.4,0,.8,.6)"],
          ["translateY(0) scale(1.08,.9)", 0.5, SOFT],
          ["translateY(-22%) scale(.97,1.04)", 0.7, "cubic-bezier(.4,0,.8,.6)"],
          ["translateY(0) scale(1.06,.92)", 0.88, SOFT],
          ["none"],
        ]),
        opts: { duration: 1500 },
      },
      { el: p.armL, frames: kf([[rot(0)], [rot(125), 0.22, BACK], [rot(105), 0.45], [rot(128), 0.68], [rot(112), 0.85], [rot(0)]]), opts: { duration: 1500, easing: INOUT } },
      { el: p.armR, frames: kf([[rot(0)], [rot(38), 0.22, BACK], [rot(24), 0.45], [rot(40), 0.68], [rot(28), 0.85], [rot(0)]]), opts: { duration: 1500, easing: INOUT } },
      { el: p.legL, frames: kf([[rot(0)], [rot(-14), 0.3], [rot(2), 0.5], [rot(-12), 0.7], [rot(0)]]), opts: { duration: 1500 } },
      { el: p.legR, frames: kf([[rot(0)], [rot(14), 0.3], [rot(-2), 0.5], [rot(12), 0.7], [rot(0)]]), opts: { duration: 1500 } },
      { el: p.shadow, frames: kf([["none"], ["scale(.55)", 0.3], ["scale(1.1)", 0.5], ["scale(.65)", 0.7], ["none"]]), opts: { duration: 1500 } },
    ];
  },
  peekIn: (p) => [
    { el: p.rig, frames: [{ transform: "translateY(82%)", opacity: 1 }, { transform: "translateY(-3%)", offset: 0.72, easing: SOFT }, { transform: "none", opacity: 1 }], opts: { duration: 900, easing: "cubic-bezier(.3,0,.2,1)", fill: "backwards" } },
  ],
  peekOut: (p) => [
    { el: p.rig, frames: kf([["none"], ["translateY(-4%)", 0.25, SOFT], ["translateY(84%)"]]), opts: { duration: 650, easing: "cubic-bezier(.55,0,.75,.2)", fill: "forwards" } },
  ],
  glanceLeft: (p) => [{ el: p.upper, frames: kf([[rot(0)], [rot(-6), 0.3, SOFT], [rot(-6), 0.75], [rot(0)]]), opts: { duration: 1300, easing: INOUT } }],
  glanceRight: (p) => [{ el: p.upper, frames: kf([[rot(0)], [rot(6), 0.3, SOFT], [rot(6), 0.75], [rot(0)]]), opts: { duration: 1300, easing: INOUT } }],
  ok: (p) => [
    { el: p.armR, frames: kf([[rot(0)], [rot(14), 0.25, BACK], [rot(6), 0.45], [rot(12), 0.62], [rot(0)]]), opts: { duration: 1100, easing: INOUT } },
    { el: p.upper, frames: kf([[rot(0)], [rot(3), 0.3], [rot(0)]]), opts: { duration: 1100, easing: INOUT } },
  ],
  blink: (p) => [{ el: p.lid, frames: kf([["scaleY(0)"], ["scaleY(1)", 0.5], ["scaleY(0)"]]), opts: { duration: 170 } }],
  lift: (p) => [
    { el: p.product, frames: kf([["none"], ["translateY(-9%) rotate(4deg) scale(1.05)", 0.35, BACK], ["translateY(-7%) rotate(3deg) scale(1.05)", 0.7], ["none"]]), opts: { duration: 1600, easing: INOUT } },
    { el: p.armL, frames: kf([[rot(0)], [rot(-8), 0.35, BACK], [rot(-6), 0.7], [rot(0)]]), opts: { duration: 1600, easing: INOUT } },
    { el: p.upper, frames: kf([[rot(0)], [rot(-3), 0.35], [rot(-2), 0.7], [rot(0)]]), opts: { duration: 1600, easing: INOUT } },
  ],
  /** Anticipation before a travelling jump (the scene moves the mascot through the air). */
  crouch: (p) => [
    { el: p.rig, frames: kf([["none"], ["scale(1.08,.88)", 0.7, SOFT], ["scale(1.08,.88)"]]), opts: { duration: 260, fill: "forwards" } },
    { el: p.armL, frames: kf([[rot(0)], [rot(-14)]]), opts: { duration: 260, fill: "forwards", easing: SOFT } },
  ],
  /** Limbs while airborne during a travelling jump (duration matches HOP_MS in scenes). */
  air: (p) => [
    { el: p.rig, frames: kf([["scale(.95,1.06)"], ["scale(.98,1.02)", 0.5], ["scale(1.02,.98)"]]), opts: { duration: 820 } },
    { el: p.legL, frames: kf([[rot(0)], [rot(-20), 0.4, SOFT], [rot(6)]]), opts: { duration: 820 } },
    { el: p.legR, frames: kf([[rot(0)], [rot(18), 0.4, SOFT], [rot(-6)]]), opts: { duration: 820 } },
    { el: p.armL, frames: kf([[rot(-14)], [rot(48), 0.4, SOFT], [rot(10)]]), opts: { duration: 820 } },
    { el: p.armR, frames: kf([[rot(0)], [rot(30), 0.4, SOFT], [rot(0)]]), opts: { duration: 820 } },
    { el: p.shadow, frames: kf([["scale(.3)"], ["scale(.3)"]], "transform").map((f) => ({ ...f, opacity: 0 })), opts: { duration: 820 } },
  ],
  /** Quick three-quarter turn towards the visitor. */
  turn: (p) => [
    { el: p.rig, frames: kf([["none"], ["scaleX(.86) translateY(-2%)", 0.45, INOUT], ["scaleX(1.03)", 0.75, SOFT], ["none"]]), opts: { duration: 620 } },
  ],
  /** Wave with the OK hand (used while the other hand holds a pack). */
  waveR: (p) => [
    { el: p.armR, frames: kf([[rot(0)], [rot(48), 0.2, BACK], [rot(34), 0.36, INOUT], [rot(52), 0.52, INOUT], [rot(34), 0.68, INOUT], [rot(48), 0.82, INOUT], [rot(0)]]), opts: { duration: 2000, easing: INOUT } },
    { el: p.upper, frames: kf([[rot(0)], [rot(2.5), 0.25], [rot(2.5), 0.8], [rot(0)]]), opts: { duration: 2000, easing: INOUT } },
  ],
  wake: (p) => [
    { el: p.upper, frames: kf([["none"], ["translateY(-3%) rotate(4deg)", 0.4, BACK], ["none"]]), opts: { duration: 900, easing: INOUT } },
  ],
};

/** Plays an action; resolves when every part animation has finished (or was cancelled). */
export function playAction(name: ActionName, parts: RigParts): Promise<void> {
  const defs = ACTIONS[name]?.(parts) ?? [];
  const anims = defs.filter((d) => d.el).map((d) => d.el!.animate(d.frames, { fill: "none", ...d.opts }));
  return Promise.all(anims.map((a) => a.finished.catch(() => undefined))).then(() => undefined);
}

/** Small celebratory burst of brand-coloured mantı confetti (red, sand, white), removed afterwards. */
function burst(layer: HTMLElement) {
  const colors = ["var(--color-red)", "var(--color-sand)", "#fff", "var(--color-red)"];
  const w = layer.clientWidth || 120;
  for (let i = 0; i < 12; i++) {
    const s = document.createElement("span");
    s.className = "om-confetti";
    s.style.background = colors[i % colors.length];
    layer.appendChild(s);
    const angle = -Math.PI / 2 + (i / 11 - 0.5) * Math.PI * 1.25;
    const dist = (0.45 + Math.random() * 0.35) * w;
    const dx = Math.round(Math.cos(angle) * dist);
    const dy = Math.round(Math.sin(angle) * dist);
    s.animate(
      [
        { transform: "translate(-50%,-50%) scale(.2) rotate(0deg)", opacity: 0 },
        { transform: `translate(calc(-50% + ${Math.round(dx * 0.7)}px), calc(-50% + ${Math.round(dy * 0.7)}px)) scale(1) rotate(${120 + i * 20}deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + Math.round(w * 0.25)}px)) scale(.6) rotate(${260 + i * 25}deg)`, opacity: 0 },
      ],
      { duration: 1100 + Math.random() * 300, delay: 120 + i * 18, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" },
    ).finished.finally(() => s.remove());
  }
}
