"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { playAction, type ActionName, type RigParts } from "./actions";
import { boxStyle, originOf, PARTS, pinchInArm, THUMB_SRC, UPPER_ORIGIN } from "./rig";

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
  /** Make the pinching gesture when the visitor scrolls (while visible). Default true. */
  pinchOnScroll?: boolean;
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

const REACTIONS: ActionName[] = ["pinch", "jump", "wave", "celebrate", "look"];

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
  pinchOnScroll = true,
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
  type RefKey = Exclude<keyof RigParts, "lids"> | "lidL" | "lidR";
  const refs = useRef<Partial<Record<RefKey, HTMLElement | null>>>({});
  const set = (k: RefKey) => (el: HTMLElement | null) => {
    refs.current[k] = el;
  };

  useEffect(() => setPose(poseProp), [poseProp]);

  const play = useCallback(async (a: ActionName) => {
    const p = refs.current;
    if (!p.rig || prefersReducedMotion()) return;
    busy.current = true;
    try {
      await playAction(a, { ...(p as RigParts), root: rootRef.current!, product: p.product ?? null, lids: [p.lidL, p.lidR].filter(Boolean) as HTMLElement[] });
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

  // Pinching gesture in response to scrolling (throttled; only while on screen).
  useEffect(() => {
    if (!active || !pinchOnScroll || prefersReducedMotion()) return;
    let last = 0;
    let lastY = window.scrollY;
    const onScroll = () => {
      const now = Date.now();
      if (Math.abs(window.scrollY - lastY) < 40) return;
      lastY = window.scrollY;
      if (now - last < 1700 || busy.current || pose === "walk") return;
      last = now;
      play("pinch");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [active, pinchOnScroll, pose, play]);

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

  const img = (part: keyof typeof PARTS, k?: RefKey) => {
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
            {(["eyeL", "eyeR"] as const).map((e) => (
              <span key={e} ref={set(e === "eyeL" ? "lidL" : "lidR")} className="om-lid" style={{ ...boxStyle(PARTS[e]), ["--om-mask" as string]: `url(${PARTS[e].src})` }}>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="om-lash" aria-hidden>
                  <path d="M18 55 Q50 76 82 55" vectorEffect="non-scaling-stroke" />
                </svg>
              </span>
            ))}
            {/* Left (OK / pinching) hand: arm → hand (pivots at the pinch) → pack held between thumb and index */}
            <span ref={set("armR")} className="om-part om-armR" style={{ ...boxStyle(PARTS.armR), transformOrigin: originOf(PARTS.armR) }}>
              <span ref={set("hand")} className="om-hand" style={{ transformOrigin: `${pinchInArm().left} ${pinchInArm().top}` }}>
                {/* the hand itself (fingers above the pack's edge) */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={PARTS.armR.src} alt="" draggable={false} loading={eager ? "eager" : "lazy"} decoding="async" className="om-glove" />
                {product && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    ref={set("product")}
                    src={product}
                    alt={productAlt}
                    loading={eager ? "eager" : "lazy"}
                    decoding="async"
                    className="om-product"
                    draggable={false}
                    style={{ left: pinchInArm().left, top: pinchInArm().top }}
                  />
                )}
                {/* the thumb, in front of the pack: the edge is pinched between index and thumb */}
                {product && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={THUMB_SRC} alt="" draggable={false} loading={eager ? "eager" : "lazy"} decoding="async" className="om-glove" />
                )}
              </span>
            </span>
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
