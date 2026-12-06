/**
 * Mascot actions for the illustrated pose set (public/mascot/okan-*.webp).
 *
 * Movement comes from two things:
 *  - frame swaps between the hand-drawn poses (wave ↔ open hand = waving, wink + OK = the pinch)
 *  - motion of the whole figure (hops, squash & stretch, lean, peek), via the Web Animations API.
 * Only transform and opacity are animated. Add an action by adding an entry to ACTIONS.
 */
export type Frame = "wave" | "wave2" | "ok" | "pack" | "sleep";

export type RigParts = {
  root: HTMLElement;
  rig: HTMLElement;
  shadow: HTMLElement;
  fx: HTMLElement;
  /** Shows a pose frame; `null` returns to the pose's base frame. */
  frame: (f: Frame | null) => void;
  /** The base frame of the current pose (used to restore after gestures). */
  base: Frame;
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
  | "waveR"
  | "pinch";

const BACK = "cubic-bezier(.34,1.56,.64,1)";
const SOFT = "cubic-bezier(.22,1,.36,1)";
const INOUT = "cubic-bezier(.65,0,.35,1)";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Step = { frames: Keyframe[]; opts: KeyframeAnimationOptions; el?: "rig" | "shadow" };
type Def = { steps: Step[]; frames?: [number, Frame | null][] };

const kf = (vals: [string, number?, string?][]): Keyframe[] =>
  vals.map(([transform, offset, easing]) => ({ transform, ...(offset != null ? { offset } : {}), ...(easing ? { easing } : {}) }));

const hop = (h: string, d: number): Step[] => [
  {
    frames: kf([
      ["none"],
      ["translateY(0) scale(1.06,.92)", 0.18, "cubic-bezier(.3,0,.2,1)"],
      [`translateY(-${h}) scale(.96,1.05)`, 0.5, "cubic-bezier(.4,0,.8,.6)"],
      ["translateY(0) scale(1.08,.9)", 0.78, SOFT],
      ["translateY(0) scale(.98,1.02)", 0.9],
      ["none"],
    ]),
    opts: { duration: d },
  },
  { el: "shadow", frames: kf([["none"], ["scale(1.1)", 0.18], ["scale(.55)", 0.5], ["scale(1.15)", 0.78], ["none"]]), opts: { duration: d } },
];

function defs(p: RigParts): Record<ActionName, Def> {
  const gesture = p.base === "pack" ? "pack" : "ok";
  // Holding the pack or asleep: keep that pose; gestures are expressed with motion only.
  const fixed = p.base === "pack" || p.base === "sleep";
  const fr = (list: [number, Frame | null][]) => (fixed ? [] : list);
  return {
    enter: {
      steps: [
        {
          frames: [
            { transform: "translateY(16%) scale(.4)", opacity: 0 },
            { transform: "translateY(-5%) scale(1.04,.97)", opacity: 1, offset: 0.62, easing: SOFT },
            { transform: "scale(.99,1.01)", offset: 0.85 },
            { transform: "none", opacity: 1 },
          ],
          opts: { duration: 720, easing: BACK, fill: "backwards" },
        },
        { el: "shadow", frames: kf([["scale(.2)"], ["scale(1.05)", 0.62], ["none"]]), opts: { duration: 720, easing: SOFT } },
      ],
    },
    exit: {
      steps: [{ frames: [{ transform: "none", opacity: 1 }, { transform: "translateY(-4%)", offset: 0.25 }, { transform: "translateY(14%) scale(.35)", opacity: 0 }], opts: { duration: 460, fill: "forwards" } }],
    },
    // Real wave: open hand ↔ waving hand, with a friendly sway.
    wave: {
      steps: [{ frames: kf([["none"], ["rotate(-3deg)", 0.2, SOFT], ["rotate(2deg)", 0.45, INOUT], ["rotate(-2.5deg)", 0.7, INOUT], ["none"]]), opts: { duration: 1700 } }],
      frames: fr([[0, "wave2"], [260, "wave"], [520, "wave2"], [780, "wave"], [1040, "wave2"], [1360, null]]),
    },
    waveR: { steps: [], frames: fr([[0, "wave2"], [300, "wave"], [600, "wave2"], [900, null]]) },
    // The pinch: wink + OK hand, with a small squeeze of the whole figure.
    pinch: {
      steps: [{ frames: kf([["none"], ["scale(1.03,.97) rotate(1.5deg)", 0.25, "cubic-bezier(.3,0,.2,1)"], ["scale(.99,1.01)", 0.55, SOFT], ["none"]]), opts: { duration: 760 } }],
      frames: p.base === "sleep" ? [] : [[0, gesture], [1100, null]],
    },
    ok: {
      steps: [{ frames: kf([["none"], ["rotate(2deg) translateY(-2%)", 0.3, BACK], ["none"]]), opts: { duration: 900, easing: INOUT } }],
      frames: [[0, gesture], [1200, null]],
    },
    point: {
      steps: [{ frames: kf([["none"], ["rotate(-4deg) translateX(-2%)", 0.3, SOFT], ["rotate(-4deg) translateX(-2%)", 0.75], ["none"]]), opts: { duration: 1500, easing: INOUT } }],
      frames: fr([[0, "wave"], [1500, null]]),
    },
    jump: { steps: hop("30%", 940) },
    land: {
      steps: [
        { frames: kf([["translateY(0) scale(1.12,.84)"], ["translateY(-3%) scale(.96,1.04)", 0.45, SOFT], ["none"]]), opts: { duration: 500 } },
        { el: "shadow", frames: kf([["scale(1.25)"], ["none"]]), opts: { duration: 500, easing: SOFT } },
      ],
    },
    look: { steps: [{ frames: kf([["none"], ["rotate(-6deg)", 0.25, SOFT], ["rotate(-6deg)", 0.42], ["rotate(5deg)", 0.66, INOUT], ["rotate(5deg)", 0.84], ["none"]]), opts: { duration: 2100, easing: INOUT } }] },
    glanceLeft: { steps: [{ frames: kf([["none"], ["rotate(-5deg)", 0.3, SOFT], ["rotate(-5deg)", 0.75], ["none"]]), opts: { duration: 1200, easing: INOUT } }] },
    glanceRight: { steps: [{ frames: kf([["none"], ["rotate(5deg)", 0.3, SOFT], ["rotate(5deg)", 0.75], ["none"]]), opts: { duration: 1200, easing: INOUT } }] },
    celebrate: {
      steps: [
        {
          frames: kf([
            ["none"],
            ["scale(1.07,.9)", 0.1],
            ["translateY(-28%) scale(.96,1.05)", 0.3, "cubic-bezier(.4,0,.8,.6)"],
            ["translateY(0) scale(1.08,.9)", 0.5, SOFT],
            ["translateY(-20%) scale(.97,1.04)", 0.7, "cubic-bezier(.4,0,.8,.6)"],
            ["translateY(0) scale(1.06,.92)", 0.88, SOFT],
            ["none"],
          ]),
          opts: { duration: 1450 },
        },
        { el: "shadow", frames: kf([["none"], ["scale(.55)", 0.3], ["scale(1.1)", 0.5], ["scale(.65)", 0.7], ["none"]]), opts: { duration: 1450 } },
      ],
      frames: fr([[0, "wave2"], [450, "wave"], [800, "wave2"], [1350, null]]),
    },
    peekIn: { steps: [{ frames: [{ transform: "translateY(82%)", opacity: 1 }, { transform: "translateY(-3%)", offset: 0.72, easing: SOFT }, { transform: "none", opacity: 1 }], opts: { duration: 880, easing: "cubic-bezier(.3,0,.2,1)", fill: "backwards" } }] },
    peekOut: { steps: [{ frames: kf([["none"], ["translateY(-4%)", 0.25, SOFT], ["translateY(84%)"]]), opts: { duration: 620, easing: "cubic-bezier(.55,0,.75,.2)", fill: "forwards" } }] },
    blink: { steps: [] },
    lift: {
      steps: [{ frames: kf([["none"], ["translateY(-6%) rotate(-2deg)", 0.35, BACK], ["translateY(-5%) rotate(-1deg)", 0.7], ["none"]]), opts: { duration: 1400, easing: INOUT } }],
      frames: p.base === "pack" ? [] : [[0, "ok"], [1300, null]],
    },
    wake: {
      steps: [{ frames: kf([["none"], ["translateY(-5%) rotate(3deg)", 0.4, BACK], ["none"]]), opts: { duration: 800, easing: INOUT } }],
      frames: [[0, "wave"], [900, "wave2"], [1200, "wave"], [1500, "wave2"], [1800, "wave"]],
    },
    crouch: {
      steps: [{ frames: kf([["none"], ["scale(1.08,.88)", 0.7, SOFT], ["scale(1.08,.88)"]]), opts: { duration: 240, fill: "forwards" } }],
    },
    air: {
      steps: [
        { frames: kf([["scale(.95,1.06)"], ["scale(.98,1.02)", 0.5], ["scale(1.02,.98)"]]), opts: { duration: 820 } },
        { el: "shadow", frames: [{ transform: "scale(.3)", opacity: 0.3 }, { transform: "scale(.3)", opacity: 0.3 }], opts: { duration: 820 } },
      ],
      frames: fr([[0, "wave2"], [700, null]]),
    },
    turn: { steps: [{ frames: kf([["none"], ["scaleX(.88) translateY(-2%)", 0.45, INOUT], ["scaleX(1.03)", 0.75, SOFT], ["none"]]), opts: { duration: 600 } }] },
  };
}

/** Plays an action; resolves when its motion and frame changes are done. */
export function playAction(name: ActionName, p: RigParts): Promise<void> {
  const d = defs(p)[name];
  if (!d) return Promise.resolve();
  const anims = d.steps.map((s) => (s.el === "shadow" ? p.shadow : p.rig).animate(s.frames, { fill: "none", ...s.opts }));
  const frameDone = (async () => {
    let t = 0;
    for (const [at, f] of d.frames ?? []) {
      await wait(at - t);
      t = at;
      p.frame(f);
    }
  })();
  if (name === "celebrate") burst(p.fx);
  return Promise.all([...anims.map((a) => a.finished.catch(() => undefined)), frameDone]).then(() => undefined);
}

/** Small celebratory burst of brand-coloured confetti, removed afterwards. */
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
        { transform: "translate(-50%,-50%) scale(.2)", opacity: 0 },
        { transform: `translate(calc(-50% + ${Math.round(dx * 0.7)}px), calc(-50% + ${Math.round(dy * 0.7)}px)) scale(1) rotate(${120 + i * 20}deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + Math.round(w * 0.25)}px)) scale(.6) rotate(${260 + i * 25}deg)`, opacity: 0 },
      ],
      { duration: 1100 + Math.random() * 300, delay: 120 + i * 18, easing: "cubic-bezier(.2,.7,.3,1)", fill: "both" },
    ).finished.finally(() => s.remove());
  }
}
