import type { Namespace } from "../config";

/**
 * Namespace "seo". Keys are used as t("seo.<key>"). Dutch is the source text.
 * Titles WITHOUT "Okan Foods" get " | Okan Foods" from the title template; titles that contain the
 * brand (home) are used as-is. Descriptions: about 120–155 characters, written for the searcher.
 */
const ns: Namespace = {
  nl: {
    homeTitle: "Turkse producten online kopen: mantı & diepvries | Okan Foods",
    homeDescription:
      "Turkse diepvriesproducten online bij Okan Foods: authentieke Kayseri mantı en patatesli hingel, helal en gemaakt zoals bij moeder thuis. Sinds 2019.",
    productsTitle: "Alle producten: Turkse mantı & diepvriesproducten",
    productsDescription:
      "Bekijk het assortiment van Okan Foods: Turkse diepvriesproducten zoals Kayseri mantı met rundergehakt en patatesli hingel met aardappel.",
    contactTitle: "Contact: vragen over onze Turkse producten",
    contactDescription:
      "Vragen over onze Turkse mantı, ingrediënten of je bestelling? Neem contact op met Okan Foods in Amsterdam per e-mail, telefoon of via het formulier.",
    allergensTitle: "Allergenen & ingrediënten van onze Turkse mantı",
    allergensDescription:
      "Per product de ingrediënten en allergenen van Okan Foods op één pagina: Kayseri mantı, patatesli hingel en andere Turkse diepvriesproducten.",
    faqTitle: "Veelgestelde vragen over mantı & bestellen",
    faqDescription:
      "Antwoorden op veelgestelde vragen over Turkse mantı van Okan Foods: bereiden, serveren, ingrediënten, allergenen, helal en contact.",
    categoryTitle: "{name} kopen – Turkse diepvries",
    categoryDescription: "{name} online kopen bij Okan Foods: authentieke Turkse diepvriesproducten, helal en gemaakt volgens traditioneel recept.",
    productTitle: "{name} kopen – Turkse diepvries",
    productDescription: "{name} van Okan Foods: authentiek Turks diepvriesproduct, helal en gemaakt volgens het recept van onze moeders.",
    pageDescription: "{title} – Okan Foods, authentieke Turkse specialiteiten en diepvriesproducten sinds 2019.",
  },
  en: {
    homeTitle: "Turkish food products online: mantı & frozen food | Okan Foods",
    homeDescription:
      "Turkish frozen food online from Okan Foods: authentic Kayseri mantı (Turkish dumplings) and patatesli hingel, halal and made like mum's. Since 2019.",
    productsTitle: "All products: Turkish dumplings & frozen food",
    productsDescription:
      "Browse the Okan Foods range of Turkish frozen food: Kayseri mantı dumplings with minced beef and patatesli hingel with a potato filling.",
    contactTitle: "Contact us: questions about our Turkish food",
    contactDescription:
      "Questions about our Turkish mantı, ingredients or your order? Get in touch with Okan Foods in Amsterdam by email, phone or the contact form.",
    allergensTitle: "Allergens & ingredients of our Turkish mantı",
    allergensDescription:
      "Ingredients and allergens for every Okan Foods product on one page: Kayseri mantı, patatesli hingel and our other Turkish frozen food.",
    faqTitle: "FAQ: Turkish dumplings (mantı) & ordering",
    faqDescription:
      "Answers to common questions about Okan Foods' Turkish dumplings (mantı): cooking, serving, ingredients, allergens, halal and how to reach us.",
    categoryTitle: "Buy {name} – Turkish frozen food",
    categoryDescription: "Buy {name} online from Okan Foods: authentic Turkish frozen food, halal and made to a traditional family recipe.",
    productTitle: "Buy {name} – Turkish frozen food",
    productDescription: "{name} by Okan Foods: authentic Turkish frozen food, halal and made to our mothers' traditional recipe.",
    pageDescription: "{title} – Okan Foods, authentic Turkish specialities and frozen food since 2019.",
  },
  tr: {
    homeTitle: "Türk ürünleri online: Kayseri mantısı ve hingel | Okan Foods",
    homeDescription:
      "Hollanda'da Türk ürünleri: Okan Foods'tan helal Kayseri mantısı ve patatesli hingel. Annelerimizin tarifiyle, 2019'dan beri dondurulmuş lezzetler.",
    productsTitle: "Tüm ürünler: mantı ve dondurulmuş Türk ürünleri",
    productsDescription:
      "Okan Foods ürünlerini keşfedin: kıymalı Kayseri mantısı ve patatesli hingel gibi dondurulmuş Türk ürünleri, Hollanda'da online.",
    contactTitle: "İletişim: Türk ürünlerimizle ilgili sorularınız",
    contactDescription:
      "Mantılarımız, içerikleri ya da siparişiniz hakkında sorunuz mu var? Amsterdam'daki Okan Foods'a e-posta, telefon veya form ile ulaşın.",
    allergensTitle: "Mantılarımızın alerjen ve içerik bilgileri",
    allergensDescription:
      "Tüm Okan Foods ürünlerinin içindekiler ve alerjenleri tek sayfada: Kayseri mantısı, patatesli hingel ve diğer dondurulmuş Türk ürünleri.",
    faqTitle: "Sıkça sorulan sorular: mantı ve sipariş",
    faqDescription:
      "Okan Foods Kayseri mantısı hakkında sık sorulan sorular: pişirme, servis, içindekiler, alerjenler, helal üretim ve bize nasıl ulaşabileceğiniz.",
    categoryTitle: "{name} satın al – dondurulmuş Türk ürünleri",
    categoryDescription: "{name} online satın alın: Okan Foods'tan helal, geleneksel tarifle hazırlanmış otantik dondurulmuş Türk ürünleri.",
    productTitle: "{name} satın al – dondurulmuş Türk ürünü",
    productDescription: "Okan Foods {name}: annelerimizin tarifiyle hazırlanan helal ve otantik dondurulmuş Türk lezzeti.",
    pageDescription: "{title} – Okan Foods, 2019'dan beri otantik Türk lezzetleri ve dondurulmuş ürünler.",
  },
};

export default ns;
