import Image from "next/image";

/** Official Okan Foods logo (faithful vector trace of the original artwork; colour #BD1E2C). */
export function Logo({ className, variant = "red", priority }: { className?: string; variant?: "red" | "white" | "charcoal"; priority?: boolean }) {
  const src = variant === "white" ? "/brand/okan-foods-logo-white.svg" : variant === "charcoal" ? "/brand/okan-foods-logo-charcoal.svg" : "/brand/okan-foods-logo.svg";
  return <Image src={src} alt="Okan Foods" width={3008} height={760} className={className} loading={priority ? "eager" : undefined} unoptimized />;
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
