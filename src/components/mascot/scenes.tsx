"use client";

/**
 * Mascot scenes: page-level choreographies composed from <OkanMascot>.
 * Each scene decides WHEN (viewport, interaction) and WHERE (anchors); the mascot decides HOW (actions).
 */
import { useEffect, useRef, useState } from "react";
import { OkanMascot, prefersReducedMotion, type MascotHandle, type OkanMascotProps } from "./okan-mascot";
import { SEAT_LINE } from "./rig";

export const HOP_MS = 820;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const isDesktop = () => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px) and (hover: hover)").matches;

/** Rect of the first rendered line of an element's text (for landing on top of headings). */
function firstLineRect(el: Element): DOMRect | null {
  const range = document.createRange();
  range.selectNodeContents(el);
  const rects = Array.from(range.getClientRects()).filter((r) => r.width > 4 && r.height > 4);
  if (!rects.length) return null;
  const top = Math.min(...rects.map((r) => r.top));
  const line = rects.filter((r) => Math.abs(r.top - top) < r.height * 0.5);
  const left = Math.min(...line.map((r) => r.left));
  const right = Math.max(...line.map((r) => r.right));
  return new DOMRect(left, top, right - left, Math.max(...line.map((r) => r.height)));
}

/** Parabolic arc keyframes from (0,0) to (dx,dy) with a peak `lift` px above the higher end. */
function arc(dx: number, dy: number, lift: number, from = { x: 0, y: 0 }): Keyframe[] {
  const steps = 14;
  const peak = Math.min(0, dy) - lift;
  const frames: Keyframe[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // quadratic Bézier: P0 = 0, P1 = (dx/2, 2*peak - dy/2), P2 = (dx, dy)
    const cy = 2 * peak - dy / 2;
    const x = from.x + dx * t;
    const y = from.y + 2 * (1 - t) * t * cy + t * t * dy;
    frames.push({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, offset: t });
  }
  return frames;
}

/** Moves `mover` along an arc while the mascot crouches, flies and lands. */
async function hop(mascot: MascotHandle, mover: HTMLElement, from: { x: number; y: number }, to: { x: number; y: number }, lift = 90) {
  await mascot.play("crouch");
  const fly = mover.animate(arc(to.x - from.x, to.y - from.y, lift, from), { duration: HOP_MS, easing: "cubic-bezier(.3,.05,.6,1)", fill: "forwards" });
  mascot.play("air");
  await fly.finished;
  mover.style.transform = `translate(${to.x}px, ${to.y}px)`;
  fly.cancel();
  await mascot.play("land");
}

/* ───────────────────────── Hero ───────────────────────── */

/**
 * Hero mascot: pops in and waves; points at hovered CTAs (`[data-mascot-cta]`); once per visit
 * (desktop) jumps onto the first line of the headline, looks around, waves and hops back.
 */
export function HeroMascot({ headlineId, size = "clamp(6.5rem, 24vw, 11rem)" }: { headlineId: string; size?: string }) {
  const m = useRef<MascotHandle>(null);
  const mover = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  useEffect(() => {
    const ctas = Array.from(document.querySelectorAll<HTMLElement>("[data-mascot-cta]"));
    const onEnter = () => {
      if (!busy.current) m.current?.play("point");
    };
    ctas.forEach((c) => {
      c.addEventListener("mouseenter", onEnter);
      c.addEventListener("focus", onEnter);
    });
    return () =>
      ctas.forEach((c) => {
        c.removeEventListener("mouseenter", onEnter);
        c.removeEventListener("focus", onEnter);
      });
  }, []);

  const headlineVisit = async () => {
    if (prefersReducedMotion() || !isDesktop() || sessionStorage.getItem("om_hero_hop")) return;
    await sleep(4200);
    const h = document.getElementById(headlineId);
    const el = mover.current;
    if (!h || !el || !m.current || document.hidden || window.scrollY > 200) return;
    const line = firstLineRect(h);
    if (!line) return;
    sessionStorage.setItem("om_hero_hop", "1");
    busy.current = true;
    const box = el.getBoundingClientRect();
    const sz = box.width;
    // land with feet on the cap height of the first line, near its right end
    const target = { x: line.right - sz * 0.62 - box.left, y: line.top + line.height * 0.22 - (box.top + sz * 0.985) };
    await hop(m.current, el, { x: 0, y: 0 }, target, 120);
    await m.current.play("look");
    await m.current.play("wave");
    await sleep(500);
    await hop(m.current, el, target, { x: 0, y: 0 }, 70);
    el.style.transform = "";
    busy.current = false;
  };

  return (
    <div ref={mover} className="relative z-20" style={{ willChange: "transform" }}>
      <OkanMascot
        ref={m}
        size={size}
        eager
        hiddenUntilIntro
        intro={["enter", "wave"]}
        bubble="Merhaba!"
        ambient={["look", "ok", "jump", "wave"]}
        ambientEvery={[11000, 18000]}
        interactive
        onIntroDone={headlineVisit}
      />
    </div>
  );
}

/* ───────────────────────── Peek ───────────────────────── */

/**
 * Peeks over the top edge of whatever this is placed on (place it absolutely so its bottom sits on
 * the edge). Pops up, looks around, waves, ducks away — once; tap to bring it back.
 */
export function PeekMascot({ size = "6rem", className = "", flip }: { size?: string; className?: string; flip?: boolean }) {
  const m = useRef<MascotHandle>(null);
  const [hidden, setHidden] = useState(false);
  const run = async () => {
    if (!m.current) return;
    setHidden(false);
    await m.current.sequence(["peekIn", "look", "wave"]);
    await sleep(600);
    await m.current.play("peekOut");
    setHidden(true);
  };
  return (
    <div className={`pointer-events-none ${className}`} style={{ width: size, height: `calc(${size} * 0.78)`, clipPath: "inset(-60% -60% 0 -60%)" }}>
      <div className={`pointer-events-auto ${hidden ? "cursor-pointer" : ""}`} onClick={hidden ? run : undefined}>
        <OkanMascot ref={m} size={size} flip={flip} hiddenUntilIntro intro={["peekIn", "look", "wave"]} onIntroDone={() => sleep(700).then(() => m.current?.play("peekOut").then(() => setHidden(true)))} />
      </div>
      {hidden && (
        <button type="button" onClick={run} className="absolute inset-x-0 bottom-0 h-1/3" aria-label="Laat Okan nog eens kijken" />
      )}
    </div>
  );
}

/* ───────────────────────── Sit ───────────────────────── */

/** Sits on the top edge of its positioned parent (legs dangling over the edge). */
export function SitOnEdge({ size = "6rem", className = "", style, ...rest }: Omit<OkanMascotProps, "pose"> & { className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`absolute bottom-full z-10 ${className}`} style={{ marginBottom: `calc(${size} * ${-(1 - SEAT_LINE)})`, ...style }}>
      <OkanMascot pose="sit" size={size} intro={rest.intro ?? ["enter", "wave"]} hiddenUntilIntro ambient={rest.ambient ?? ["wave", "look", "ok"]} ambientEvery={[10000, 17000]} interactive {...rest} />
    </div>
  );
}

/* ───────────────────────── Heading hop ───────────────────────── */

/**
 * Wrap a heading: when it scrolls into view the mascot jumps in from the side and lands on top of
 * the heading's first line (right end), looks around and waves. It then stays, sitting quietly.
 */
export function HeadingHop({
  children,
  size = "clamp(4.25rem, 11vw, 6rem)",
  className = "",
  from = "right",
  reactToCards,
}: {
  children: React.ReactNode;
  size?: string;
  className?: string;
  from?: "right" | "left";
  /** Glance towards product cards the visitor hovers (desktop). */
  reactToCards?: boolean;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const mover = useRef<HTMLDivElement>(null);
  const m = useRef<MascotHandle>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [state, setState] = useState<"wait" | "flying" | "landed">("wait");

  // Measure the landing spot (re-measured right before the jump and on resize).
  const measure = () => {
    const w = wrap.current;
    const heading = w?.querySelector("h1, h2, h3");
    const mv = mover.current;
    if (!w || !heading || !mv) return null;
    const line = firstLineRect(heading);
    if (!line) return null;
    const wr = w.getBoundingClientRect();
    const sz = mv.offsetWidth;
    // A: on top of the first line, near its right end
    let p = { x: Math.max(0, Math.min(line.right - wr.left - sz * 0.5, wr.width - sz * 0.9)), y: line.top - wr.top + line.height * 0.14 - sz * 0.985 };
    // Avoid covering the text right above the heading (eyebrow): then stand beside the line instead.
    const prev = w.previousElementSibling?.getBoundingClientRect();
    const a = { l: wr.left + p.x, r: wr.left + p.x + sz, t: wr.top + p.y };
    if (prev && prev.bottom > a.t + sz * 0.12 && prev.right + sz * 0.15 > a.l && prev.left < a.r) {
      const besideX = line.right - wr.left + sz * 0.06;
      if (besideX + sz <= wr.width + sz * 0.1) p = { x: besideX, y: line.bottom - wr.top - sz * 0.98 };
      else p = { ...p, x: Math.max(0, wr.width - sz * 0.9) };
    }
    setPos(p);
    return p;
  };

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(() => measure());
    if (wrap.current) ro.observe(wrap.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const w = wrap.current;
    if (!w || state !== "wait") return;
    if (prefersReducedMotion()) {
      setState("landed");
      return;
    }
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting || !m.current || !mover.current) return;
        io.disconnect();
        await sleep(450); // let reveal transitions settle before measuring
        measure();
        await sleep(30);
        setState("flying");
        const sz = mover.current.offsetWidth;
        const start = { x: from === "right" ? sz * 1.6 : -sz * 1.6, y: sz * 0.5 };
        mover.current.style.transform = `translate(${start.x}px, ${start.y}px)`;
        await sleep(200);
        await hop(m.current, mover.current, start, { x: 0, y: 0 }, sz * 0.9);
        mover.current.style.transform = "";
        setState("landed");
        await m.current.play("look");
        await m.current.play("wave");
      },
      { threshold: 0.9, rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(w);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, from]);

  // Subtle reaction to hovered product cards (throttled, desktop only, never while flying).
  useEffect(() => {
    if (!reactToCards || state !== "landed" || !isDesktop() || prefersReducedMotion()) return;
    let last = 0;
    const onOver = (e: MouseEvent) => {
      const card = (e.target as HTMLElement).closest?.("[data-product-card]");
      if (!card || Date.now() - last < 2600 || !mover.current || !m.current) return;
      last = Date.now();
      const c = card.getBoundingClientRect();
      const me = mover.current.getBoundingClientRect();
      m.current.play(c.left + c.width / 2 < me.left + me.width / 2 ? "glanceLeft" : "glanceRight");
    };
    document.addEventListener("mouseover", onOver);
    return () => document.removeEventListener("mouseover", onOver);
  }, [reactToCards, state]);

  return (
    <div ref={wrap} className={`relative ${className}`}>
      {children}
      <div
        ref={mover}
        className="om-mover z-10"
        style={{ left: pos?.x ?? 0, top: pos?.y ?? 0, opacity: state === "wait" || !pos ? 0 : 1, transition: "opacity .2s" }}
        aria-hidden
      >
        <OkanMascot ref={m} size={size} ambient={state === "landed" ? ["look", "wave", "ok"] : undefined} ambientEvery={[12000, 20000]} interactive />
      </div>
    </div>
  );
}

/* ───────────────────────── Celebrate ───────────────────────── */

/** For success states (order paid, form sent): pops in and celebrates. */
export function CelebratingMascot({ size = "8rem", product, className = "" }: { size?: string; product?: string; className?: string }) {
  return (
    <OkanMascot
      size={size}
      pose={product ? "present" : "idle"}
      product={product}
      hiddenUntilIntro
      autoplay
      intro={product ? ["enter", "lift", "ok"] : ["enter", "celebrate", "wave"]}
      ambient={product ? ["lift", "ok", "look"] : ["wave", "jump"]}
      ambientEvery={[9000, 15000]}
      interactive
      className={className}
    />
  );
}
