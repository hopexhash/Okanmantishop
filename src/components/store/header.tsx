import { getBestsellers, getNavCategories } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { effectiveUnitPrice } from "@/lib/pricing";
import { HeaderClient, type NavData } from "./header-client";
import { AnnouncementBar } from "./announcement-bar";

export async function Header({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [settings, categories, popular] = await Promise.all([getSettings(), getNavCategories(), getBestsellers(3)]);
  const nav: NavData = {
    categories: categories.map((c) => ({ slug: c.slug, name: c.name, description: c.description, image: c.image, showInNav: c.showInNav, count: c.productCount })),
    popular: popular.map((p) => ({
      slug: p.slug,
      name: p.name,
      subtitle: p.subtitle,
      image: p.image,
      imageAlt: p.imageAlt,
      price: effectiveUnitPrice(p),
    })),
    promo: settings.promo.enabled ? { title: settings.promo.title, href: settings.promo.href, image: settings.promo.image, cta: settings.promo.cta } : null,
  };
  return (
    <>
      {settings.announcement.enabled && settings.announcement.messages.length > 0 && (
        <AnnouncementBar messages={settings.announcement.messages} link={settings.announcement.link} />
      )}
      <HeaderClient nav={nav} isLoggedIn={isLoggedIn} phone={settings.business.phone} email={settings.business.email} />
    </>
  );
}
