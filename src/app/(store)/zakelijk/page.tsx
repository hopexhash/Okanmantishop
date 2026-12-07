import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { pageAlternates } from "@/lib/seo-meta";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { BusinessEnquiryForm } from "@/components/store/business-enquiry-form";
import { SitOnEdge } from "@/components/mascot/scenes";
import { IconMail, IconPhone, IconWhatsApp, IconBag, IconPot, IconTruck, IconHand } from "@/components/icons";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("business.metaTitle"),
    description: t("business.metaDescription"),
    alternates: await pageAlternates("/zakelijk"),
  };
}

/**
 * Business / wholesale enquiry page. The copy only invites enquiries: no claims about existing
 * distribution, wholesale prices, delivery areas, partners or capacity.
 */
export default async function BusinessPage() {
  const [s, t] = await Promise.all([getSettings(), getT()]);
  const b = s.business;
  const wa = s.social.whatsapp?.replace(/\D/g, "").replace(/^00/, "") ?? "";
  const waHref = wa.length >= 8 ? `https://wa.me/${wa}?text=${encodeURIComponent(t("business.whatsappText"))}` : null;

  const who = [
    { icon: IconBag, title: t("business.whoRetailTitle"), text: t("business.whoRetailText") },
    { icon: IconPot, title: t("business.whoHorecaTitle"), text: t("business.whoHorecaText") },
    { icon: IconTruck, title: t("business.whoWholesaleTitle"), text: t("business.whoWholesaleText") },
    { icon: IconHand, title: t("business.whoOtherTitle"), text: t("business.whoOtherText") },
  ];
  const topics = (["Assortment", "Packaging", "Delivery", "Conditions"] as const).map((k) => ({
    title: t(`business.topic${k}Title`),
    text: t(`business.topic${k}Text`),
  }));
  const faq = [1, 2, 3, 4].map((n) => ({ q: t(`business.faq${n}Q`), a: t(`business.faq${n}A`) }));

  return (
    <div className="container-x pb-10 pt-8">
      <Breadcrumbs items={[{ name: t("business.breadcrumb"), path: "/zakelijk" }]} />

      {/* Intro */}
      <div className="mt-10 max-w-3xl">
        <p className="eyebrow eyebrow-rule">{t("business.eyebrow")}</p>
        <h1 className="display-lg mt-4">{t("business.title")}</h1>
        <p className="mt-5 text-lg text-ink-soft">{t("business.intro")}</p>
        <a href="#aanvraag" className="btn btn-primary mt-8">{t("business.introCta")}</a>
      </div>

      {/* Who it's for */}
      <section className="mt-20" aria-labelledby="biz-who">
        <p className="eyebrow eyebrow-rule">{t("business.whoEyebrow")}</p>
        <h2 id="biz-who" className="display-md mt-4">{t("business.whoTitle")}</h2>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {who.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-sm bg-ivory p-6">
              <Icon className="text-red" />
              <h3 className="mt-4 font-display text-2xl">{title}</h3>
              <p className="mt-2 text-sm text-ink-soft">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Topics to discuss */}
      <section className="mt-20 grid gap-10 lg:grid-cols-12" aria-labelledby="biz-topics">
        <div className="lg:col-span-4">
          <p className="eyebrow eyebrow-rule">{t("business.topicsEyebrow")}</p>
          <h2 id="biz-topics" className="display-md mt-4">{t("business.topicsTitle")}</h2>
          <p className="mt-4 text-ink-soft">{t("business.topicsIntro")}</p>
        </div>
        <ul className="grid gap-x-8 gap-y-6 border-t border-line pt-6 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
          {topics.map((tp, i) => (
            <li key={tp.title} className="flex gap-4">
              <span className="font-display text-2xl text-red" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
              <span>
                <strong className="block">{tp.title}</strong>
                <span className="text-sm text-ink-soft">{tp.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Form + direct contact */}
      <section id="aanvraag" className="mt-16 grid scroll-mt-28 gap-14 lg:grid-cols-12" aria-labelledby="biz-form">
        <div className="lg:col-span-7">
          <div className="relative mt-24 rounded-sm bg-ivory p-7 sm:p-10 lg:mt-28">
            <SitOnEdge size="clamp(7.5rem, 10vw, 11rem)" className="right-6" bubble="Merhaba!" bubbleSide="left" />
            <h2 id="biz-form" className="font-display text-3xl">{t("business.formTitle")}</h2>
            <p className="mt-2 text-sm text-stone">{t("business.formIntro")}</p>
            <BusinessEnquiryForm />
          </div>
        </div>
        <aside className="lg:col-span-4 lg:col-start-9 lg:pt-28" aria-labelledby="biz-direct">
          <h2 id="biz-direct" className="font-display text-3xl">{t("business.directTitle")}</h2>
          <p className="mt-3 text-ink-soft">{t("business.directText")}</p>
          <ul className="mt-8 space-y-5">
            {b.phone && (
              <li className="flex gap-4">
                <IconPhone className="mt-1 flex-none text-red" />
                <span><span className="block text-xs font-semibold uppercase tracking-[0.14em] text-stone">{t("business.call")}</span><a href={`tel:${b.phone.replace(/[^\d+]/g, "")}`} className="link-underline">{b.phone}</a></span>
              </li>
            )}
            {b.email && (
              <li className="flex gap-4">
                <IconMail className="mt-1 flex-none text-red" />
                <span><span className="block text-xs font-semibold uppercase tracking-[0.14em] text-stone">{t("business.mail")}</span><a href={`mailto:${b.email}?subject=${encodeURIComponent(t("business.metaTitle"))}`} className="link-underline">{b.email}</a></span>
              </li>
            )}
            {waHref && (
              <li className="flex gap-4">
                <IconWhatsApp className="mt-1 flex-none text-red" />
                <span><span className="block text-xs font-semibold uppercase tracking-[0.14em] text-stone">{t("business.whatsapp")}</span><a href={waHref} target="_blank" rel="noopener noreferrer" className="link-underline">{s.social.whatsapp}</a></span>
              </li>
            )}
          </ul>
        </aside>
      </section>

      {/* FAQ */}
      <section className="mt-20 grid gap-10 lg:grid-cols-12" aria-labelledby="biz-faq">
        <div className="lg:col-span-4">
          <p className="eyebrow eyebrow-rule">{t("business.faqEyebrow")}</p>
          <h2 id="biz-faq" className="display-md mt-4">{t("business.faqTitle")}</h2>
        </div>
        <div className="divide-y divide-line border-y border-line lg:col-span-7 lg:col-start-6">
          {faq.map((f, i) => (
            <details key={f.q} className="group py-1" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-xl marker:hidden sm:text-2xl [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-full border border-line text-red transition-transform duration-300 group-open:rotate-45">+</span>
              </summary>
              <p className="pb-6 text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
