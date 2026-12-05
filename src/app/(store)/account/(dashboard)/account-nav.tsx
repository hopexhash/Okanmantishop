"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/account", label: "Overzicht" },
  { href: "/account/bestellingen", label: "Bestellingen" },
  { href: "/account/adressen", label: "Adressen" },
  { href: "/account/gegevens", label: "Gegevens & privacy" },
  { href: "/verlanglijst", label: "Verlanglijst" },
];

export function AccountNav() {
  const path = usePathname();
  return (
    <nav aria-label="Accountmenu" className="-mx-5 overflow-x-auto px-5 lg:mx-0 lg:px-0">
      <ul className="flex gap-2 lg:flex-col lg:gap-1">
        {LINKS.map((l) => {
          const active = l.href === "/account" ? path === "/account" : path.startsWith(l.href);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`block whitespace-nowrap rounded-sm px-4 py-2.5 text-sm font-semibold transition-colors ${active ? "bg-ink text-white" : "text-stone hover:bg-ivory hover:text-ink"}`}
              >
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
