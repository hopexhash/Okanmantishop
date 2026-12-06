import Link from "next/link";
import { getNavCategories } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { IconFacebook, IconWhatsApp, IconInstagram, IconMail, IconPhone, IconPin } from "../icons";
import { Logo, LogoMark } from "../logo";
import { NewsletterForm } from "./newsletter-form";
import { CookieSettingsButton } from "./cookie-consent";

export async function Footer() {
  const [s, cats] = await Promise.all([getSettings(), getNavCategories()]);
  const b = s.business;
  const col = "space-y-3 text-[0.92rem] text-white/85";
  const head = "mb-5 text-[0.7rem] font-bold uppercase tracking-[0.24em] text-white";
  const a = "link-underline hover:text-white";
  return (
    <footer className="relative mt-24 overflow-hidden bg-red text-white">
      <LogoMark variant="white" className="pointer-events-none absolute -right-24 -top-10 h-[34rem] w-auto opacity-[0.07]" />
      <div className="container-x relative">
        <div className="grid gap-12 border-b border-white/20 py-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo variant="white" className="mb-6 h-12 w-auto" />
            <p className="max-w-md text-white/85">{s.footer.description}</p>
            <p className="mt-6 font-display text-2xl italic text-white">“{s.footer.slogan}”</p>
            <div className="mt-8 flex flex-wrap items-center gap-2">
              {s.social.instagram && (
                <a href={s.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Okan Mantı op Instagram" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 transition-colors hover:border-white hover:bg-white hover:text-red">
                  <IconInstagram size={20} />
                </a>
              )}
              {s.social.facebook && (
                <a href={s.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Okan Mantı op Facebook" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 transition-colors hover:border-white hover:bg-white hover:text-red">
                  <IconFacebook size={20} />
                </a>
              )}
              {s.social.whatsapp && s.social.whatsapp.replace(/\D/g, "").length >= 8 && (
                <a
                  href={`https://wa.me/${s.social.whatsapp.replace(/\D/g, "").replace(/^00/, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Stuur Okan Mantı een bericht via WhatsApp"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-bold text-white shadow-[0_6px_16px_-6px_rgba(0,0,0,0.35)] transition-transform hover:scale-[1.04] hover:bg-[#1ebe5b]"
                >
                  <IconWhatsApp size={20} /> WhatsApp ons
                </a>
              )}
            </div>
          </div>
          <div className="lg:col-span-7">
            <p className="eyebrow mb-3 text-white/80!">Nieuwsbrief</p>
            <p className="mb-6 max-w-xl font-display text-3xl leading-tight sm:text-4xl">Acties en nieuws als eerste in je inbox.</p>
            <div className="max-w-xl">
              <NewsletterForm consentText={s.newsletter.consentText} source="footer" tone="dark" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 py-14 md:grid-cols-4">
          <div>
            <p className={head}>Winkel</p>
            <ul className={col}>
              <li><Link className={a} href="/winkel">Alle producten</Link></li>
              {cats.map((c) => (
                <li key={c.slug}><Link className={a} href={`/categorie/${c.slug}`}>{c.name}</Link></li>
              ))}
              <li><Link className={a} href="/winkel?sort=popular">Bestsellers</Link></li>
              <li><Link className={a} href="/allergenen">Allergeneninformatie</Link></li>
            </ul>
          </div>
          <div>
            <p className={head}>Klantenservice</p>
            <ul className={col}>
              <li><Link className={a} href="/contact">Contact</Link></li>
              <li><Link className={a} href="/veelgestelde-vragen">Veelgestelde vragen</Link></li>
              <li><Link className={a} href="/verzending">Verzending & bezorging</Link></li>
              <li><Link className={a} href="/retourneren">Retourneren</Link></li>
              <li><Link className={a} href="/account">Mijn account</Link></li>
            </ul>
          </div>
          <div>
            <p className={head}>Okan Mantı</p>
            <ul className={col}>
              <li><Link className={a} href="/over-ons">Over ons</Link></li>
              <li><Link className={a} href="/privacy">Privacybeleid</Link></li>
              <li><Link className={a} href="/cookies">Cookiebeleid</Link></li>
              <li><Link className={a} href="/algemene-voorwaarden">Algemene voorwaarden</Link></li>
              <li><CookieSettingsButton className={`${a} text-left`} /></li>
            </ul>
          </div>
          <div>
            <p className={head}>Contact</p>
            <ul className={col}>
              <li className="flex gap-3"><IconPin size={18} className="mt-0.5 flex-none text-white" /><span>{b.addressLine}<br />{b.city}, {b.country}</span></li>
              <li><a className="flex gap-3 hover:text-white" href={`tel:${b.phone.replace(/\s/g, "")}`}><IconPhone size={18} className="flex-none text-white" />{b.phone}</a></li>
              <li><a className="flex gap-3 hover:text-white" href={`mailto:${b.email}`}><IconMail size={18} className="flex-none text-white" />{b.email}</a></li>
              {b.openingHours.map((h) => (
                <li key={h.label} className="text-[0.85rem]"><span className="text-white">{h.label}</span><br />{h.hours}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/20 py-7 text-xs text-white/75 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {b.legalName || b.name}. Alle rechten voorbehouden.{b.kvk ? ` · KvK ${b.kvk}` : ""}{b.vatNumber ? ` · Btw ${b.vatNumber}` : ""}</p>
          <p>Prijzen in euro, inclusief btw.</p>
        </div>
      </div>
    </footer>
  );
}
