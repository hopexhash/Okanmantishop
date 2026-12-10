import Image from "next/image";
import Link from "@/i18n/link";
import { getNavCategories } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { IconFacebook, IconWhatsApp, IconInstagram, IconMail, IconPhone, IconPin } from "../icons";
import { Logo, LogoMark } from "../logo";
import { NewsletterForm } from "./newsletter-form";
import { CookieSettingsButton } from "./cookie-consent";
import { getT } from "@/i18n/server";

export async function Footer() {
  const [s, cats, t] = await Promise.all([getSettings(), getNavCategories(), getT()]);
  const b = s.business;
  const col = "space-y-3 text-[0.92rem] text-white/95";
  const head = "mb-5 text-[0.7rem] font-bold uppercase tracking-[0.24em] text-white";
  const a = "link-underline hover:text-white";
  return (
    <footer className="relative mt-24 overflow-hidden bg-red text-white">
      <LogoMark variant="white" className="pointer-events-none absolute -right-24 -top-10 h-[34rem] w-auto opacity-[0.07]" />
      <div className="container-x relative">
        <div className="grid gap-12 border-b border-white/20 py-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo variant="white" className="mb-6 h-12 w-auto" />
            <p className="max-w-md text-white/95">{s.footer.description}</p>
            <p className="mt-6 font-display text-2xl italic text-white">“{s.footer.slogan}”</p>
            <div className="mt-8 flex flex-wrap items-center gap-2">
              {s.social.instagram && (
                <a href={s.social.instagram} target="_blank" rel="noopener noreferrer" aria-label={t("footer.instagramLabel")} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 transition-colors hover:border-white hover:bg-white hover:text-red">
                  <IconInstagram size={20} />
                </a>
              )}
              {s.social.facebook && (
                <a href={s.social.facebook} target="_blank" rel="noopener noreferrer" aria-label={t("footer.facebookLabel")} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 transition-colors hover:border-white hover:bg-white hover:text-red">
                  <IconFacebook size={20} />
                </a>
              )}
              {s.social.whatsapp && s.social.whatsapp.replace(/\D/g, "").length >= 8 && (
                <a
                  href={`https://wa.me/${s.social.whatsapp.replace(/\D/g, "").replace(/^00/, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-bold text-[#06351b] shadow-[0_6px_16px_-6px_rgba(0,0,0,0.35)] transition-transform hover:scale-[1.04] hover:bg-[#1ebe5b]"
                >
                  <IconWhatsApp size={20} /> {t("footer.whatsappCta")}
                </a>
              )}
            </div>
            <Image src="/brand/helal-badge.webp" alt="Helal · حلال · Halal" width={800} height={800} sizes="(min-width: 640px) 13rem, 11rem" className="mt-10 h-44 w-44 sm:h-52 sm:w-52" />
          </div>
          <div className="w-full lg:col-span-7 lg:max-w-2xl lg:justify-self-end 3xl:max-w-3xl">
            <p className="eyebrow mb-3 text-white/95!">{t("footer.newsletterEyebrow")}</p>
            <p className="mb-6 font-display text-3xl leading-tight sm:text-4xl">{t("footer.newsletterTitle")}</p>
            <div>
              <NewsletterForm consentText={s.newsletter.consentText} source="footer" tone="dark" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-10 py-14 md:grid-cols-4">
          <div>
            <p className={head}>{t("footer.shop")}</p>
            <ul className={col}>
              <li><Link className={a} href="/producten">{t("footer.allProducts")}</Link></li>
              {cats.map((c) => (
                <li key={c.slug}><Link className={a} href={`/categorie/${c.slug}`}>{c.name}</Link></li>
              ))}
              <li><Link className={a} href="/producten?sort=popular">{t("footer.bestsellers")}</Link></li>
              <li><Link className={a} href="/allergenen">{t("footer.allergens")}</Link></li>
            </ul>
          </div>
          <div>
            <p className={head}>{t("footer.customerService")}</p>
            <ul className={col}>
              <li><Link className={a} href="/contact">{t("footer.contact")}</Link></li>
              <li><Link className={a} href="/veelgestelde-vragen">{t("footer.faq")}</Link></li>
              <li><Link className={a} href="/verzending">{t("footer.shipping")}</Link></li>
              <li><Link className={a} href="/retourneren">{t("footer.returns")}</Link></li>
              <li><Link className={a} href="/account">{t("footer.myAccount")}</Link></li>
            </ul>
          </div>
          <div>
            <p className={head}>Okan Foods</p>
            <ul className={col}>
              <li><Link className={a} href="/over-ons">{t("footer.about")}</Link></li>
              <li><Link className={a} href="/blog">{t("footer.blog")}</Link></li>
              <li><Link className={a} href="/zakelijk">{t("footer.business")}</Link></li>
              <li><Link className={a} href="/privacy">{t("footer.privacy")}</Link></li>
              <li><Link className={a} href="/cookies">{t("footer.cookies")}</Link></li>
              <li><Link className={a} href="/algemene-voorwaarden">{t("footer.terms")}</Link></li>
              <li><CookieSettingsButton className={`${a} text-left`} /></li>
            </ul>
          </div>
          <div>
            <p className={head}>{t("footer.contact")}</p>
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

        <div className="flex flex-col gap-3 border-t border-white/20 py-7 text-xs text-white/95 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {b.legalName || b.name}. {t("footer.rightsReserved")}{b.kvk ? ` · ${t("footer.kvk", { n: b.kvk })}` : ""}{b.vatNumber ? ` · ${t("footer.vat", { n: b.vatNumber })}` : ""}
            {" · "}
            <a href="https://wearehopi.nl" target="_blank" rel="noopener" className="link-underline whitespace-nowrap hover:text-white">
              Design by wearehopi.nl
            </a>
          </p>
          <p>{t("footer.pricesInclVat")}</p>
        </div>
      </div>
    </footer>
  );
}
