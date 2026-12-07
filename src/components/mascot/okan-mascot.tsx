"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { useT } from "@/i18n/client";
import { playAction, type ActionName, type Frame, type RigParts } from "./actions";
import { FRAMES } from "./rig";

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
  /** Mirror horizontally. Ignored while he holds a pack (keeps the artwork readable). */
  flip?: boolean;
  /** Pack to present (pose "present"). Only the Kayseri pack exists as illustration; others fall back to the OK pose. */
  product?: string;
  productAlt?: string;
  /** Actions played the first time the mascot scrolls into view. */
  intro?: ActionName[];
  /** Play the intro immediately on mount instead of waiting for the viewport (drawers, success states). */
  autoplay?: boolean;
  /** Start hidden until the intro reveals it. */
  hiddenUntilIntro?: boolean;
  /** Actions picked at random while visible, every [min, max] ms. */
  ambient?: ActionName[];
  ambientEvery?: [number, number];
  /** Clicking/tapping the mascot makes it react (rendered as a button). */
  interactive?: boolean;
  /** Make the pinch (wink + OK) gesture when the visitor scrolls (while visible). Default true. */
  pinchOnScroll?: boolean;
  /** Short speech bubble shown during the intro. */
  bubble?: string;
  bubbleSide?: "left" | "right";
  /** Load images eagerly (above the fold). */
  eager?: boolean;
  /** The page's main (LCP) image: request the base pose at high priority. */
  priority?: boolean;
  /** Play the entrance as a CSS animation from the first paint (no wait for JavaScript); the intro then follows it. */
  cssEnter?: boolean;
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

function baseFrame(pose: MascotPose, product?: string): Frame {
  if (pose === "rest") return "sleep";
  if (pose === "present") return product && /kayseri/.test(product) ? "pack" : "ok";
  return "wave2";
}

/**
 * OkanMascot: the single, reusable mascot component, drawn from a set of illustrated poses.
 * Pages compose behaviour from `pose` (base state), `intro` / `ambient` (one-shot actions)
 * or the imperative handle.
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
  priority,
  cssEnter,
  label: labelProp,
  className = "",
  style,
  ref,
  onIntroDone,
}: OkanMascotProps) {
  const t = useT();
  const label = labelProp ?? t("mascot.label");
  const [pose, setPose] = useState<MascotPose>(poseProp);
  const [active, setActive] = useState(false);
  const [revealed, setRevealed] = useState(!hiddenUntilIntro);
  const [showBubble, setShowBubble] = useState(false);
  const [override, setOverride] = useState<Frame | null>(null);
  const busy = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLSpanElement>(null);
  const shadowRef = useRef<HTMLSpanElement>(null);
  const fxRef = useRef<HTMLSpanElement>(null);

  useEffect(() => setPose(poseProp), [poseProp]);

  // Images load only when the mascot comes near the viewport, and not before the page itself has
  // finished loading, so they never compete with the hero photo / LCP (eager mascots load at once).
  const [load, setLoad] = useState(!!eager);
  useEffect(() => {
    if (load || !rootRef.current) return;
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      setLoad(true);
    };
    const whenPageLoaded = () => {
      if (document.readyState === "complete") go();
      else {
        window.addEventListener("load", go, { once: true });
        setTimeout(go, 4000);
      }
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          whenPageLoaded();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(rootRef.current);
    return () => {
      io.disconnect();
      window.removeEventListener("load", go);
    };
  }, [load]);
  const base = baseFrame(pose, product);
  // Frames this mascot can show (only these are loaded); a gesture frame that isn't loaded is ignored.
  const frames: Frame[] = base === "sleep" ? ["sleep", "wave2"] : base === "pack" ? ["pack", "wave2"] : ["wave2", "ok"];
  const frame = override && frames.includes(override) ? override : base;

  const play = useCallback(
    async (a: ActionName) => {
      if (!rigRef.current || prefersReducedMotion()) return;
      busy.current = true;
      const parts: RigParts = { root: rootRef.current!, rig: rigRef.current, shadow: shadowRef.current!, fx: fxRef.current!, frame: setOverride, base };
      try {
        await playAction(a, parts);
      } finally {
        busy.current = false;
      }
    },
    [base],
  );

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

  // Visibility: pause CSS loops off-screen; run the intro once (on first view, or on mount with autoplay).
  const introRan = useRef(false);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const runIntro = () => {
      if (introRan.current) return;
      introRan.current = true;
      setRevealed(true);
      if (cssEnter && intro?.length && !prefersReducedMotion() && performance.now() < 1100) {
        // Let the CSS entrance finish first, then continue with the scripted intro.
        introRan.current = false;
        setTimeout(runIntro, 1100 - performance.now());
        return;
      }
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

  // Pinch (wink + OK) in response to scrolling (throttled; only while on screen; not while asleep).
  useEffect(() => {
    if (!active || !pinchOnScroll || pose === "rest" || prefersReducedMotion()) return;
    let last = 0;
    let lastY = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - lastY) < 40) return;
      lastY = window.scrollY;
      const now = Date.now();
      if (now - last < 1800 || busy.current) return;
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
      play("wave").then(() => setTimeout(() => setPose(poseProp), 2500));
      return;
    }
    play(REACTIONS[Math.floor(Math.random() * REACTIONS.length)]);
  };

  const Tag = interactive ? "button" : "div";
  const holding = frame === "pack";
  return (
    <div
      ref={rootRef}
      className={`om ${cssEnter ? "om-css-enter" : ""} ${className}`}
      data-pose={pose}
      data-waking={(poseProp === "rest" && pose !== "rest") || undefined}
      data-active={active || undefined}
      data-flip={(flip && !holding) || undefined}
      data-revealed={revealed || undefined}
      style={{ ["--om-size" as string]: size, ...style }}
      aria-hidden={interactive ? undefined : true}
    >
      <Tag {...(interactive ? { type: "button" as const, onClick: react, "aria-label": label, title: label } : {})} className="om-hit">
        <span ref={shadowRef} className="om-shadow" />
        <span ref={rigRef} className="om-rig">
          {frames.map((f) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={f}
              src={load ? FRAMES[f] : undefined}
              alt={f === "pack" && productAlt ? productAlt : ""}
              draggable={false}
              loading={eager ? "eager" : "lazy"}
              fetchPriority={priority && f === base ? "high" : undefined}
              decoding="async"
              className="om-frame"
              data-on={f === frame || undefined}
            />
          ))}
          {frames.includes("sleep") && (
            <span className="om-zzz" data-on={frame === "sleep" || undefined}>
              <i>z</i><i>z</i><i>Z</i>
            </span>
          )}
          <span ref={fxRef} className="om-fx" />
        </span>
      </Tag>
      {bubble && (
        <span className={`om-bubble om-bubble-${bubbleSide}`} data-show={showBubble || undefined} aria-hidden>
          {bubble}
        </span>
      )}
    </div>
  );
}
