import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { canonicalUrl, pageMetadata } from "@/lib/seo-meta";
import { JsonLd, webPageJsonLd } from "@/lib/seo";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { ContactForm } from "@/components/store/contact-form";
import { SitOnEdge } from "@/components/mascot/scenes";
import { IconClock, IconFacebook, IconInstagram, IconMail, IconPhone, IconPin } from "@/components/icons";
import { getLocale, getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMetadata({ path: "/contact", title: t("seo.contactTitle"), description: t("seo.contactDescription") });
}

export default async function ContactPage() {
  const [s, t, locale, url] = await Promise.all([getSettings(), getT(), getLocale(), canonicalUrl("/contact")]);
  const b = s.business;
  return (
    <div className="container-x pb-10 pt-8">
      <JsonLd data={webPageJsonLd("ContactPage", { url, name: t("seo.contactTitle"), description: t("seo.contactDescription"), locale })} />
      <Breadcrumbs items={[{ name: t("contact.breadcrumb"), path: "/contact" }]} />
      <div className="mt-10 grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="eyebrow eyebrow-rule">{t("contact.eyebrow")}</p>
          <h1 className="display-lg mt-4">{t("contact.title")}</h1>
          <p className="mt-5 text-lg text-ink-soft">{t("contact.intro")}</p>
          <ul className="mt-10 space-y-6">
            <li className="flex gap-4">
              <IconPin className="mt-1 flex-none text-red" />
              <span><strong className="block">{b.name}</strong>{b.addressLine}<br />{b.city}, {b.country}</span>
            </li>
            <li className="flex gap-4">
              <IconPhone className="mt-1 flex-none text-red" />
              <a href={`tel:${b.phone.replace(/\s/g, "")}`} className="link-underline">{b.phone}</a>
            </li>
            <li className="flex gap-4">
              <IconMail className="mt-1 flex-none text-red" />
              <a href={`mailto:${b.email}`} className="link-underline">{b.email}</a>
            </li>
            <li className="flex gap-4">
              <IconClock className="mt-1 flex-none text-red" />
              <dl className="grid grid-cols-[auto_auto] gap-x-6 gap-y-1">
                {b.openingHours.map((h) => (
                  <div key={h.label} className="contents">
                    <dt>{h.label}</dt>
                    <dd className="font-semibold">{h.hours}</dd>
                  </div>
                ))}
              </dl>
            </li>
          </ul>
          <div className="mt-10 flex gap-2">
            {s.social.instagram && <a href={s.social.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm"><IconInstagram size={18} /> Instagram</a>}
            {s.social.facebook && <a href={s.social.facebook} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm"><IconFacebook size={18} /> Facebook</a>}
          </div>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <div className="relative mt-28 rounded-sm bg-ivory p-7 sm:p-10 lg:mt-36">
            <SitOnEdge size="clamp(7.5rem, 10vw, 11rem)" className="right-6" bubble="Merhaba!" bubbleSide="left" />
            <p className="font-display text-3xl">{t("contact.formTitle")}</p>
            <p className="mt-2 text-sm text-stone">{t("contact.formIntro")}</p>
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
