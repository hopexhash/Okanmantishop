"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logout } from "@/app/actions/account";
import { LogoMark } from "../logo";

type NavItem = { href: string; label: string; badge?: keyof Badges; adminOnly?: boolean };
type Badges = { orders: number; reviews: number; messages: number };

const NAV: { title: string; items: NavItem[] }[] = [
  { title: "", items: [{ href: "/admin", label: "Dashboard" }] },
  {
    title: "Verkoop",
    items: [
      { href: "/admin/bestellingen", label: "Bestellingen", badge: "orders" },
      { href: "/admin/klanten", label: "Klanten" },
      { href: "/admin/kortingscodes", label: "Kortingscodes" },
      { href: "/admin/winkelwagens", label: "Verlaten winkelwagens" },
    ],
  },
  {
    title: "Catalogus",
    items: [
      { href: "/admin/producten", label: "Producten" },
      { href: "/admin/categorieen", label: "Categorieën" },
      { href: "/admin/reviews", label: "Reviews", badge: "reviews" },
    ],
  },
  {
    title: "Content",
    items: [
      { href: "/admin/content", label: "Homepage & website" },
      { href: "/admin/paginas", label: "Pagina's" },
      { href: "/admin/nieuwsbrief", label: "Nieuwsbrief" },
      { href: "/admin/berichten", label: "Berichten", badge: "messages" },
    ],
  },
  {
    title: "Instellingen",
    items: [
      { href: "/admin/verzending", label: "Verzending", adminOnly: true },
      { href: "/admin/instellingen", label: "Instellingen", adminOnly: true },
      { href: "/admin/e-mail", label: "E-maillog" },
      { href: "/admin/gebruikers", label: "Beheerders", adminOnly: true },
    ],
  },
];

export function AdminShell({ user, badges, children }: { user: { email: string; name: string; role: string }; badges: Badges; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const nav = (
    <nav aria-label="Beheermenu" className="space-y-6">
      {NAV.map((g) => (
        <div key={g.title || "main"}>
          {g.title && <p className="mb-2 px-3 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-white/40">{g.title}</p>}
          <ul className="space-y-0.5">
            {g.items
              .filter((i) => !i.adminOnly || user.role === "admin")
              .map((i) => {
                const active = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
                const n = i.badge ? badges[i.badge] : 0;
                return (
                  <li key={i.href}>
                    <Link
                      href={i.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between rounded-sm px-3 py-2 text-sm transition-colors ${active ? "bg-white/10 font-semibold text-white" : "text-white/70 hover:bg-white/5 hover:text-white"}`}
                    >
                      {i.label}
                      {n > 0 && <span className="rounded-full bg-red px-2 py-0.5 text-[0.65rem] font-bold text-white">{n}</span>}
                    </Link>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </nav>
  );
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[250px_1fr]">
      <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-3">Naar inhoud</a>
      <aside className="hidden bg-ink px-4 py-6 lg:sticky lg:top-0 lg:block lg:h-screen lg:overflow-y-auto">
        <Brand />
        <div className="mt-8">{nav}</div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-white/90 px-5 backdrop-blur lg:px-10">
          <button type="button" className="lg:hidden" onClick={() => setOpen(true)} aria-label="Menu openen" aria-expanded={open}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
          <Link href="/" target="_blank" className="text-sm font-semibold text-stone hover:text-ink">Bekijk webshop ↗</Link>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-stone sm:inline">{user.name}</span>
            <form action={logout}><button type="submit" className="font-semibold hover:text-red">Uitloggen</button></form>
          </div>
        </header>
        <main id="admin-main" className="mx-auto max-w-7xl px-5 py-8 lg:px-10">{children}</main>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Beheermenu">
          <button type="button" className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} aria-label="Menu sluiten" />
          <div className="absolute inset-y-0 left-0 w-72 overflow-y-auto bg-ink px-4 py-6">
            <Brand />
            <div className="mt-8">{nav}</div>
          </div>
        </div>
      )}
    </div>
  );
}

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-3 px-3">
      <LogoMark variant="white" className="h-8 w-8" />
      <span className="text-sm font-bold uppercase tracking-[0.2em] text-white">Beheer</span>
    </Link>
  );
}
