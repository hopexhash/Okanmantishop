"use client";

import Image from "next/image";
import Link from "@/i18n/link";
import { useEffect, useRef, useState } from "react";
import { IconArrow } from "../icons";
import { LogoMark } from "../logo";
import { OkanMascot, prefersReducedMotion, type MascotHandle, type MascotPose } from "./okan-mascot";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Props = { eyebrow: string; title: string; text: string; cta: string; href: string; image: string; pack: string; packAlt: string };

/**
 * The signature moment: on the final promo the mascot walks in, picks up the real pack, turns to
 * the visitor and proudly presents it while the headline appears, then waves. Plays once.
 * Without JavaScript or with reduced motion the final composition is shown statically.
 */
export function SignaturePromo({ eyebrow, title, text, cta, href, image, pack, packAlt }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const mover = useRef<HTMLDivElement>(null);
  const standing = useRef<HTMLDivElement>(null);
  const m = useRef<MascotHandle>(null);
  // "static": final pose (SSR, reduced motion). "ready": waiting off-stage. Then walk → pick → present.
  const [phase, setPhase] = useState<"static" | "ready" | "walk" | "pick" | "present">("static");
  const [headline, setHeadline] = useState(true);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    setPhase("ready");
    // Only hold the headline back where text and stage are side by side (desktop).
    if (window.matchMedia("(min-width: 1024px)").matches) setHeadline(false);
    const el = stage.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        run();
      },
      { threshold: 0.55 },
    );
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function run() {
    const mv = mover.current!;
    const st = stage.current!;
    const offstage = -(mv.offsetLeft + mv.offsetWidth * 1.1);
    // 1 · walk in from the side
    setPhase("walk");
    const walk = mv.animate([{ transform: `translateX(${offstage}px)` }, { transform: "translateX(0)" }], {
      duration: Math.min(2400, Math.max(1500, Math.abs(offstage) * 5)),
      easing: "cubic-bezier(.25,.1,.35,1)",
      fill: "both",
    });
    await walk.finished;
    walk.commitStyles?.();
    walk.cancel();
    mv.style.transform = "";
    setPhase("pick");
    await sleep(60);
    await m.current?.play("glanceRight");
    // 2 · pick up: FLIP the standing pack into the mascot's hand
    const held = st.querySelector<HTMLElement>(".om-product");
    const from = standing.current!.getBoundingClientRect();
    m.current?.play("crouch");
    if (held) {
      const to = held.getBoundingClientRect();
      const fly = standing.current!.animate(
        [
          { transform: "none" },
          { transform: `translate(${(to.left - from.left) * 0.5}px, ${(to.top - from.top) * 0.5 - 40}px) rotate(-6deg)`, offset: 0.55 },
          { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width}) rotate(9deg)` },
        ],
        { duration: 650, easing: "cubic-bezier(.3,.6,.35,1)", fill: "forwards" },
      );
      await fly.finished;
    }
    setPhase("present");
    await m.current?.play("land");
    // 3 · turn to the visitor and present, headline appears
    await m.current?.play("turn");
    setHeadline(true);
    await m.current?.play("lift");
    // 4 · final friendly wave
    m.current?.say(2600);
    await m.current?.play("waveR");
  }

  const pose: MascotPose = phase === "walk" ? "walk" : phase === "present" || phase === "static" ? "present" : "idle";
  const words = title.split(" ");

  return (
    <div className="relative overflow-hidden rounded-sm bg-ink text-white">
      <div className="grid lg:grid-cols-2">
        <div className="relative z-10 flex flex-col justify-center p-10 sm:p-14 lg:p-20">
          <p className="eyebrow text-white/70!">{eyebrow}</p>
          <h2 id="promo-title" className="display-lg mt-5 text-balance" aria-label={title}>
            {words.map((w, i) => (
              <span key={i} aria-hidden>
                <span className="sig-word" data-in={headline || undefined} style={{ transitionDelay: `${i * 90}ms` }}>{w}</span>{i < words.length - 1 ? " " : ""}
              </span>
            ))}
          </h2>
          <p className="sig-fade mt-6 max-w-md text-lg text-white/80" data-in={headline || undefined}>{text}</p>
          <Link href={href} className="sig-fade btn btn-primary mt-10 self-start" data-in={headline || undefined} style={{ transitionDelay: "300ms" }}>
            {cta} <IconArrow size={18} />
          </Link>
        </div>
        <div ref={stage} className="relative min-h-[24rem] overflow-hidden lg:min-h-[36rem]">
          <Image quality={85} src={image} alt="" aria-hidden fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover opacity-70" />
          <span className="absolute inset-0 bg-gradient-to-r from-ink via-ink/40 to-ink/10 max-lg:bg-gradient-to-t" />
          {/* ground */}
          <span className="absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-t from-ink/90 to-transparent" />
          {/* the real pack, standing, waiting to be picked up */}
          <div
            ref={standing}
            className="absolute bottom-[9%] right-[9%] w-[24%] max-w-[10.5rem] origin-top-left drop-shadow-[0_18px_22px_rgba(0,0,0,0.45)]"
            style={{ opacity: phase === "present" || phase === "static" ? 0 : 1 }}
          >
            <Image quality={85} src={pack} alt={packAlt} width={440} height={510} sizes="10.5rem" className="h-auto w-full" />
          </div>
          <div ref={mover} className="absolute bottom-[8%] right-[29%] z-10" style={{ opacity: phase === "ready" ? 0 : 1 }}>
            <OkanMascot
              ref={m}
              pose={pose}
              size="clamp(8.5rem, 30vw, 15rem)"
              product={pack}
              productAlt=""
              className={`om-on-dark ${phase === "present" || phase === "static" ? "" : "om-product-hidden"}`}
              bubble="Afiyet olsun!"
              bubbleSide="right"
              ambient={phase === "present" ? ["lift", "ok", "waveR", "look"] : undefined}
              ambientEvery={[8000, 14000]}
              interactive
            />
          </div>
        </div>
      </div>
      <LogoMark variant="white" className="pointer-events-none absolute -bottom-16 left-1/3 h-72 w-auto opacity-[0.05]" />
    </div>
  );
}
