"use client";

import Link from "@/i18n/link";
import { useInternalPathname } from "@/i18n/link";
import { useT } from "@/i18n/client";

const LINKS = [
  { href: "/account", key: "account.navOverview" },
  { href: "/account/bestellingen", key: "account.navOrders" },
  { href: "/account/adressen", key: "account.navAddresses" },
  { href: "/account/gegevens", key: "account.navDetails" },
  { href: "/verlanglijst", key: "account.navWishlist" },
];

export function AccountNav() {
  const path = useInternalPathname();
  const t = useT();
  return (
    <nav aria-label={t("account.navLabel")} className="-mx-5 overflow-x-auto px-5 lg:mx-0 lg:px-0">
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
                {t(l.key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
