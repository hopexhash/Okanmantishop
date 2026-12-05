"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { playAction, type ActionName, type RigParts } from "./actions";
import { boxStyle, originOf, PARTS, UPPER_ORIGIN } from "./rig";

export type MascotPose = "idle" | "sit" | "walk" | "present" | "rest";
export type MascotHandle = {
  /** Plays a one-shot action (no-op with reduced motion). */
  play: (a: ActionName) => Promise<void>;
  /** Plays actions in sequence. */
  sequence: (a: ActionName[]) => Promise<void>;
  setPose: (p: MascotPose) => void;
  /** Shows the speech bubble for `ms` milliseconds. */
  say: (ms?: number) => void;
  root: HTMLDivElement | null;
};

export type OkanMascotProps = {
  pose?: MascotPose;
  /** CSS width of the mascot (it is square). */
  size?: string;
  /** Mirror horizontally (open hand on the right). */
  flip?: boolean;
  /** Real pack image to present (pose "present"). */
  product?: string;
  productAlt?: string;
  /** Actions played the first time the mascot scrolls into view. */
  intro?: ActionName[];
  /** Play the intro immediately on mount instead of waiting for the viewport (drawers, success states). */
  autoplay?: boolean;
  /** Start hidden until the intro reveals it ("enter" or "peekIn" first in intro). */
  hiddenUntilIntro?: boolean;
  /** Actions picked at random while visible, every [min, max] ms. */
  ambient?: ActionName[];
  ambientEvery?: [number, number];
  /** Clicking/tapping the mascot makes it react (rendered as a button). */
  interactive?: boolean;
  /** Short speech bubble shown during the intro. */
  bubble?: string;
  bubbleSide?: "left" | "right";
  /** Load images eagerly (above the fold). */
  eager?: boolean;
  /** Accessible label (only used when interactive). */
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<MascotHandle>;
  onIntroDone?: () => void;
};

const REACTIONS: ActionName[] = ["jump", "wave", "ok", "celebrate", "look"];

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * OkanMascot: the single, reusable mascot component. Every page composes behaviour from
 * `pose` (looping state), `intro` / `ambient` (one-shot actions) or the imperative handle.
 */
export function OkanMascot({
  pose: poseProp = "idle",
  size = "8rem",
  flip,
  product,
  productAlt = "",
  intro,
  hiddenUntilIntro,
  autoplay,
  ambient,
  ambientEvery = [9000, 16000],
  interactive,
  bubble,
  bubbleSide = "right",
  eager,
  label = "Okan, de Okan Mantı-mascotte",
  className = "",
  style,
  ref,
  onIntroDone,
}: OkanMascotProps) {
  const [pose, setPose] = useState<MascotPose>(poseProp);
  const [active, setActive] = useState(false);
  const [revealed, setRevealed] = useState(!hiddenUntilIntro);
  const [showBubble, setShowBubble] = useState(false);
  const busy = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const refs = useRef<Partial<Record<keyof RigParts, HTMLElement | null>>>({});
  const set = (k: keyof RigParts) => (el: HTMLElement | null) => {
    refs.current[k] = el;
  };

  useEffect(() => setPose(poseProp), [poseProp]);

  const play = useCallback(async (a: ActionName) => {
    const p = refs.current;
    if (!p.rig || prefersReducedMotion()) return;
    busy.current = true;
    try {
      await playAction(a, { ...(p as RigParts), root: rootRef.current!, product: p.product ?? null });
    } finally {
      busy.current = false;
    }
  }, []);

  const sequence = useCallback(
    async (list: ActionName[]) => {
      for (const a of list) await play(a);
    },
    [play],
  );

  const say = useCallback((ms = 2400) => {
    setShowBubble(true);
    setTimeout(() => setShowBubble(false), ms);
  }, []);

  useImperativeHandle(ref, () => ({ play, sequence, setPose, say, root: rootRef.current }), [play, sequence, say]);

  // Visibility: pause CSS loops off-screen; run the intro once on first view.
  const introRan = useRef(false);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const runIntro = () => {
      if (introRan.current) return;
      introRan.current = true;
      setRevealed(true);
      if (intro?.length && !prefersReducedMotion()) {
        if (bubble) setTimeout(() => setShowBubble(true), 500);
        sequence(intro).then(() => {
          onIntroDone?.();
          if (bubble) setTimeout(() => setShowBubble(false), 1800);
        });
      } else {
        onIntroDone?.();
      }
    };
    let raf = 0;
    if (autoplay) raf = requestAnimationFrame(() => requestAnimationFrame(runIntro));
    const io = new IntersectionObserver(
      ([e]) => {
        setActive(e.isIntersecting);
        if (e.isIntersecting) runIntro();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ambient actions while visible (never when the tab is hidden or with reduced motion).
  useEffect(() => {
    if (!active || !ambient?.length || prefersReducedMotion()) return;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      t = setTimeout(
        () => {
          if (!document.hidden && !busy.current) play(ambient[Math.floor(Math.random() * ambient.length)]);
          tick();
        },
        ambientEvery[0] + Math.random() * (ambientEvery[1] - ambientEvery[0]),
      );
    };
    tick();
    return () => clearTimeout(t);
  }, [active, ambient, ambientEvery, play]);

  const react = () => {
    if (busy.current) return;
    if (pose === "rest") {
      // wake up, wave, and doze off again
      setPose("idle");
      play("wake").then(() => play("wave")).then(() => setTimeout(() => setPose(poseProp), 2500));
      return;
    }
    play(REACTIONS[Math.floor(Math.random() * REACTIONS.length)]);
  };

  const img = (part: keyof typeof PARTS, k?: keyof RigParts) => {
    const p = PARTS[part];
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        ref={k ? set(k) : undefined}
        src={p.src}
        alt=""
        draggable={false}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={`om-part om-${part}`}
        style={{ ...boxStyle(p), transformOrigin: originOf(p) }}
      />
    );
  };

  const Tag = interactive ? "button" : "div";
  return (
    <div
      ref={rootRef}
      className={`om ${className}`}
      data-pose={pose}
      data-active={active || undefined}
      data-flip={flip || undefined}
      data-revealed={revealed || undefined}
      style={{ ["--om-size" as string]: size, ...style }}
      aria-hidden={interactive ? undefined : true}
    >
      <Tag
        {...(interactive ? { type: "button" as const, onClick: react, "aria-label": label, title: label } : {})}
        className="om-hit"
      >
        <span ref={set("shadow")} className="om-shadow" />
        <span ref={set("rig")} className="om-rig">
          {img("legL", "legL")}
          {img("legR", "legR")}
          <span ref={set("upper")} className="om-upper" style={{ transformOrigin: UPPER_ORIGIN }}>
            {img("body")}
            <span ref={set("lid")} className="om-lid" style={boxStyle(PARTS.eye)}>
              <svg viewBox="0 0 85 95" className="om-lash" aria-hidden>
                <path d="M16 52 Q42 72 69 52" />
              </svg>
            </span>
            {img("armR", "armR")}
            {product && (
              // eslint-disable-next-line @next/next/no-img-element
              <img ref={set("product")} src={product} alt={productAlt} loading={eager ? "eager" : "lazy"} decoding="async" className="om-product" draggable={false} />
            )}
            {img("armL", "armL")}
          </span>
          <span ref={set("fx")} className="om-fx" />
        </span>
      </Tag>
      {bubble && (
        <span className={`om-bubble om-bubble-${bubbleSide}`} data-show={showBubble || undefined} aria-hidden>
          {bubble}
        </span>
      )}
      {pose === "rest" && (
        <span className="om-zzz" aria-hidden>
          <span>z</span>
          <span>z</span>
          <span>z</span>
        </span>
      )}
    </div>
  );
}
