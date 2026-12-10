import Image from "next/image";

export function AuthShell({ eyebrow, title, intro, children, aside }: { eyebrow: string; title: string; intro?: React.ReactNode; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="container-x container-tight grid min-h-[70vh] items-center gap-16 py-14 lg:grid-cols-2">
      <div className="mx-auto w-full max-w-md">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display-md mt-3">{title}</h1>
        {intro && <p className="mt-4 text-stone">{intro}</p>}
        <div className="mt-10">{children}</div>
        {aside && <div className="mt-8 border-t border-line pt-6 text-sm text-stone">{aside}</div>}
      </div>
      <div className="relative hidden h-full min-h-[520px] lg:block">
        <div className="arch absolute inset-0 overflow-hidden bg-ivory">
          <Image quality={85} src="/images/products/kayseri-mantisi-2.jpg" alt="" aria-hidden fill sizes="50vw" className="object-cover" />
        </div>
      </div>
    </div>
  );
}
