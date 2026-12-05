import Image from "next/image";

/** Official Okan Mantı logo (faithful vector trace of the original artwork; colour #BD1E2C). */
export function Logo({ className, variant = "red", priority }: { className?: string; variant?: "red" | "white" | "charcoal"; priority?: boolean }) {
  const src = variant === "white" ? "/brand/okan-manti-logo-white.svg" : variant === "charcoal" ? "/brand/okan-manti-logo-charcoal.svg" : "/brand/okan-manti-logo.svg";
  return <Image src={src} alt="Okan Mantı" width={3008} height={760} className={className} priority={priority} unoptimized />;
}

export function LogoMark({ className, variant = "red" }: { className?: string; variant?: "red" | "white" }) {
  return (
    <Image
      src={variant === "white" ? "/brand/okan-manti-icon-white.svg" : "/brand/okan-manti-icon.svg"}
      alt=""
      width={800}
      height={790}
      className={className}
      unoptimized
      aria-hidden
    />
  );
}
