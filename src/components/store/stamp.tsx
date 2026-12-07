import { useId } from "react";

/** Rotating circular text stamp with the mantı mark in the middle — a recurring brand device. */
export function Stamp({ text, className = "" }: { text: string; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <div className={`pointer-events-none select-none ${className}`} aria-hidden>
      <div className="relative h-full w-full rounded-full bg-red text-white shadow-[var(--shadow-lift)]">
        <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full animate-[spin_24s_linear_infinite] motion-reduce:animate-none">
          <defs>
            <path id={`c-${id}`} d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
          </defs>
          <text fill="currentColor" fontSize="13.5" fontWeight="700" letterSpacing="3.2" fontFamily="var(--font-manrope), sans-serif">
            <textPath href={`#c-${id}`}>{text.repeat(2)}</textPath>
          </text>
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/okan-manti-icon-white.svg" alt="" aria-hidden className="absolute left-1/2 top-1/2 h-[34%] w-auto -translate-x-1/2 -translate-y-1/2" />
      </div>
    </div>
  );
}
