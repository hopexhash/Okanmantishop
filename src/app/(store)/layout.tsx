import { Header } from "@/components/store/header";
import { Footer } from "@/components/store/footer";
import { ShopStateProvider } from "@/components/store/shop-state";
import { CartDrawer } from "@/components/store/cart-drawer";
import { CookieConsent } from "@/components/store/cookie-consent";
import { RevealObserver } from "@/components/store/reveal";
import { ScrollToTop } from "@/components/store/scroll-top";
import { getCurrentUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { JsonLd, organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import { getLocale, getT } from "@/i18n/server";

// Storefront reads live catalogue/settings data so admin edits show immediately.
export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [user, settings, t, locale] = await Promise.all([getCurrentUser(), getSettings(), getT(), getLocale()]);
  const an = settings.analytics;
  return (
    <ShopStateProvider isLoggedIn={!!user}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        {t("common.skipToContent")}
      </a>
      <Header isLoggedIn={!!user} />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer />
      <CartDrawer />
      <CookieConsent
        tags={{
          gaId: an.gaMeasurementId || undefined,
          gtmId: an.gtmContainerId || undefined,
          adsId: an.googleAdsId || undefined,
          adsLabel: an.googleAdsConversionLabel || undefined,
        }}
      />
      {/* Site verification (React hoists <meta> to <head>); only rendered when filled in under Admin → Instellingen → Analytics. */}
      {an.searchConsoleVerification && <meta name="google-site-verification" content={an.searchConsoleVerification} />}
      {an.bingVerification && <meta name="msvalidate.01" content={an.bingVerification} />}
      <RevealObserver />
      <ScrollToTop />
      <JsonLd data={[organizationJsonLd(settings), websiteJsonLd(settings, locale)]} />
    </ShopStateProvider>
  );
}
