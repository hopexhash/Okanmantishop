import Link from "@/i18n/link";
import { IconArrow } from "../icons";

export function SectionHeading({
  id,
  index,
  eyebrow,
  title,
  link,
}: {
  id?: string;
  index?: string;
  eyebrow: string;
  title: string;
  link?: { href: string; label: string };
}) {
  return (
    <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between lg:mb-16" suppressHydrationWarning data-reveal>
      <div>
        <p className="eyebrow eyebrow-rule">
          {index ? `${index} — ` : ""}
          {eyebrow}
        </p>
        <h2 id={id} className="display-lg mt-4 text-balance">
          {title}
        </h2>
      </div>
      {link && (
        <Link href={link.href} className="group inline-flex items-center gap-2 self-start text-xs font-bold uppercase tracking-[0.16em] sm:self-auto">
          <span className="link-underline">{link.label}</span>
          <IconArrow size={16} className="text-red transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
