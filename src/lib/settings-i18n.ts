import type { SiteSettings } from "./settings";

type DeepPartial<T> = { [K in keyof T]?: T[K] extends (infer U)[] ? DeepPartial<U>[] : T[K] extends object ? DeepPartial<T[K]> : T[K] };
export type SettingsOverlay = DeepPartial<SiteSettings>;

/**
 * Default English and Turkish versions of the text settings (Dutch is the base in DEFAULT_SETTINGS).
 * Admin edits per language are stored in the "i18n" settings row and override these.
 */
export const DEFAULT_I18N: Record<"en" | "tr", SettingsOverlay> = {
  en: {
    business: {
      tagline: "Türkiye'nin lezzetleri, sofranıza.",
      openingHours: [
        { label: "Monday – Friday", hours: "08:30 – 18:00" },
        { label: "Saturday", hours: "10:00 – 16:00" },
      ],
    },
    announcement: {
      messages: [
        "Discover our Turkish specialities",
        "Türkiye'nin lezzetleri, sofranıza",
        "Take a look at our latest products",
      ],
    },
    hero: {
      eyebrow: "Since 2019 · Turkish specialities",
      title: "Authentic Turkish specialities, made with love.",
      text: "From Kayseri mantısı to patatesli hingel: Turkish mantı made to our mothers' recipes. Frozen, and on the table in about 10 minutes.",
      primaryCta: "Discover our products",
      secondaryCta: "View bestsellers",
      imageAlt: "Turkish table with mantı on a copper tray, simit, poğaça, lahmacun, baklava and Turkish tea",
    },
    home: {
      storyEyebrow: "Since 2019",
      storyTitle: "The perfect taste in every bite.",
      storyText:
        "Okan Foods, formerly Okan Mantı, has been making Turkish specialities since 2019. Our heart lies with mantı, one of the best-loved dishes of traditional Turkish cuisine: along the Silk Road, from China to Anatolia, more than a hundred kinds are made. We took our inspiration from our mothers: to make mantı just as we know it from home, we have made every investment our craft demands, with the utmost care for health and hygiene.",
      whyTitle: "Why Okan Foods?",
      whyItems: [
        {
          title: "Practical",
          text: "Frozen mantı made to our mothers' recipes: straight from the freezer into boiling water, and on the table in about 10 minutes.",
        },
        {
          title: "A familiar taste",
          text: "The flavours we grew up with, at every table. Every day, Okan Foods invites you to your mother's table.",
        },
        {
          title: "Halal",
          text: "Since the day we started, we have held firm to our halal principle. You deserve the best, and we do everything we can to deliver it.",
        },
        {
          title: "Craftsmanship since 2019",
          text: "Since 2019 we have been making Turkish specialities with the utmost care for quality, health and hygiene.",
        },
      ],
    },
    promo: {
      eyebrow: "From the kitchens of Kayseri",
      title: "Small mantı, great craftsmanship.",
      text: "Filled with spiced minced beef and onion, ready to cook. Serve with yoghurt and paprika sauce.",
      cta: "Order Kayseri mantısı",
    },
    newsletter: {
      title: "Stay up to date with offers and discounts",
      text: "Be the first to hear about new products, offers and discounts from Okan Foods.",
      consentText:
        "I agree to receive the Okan Foods newsletter by email. You can unsubscribe at any time via the link in every email.",
    },
    footer: {
      description:
        "Since 2019, Okan Foods has been bringing authentic Turkish specialities to your table, made to our mothers' recipes.",
    },
    seo: {
      defaultTitle: "Okan Foods — Order Turkish specialities online | Since 2019",
      titleTemplate: "%s | Okan Foods",
      defaultDescription:
        "Order authentic Turkish specialities online from Okan Foods, such as Kayseri mantısı and patatesli hingel. Since 2019.",
    },
  },
  tr: {
    business: {
      tagline: "Türkiye'nin lezzetleri, sofranıza.",
      openingHours: [
        { label: "Pazartesi – Cuma", hours: "08:30 – 18:00" },
        { label: "Cumartesi", hours: "10:00 – 16:00" },
      ],
    },
    announcement: {
      messages: [
        "Türk lezzetlerimizi keşfedin",
        "Türkiye'nin lezzetleri, sofranıza",
        "En yeni ürünlerimize göz atın",
      ],
    },
    hero: {
      eyebrow: "2019'dan beri · Türk lezzetleri",
      title: "Sevgiyle hazırlanan otantik Türk lezzetleri.",
      text: "Kayseri mantısından patatesli hingele: annelerimizin tarifleriyle Türk mantısı. Dondurulmuş, yaklaşık 10 dakikada sofranızda.",
      primaryCta: "Ürünlerimizi keşfedin",
      secondaryCta: "Çok satanları görün",
      imageAlt: "Bakır tepside mantı, simit, poğaça, lahmacun, baklava ve Türk çayıyla Türk sofrası",
    },
    home: {
      storyEyebrow: "2019'dan beri",
      storyTitle: "Her lokmada mükemmel lezzet.",
      storyText:
        "Eski adıyla Okan Mantı olan Okan Foods, 2019'dan beri Türk lezzetleri üretiyor. Kalbimiz, geleneksel Türk mutfağının en sevilen yemeklerinden biri olan mantıda: Çin'den Anadolu'ya uzanan İpek Yolu boyunca yüzden fazla çeşidi yapılır. İlhamımızı annelerimizden aldık: mantıyı evden bildiğimiz gibi yapabilmek için, sağlığa ve hijyene en üst düzeyde özen göstererek mesleğimizin gerektirdiği tüm yatırımları yaptık.",
      whyTitle: "Neden Okan Foods?",
      whyItems: [
        {
          title: "Pratik",
          text: "Annelerimizin tarifleriyle dondurulmuş mantı: dondurucudan doğrudan kaynar suya, yaklaşık 10 dakikada sofranızda.",
        },
        {
          title: "Bildiğiniz lezzet",
          text: "Büyüdüğümüz lezzetler her sofrada. Okan Foods sizi her gün annenizin sofrasına davet ediyor.",
        },
        {
          title: "Helal",
          text: "Kuruluşumuzdan bu yana helal ilkemizden hiç ödün vermedik. En iyisini hak ediyorsunuz; biz de bunu sunmak için elimizden gelenin en iyisini yapıyoruz.",
        },
        {
          title: "2019'dan beri ustalık",
          text: "2019'dan bu yana Türk lezzetlerini kaliteye, sağlığa ve hijyene en üst düzeyde özen göstererek üretiyoruz.",
        },
      ],
    },
    promo: {
      eyebrow: "Kayseri mutfağından",
      title: "Küçük mantı, büyük ustalık.",
      text: "Baharatlı dana kıyma ve soğanla doldurulmuş, pişirmeye hazır. Yoğurt ve kırmızı biber sosuyla servis edin.",
      cta: "Kayseri mantısı sipariş edin",
    },
    newsletter: {
      title: "Kampanya ve indirimlerden haberdar olun",
      text: "Okan Foods'un yeni ürünleri, kampanyaları ve indirimleriyle ilgili haberleri ilk siz alın.",
      consentText:
        "Okan Foods bültenini e-posta ile almayı kabul ediyorum. Her e-postadaki bağlantı aracılığıyla istediğiniz zaman abonelikten çıkabilirsiniz.",
    },
    footer: {
      description:
        "Okan Foods, 2019'dan bu yana annelerimizin tarifleriyle hazırlanan otantik Türk lezzetlerini sofranıza getiriyor.",
    },
    seo: {
      defaultTitle: "Okan Foods — Türk lezzetlerini online sipariş edin | 2019'dan beri",
      titleTemplate: "%s | Okan Foods",
      defaultDescription:
        "Kayseri mantısı ve patatesli hingel gibi otantik Türk lezzetlerini Okan Foods'tan online sipariş edin. 2019'dan beri.",
    },
  },
};
