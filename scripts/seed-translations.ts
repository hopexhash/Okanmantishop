import type { Translations } from "../src/db/schema";

/** English and Turkish translations of the seeded catalogue and pages, keyed by slug. Dutch is the base. */

const DRAFT_NOTICE_EN =
  "> Draft text: this page must be checked and completed by Okan Foods before the webshop goes live.";
const DRAFT_NOTICE_TR =
  "> Taslak metin: Bu sayfa, online mağaza yayına girmeden önce Okan Foods tarafından kontrol edilip tamamlanmalıdır.";

export const productTranslations: Record<string, Translations> = {
  "kayseri-mantisi": {
    en: {
      name: "Kayseri Mantısı",
      subtitle: "Mantı with spiced minced beef and onion",
      shortDescription: "Frozen fresh mantı, filled with spiced minced beef and onion.",
      description: `Mantı is one of the best-loved dishes of traditional Turkish cuisine. The dough is filled with minced meat and folded closed in a distinctive way. The cooked mantı is served with yoghurt and a tomato purée sauce; this is how all of Türkiye knows the mantı of Kayseri province, although the way it is prepared varies from region to region.

Mantı takes a lot of work to make, but it is every bit as delicious. Depending on the variety, mantı is boiled or baked in the oven. Our Kayseri mantısı is frozen fresh and ready to cook.`,
      ingredients:
        "Dough 34% (pasteurised egg 5.8%, wheat flour, water, salt), filling (beef 80%, onion 20%, breadcrumbs (wheat flour, salt), salt, spices).",
      allergens: "Wheat (gluten), egg.",
      preparation:
        "Place 800 g of mantı (about 4 portions) straight from frozen into boiling salted water and cook over a medium heat for about 10 minutes. Serve hot with yoghurt and paprika sauce.",
      servings: "800 g is about 4 portions (according to the preparation instructions)",
      seoTitle: "Order Kayseri mantısı — Turkish mantı with minced beef",
      seoDescription:
        "Order authentic Kayseri mantısı from Okan Foods: frozen fresh Turkish mantı with spiced minced beef and onion. Ready in about 10 minutes.",
    },
    tr: {
      name: "Kayseri Mantısı",
      subtitle: "Baharatlı dana kıyma ve soğanlı mantı",
      shortDescription: "Baharatlı dana kıyma ve soğanla doldurulmuş, dondurulmuş taze mantı.",
      description: `Mantı, geleneksel Türk mutfağının en sevilen yemeklerinden biridir. Hamurun içine kıyma konur ve kendine özgü bir şekilde kapatılır. Haşlanan mantı, yoğurt ve salçalı sosla servis edilir; Kayseri ilinin mantısı tüm Türkiye'de böyle bilinir, ancak hazırlanışı yöreden yöreye farklılık gösterir.

Mantının yapımı zahmetlidir ama bir o kadar da lezzetlidir. Çeşidine göre mantı haşlanır ya da fırında pişirilir. Kayseri mantımız dondurulmuş taze olup pişirmeye hazırdır.`,
      ingredients:
        "Hamur %34 (pastörize yumurta %5,8, buğday unu, su, tuz), iç harcı (dana eti %80, soğan %20, galeta unu (buğday unu, tuz), tuz, baharatlar).",
      allergens: "Buğday (gluten), yumurta.",
      preparation:
        "800 g mantıyı (yaklaşık 4 porsiyon) donmuş halde kaynayan tuzlu suya koyun ve orta ateşte yaklaşık 10 dakika pişirin. Yoğurt ve kırmızı biber sosuyla sıcak servis edin.",
      servings: "800 g yaklaşık 4 porsiyondur (hazırlanış talimatına göre)",
      seoTitle: "Kayseri mantısı sipariş edin — Dana kıymalı Türk mantısı",
      seoDescription:
        "Okan Foods'tan otantik Kayseri mantısı sipariş edin: baharatlı dana kıyma ve soğanlı, dondurulmuş taze Türk mantısı. Yaklaşık 10 dakikada hazır.",
    },
  },
  "patatesli-hingel": {
    en: {
      name: "Patatesli Hingel",
      subtitle: "Hingel filled with potato",
      shortDescription: "Frozen hingel, filled with potato and onion.",
      description: `A traditional taste for anyone who wants to try different kinds of mantı: hingel. Hingel originally comes from Georgian cuisine, but you will find it in many regions under different names. In Sivas it is called Hambal; elsewhere it is known as Hingel, Çerkez or Metez. Hingel is made with meat or potato, and its shape sets it apart from other mantı.

The cooked hingel is served with hot butter and tomato sauce. With a little garlic in particular, hingel is irresistible.`,
      ingredients:
        "Dough 80% (hen's egg 5.8%, wheat flour, water, salt). Filling: potato filling (potato 90%, onion 10%), (wheat flour, salt), salt, spices.",
      allergens: "Wheat (gluten), egg.",
      preparation:
        "Place 1000 g of frozen mantı (about 5 portions) into boiling salted water and cook over a medium heat for about 8 minutes. Serve hot with melted butter and yoghurt and paprika sauce.",
      servings: "1000 g is about 5 portions (according to the preparation instructions)",
      seoTitle: "Order patatesli hingel — Turkish hingel with potato",
      seoDescription:
        "Order patatesli hingel from Okan Foods: frozen fresh hingel filled with potato and onion. Ready in about 8 minutes.",
    },
    tr: {
      name: "Patatesli Hingel",
      subtitle: "Patatesle doldurulmuş hingel",
      shortDescription: "Patates ve soğanla doldurulmuş, dondurulmuş hingel.",
      description: `Farklı mantı çeşitlerini denemek isteyenler için geleneksel bir lezzet: hingel. Hingel aslen Gürcü mutfağından gelir, ancak birçok yörede farklı adlarla karşınıza çıkar. Sivas'ta Hambal denir; başka yerlerde Hingel, Çerkez ya da Metez olarak bilinir. Hingel etle veya patatesle hazırlanır ve şekliyle diğer mantılardan ayrılır.

Haşlanan hingel, kızgın tereyağı ve domates sosuyla servis edilir. Özellikle biraz sarımsakla hingele karşı koymak imkânsızdır.`,
      ingredients:
        "Hamur %80 (tavuk yumurtası %5,8, buğday unu, su, tuz). İç harcı: patates dolgusu (patates %90, soğan %10), (buğday unu, tuz), tuz, baharatlar.",
      allergens: "Buğday (gluten), yumurta.",
      preparation:
        "1000 g dondurulmuş mantıyı (yaklaşık 5 porsiyon) kaynayan tuzlu suya koyun ve orta ateşte yaklaşık 8 dakika pişirin. Eritilmiş tereyağı ile yoğurt ve kırmızı biber sosuyla sıcak servis edin.",
      servings: "1000 g yaklaşık 5 porsiyondur (hazırlanış talimatına göre)",
      seoTitle: "Patatesli hingel sipariş edin — Patatesli Türk hingeli",
      seoDescription:
        "Okan Foods'tan patatesli hingel sipariş edin: patates ve soğanla doldurulmuş, dondurulmuş taze hingel. Yaklaşık 8 dakikada hazır.",
    },
  },
};

export const categoryTranslations: Record<string, Translations> = {
  manti: {
    en: {
      name: "Mantı",
      description:
        "Traditional Turkish mantı: small, hand-folded parcels of dough, frozen fresh and ready to cook.",
      seoTitle: "Order Turkish mantı — Kayseri mantısı & hingel",
      seoDescription:
        "Order Turkish mantı online: Kayseri mantısı with minced beef and patatesli hingel with a potato filling. Frozen fresh from Okan Foods.",
    },
    tr: {
      name: "Mantı",
      description:
        "Geleneksel Türk mantısı: elle kapatılan küçük hamur bohçaları; dondurulmuş taze ve pişirmeye hazır.",
      seoTitle: "Türk mantısı sipariş edin — Kayseri mantısı ve hingel",
      seoDescription:
        "Türk mantısını online sipariş edin: dana kıymalı Kayseri mantısı ve patates dolgulu patatesli hingel. Okan Foods'tan dondurulmuş taze.",
    },
  },
  borek: {
    en: {
      name: "Börek",
      description: "Turkish börek. (Not yet in our range — activate this category once there are products.)",
    },
    tr: {
      name: "Börek",
      description: "Türk böreği. (Henüz ürün yelpazemizde yok — ürünler eklendiğinde bu kategoriyi etkinleştirin.)",
    },
  },
  "turkse-specialiteiten": {
    en: {
      name: "Turkish specialities",
      description: "Other Turkish specialities. (Not yet in our range.)",
    },
    tr: {
      name: "Türk lezzetleri",
      description: "Diğer Türk lezzetleri. (Henüz ürün yelpazemizde yok.)",
    },
  },
};

export const pageTranslations: Record<string, Translations> = {
  "over-ons": {
    en: {
      title: "About Okan Foods",
      intro: "Türkiye'nin lezzetleri, sofranıza: the flavours of Türkiye, at your table.",
      body: `## Since 2019

Mantı is the oldest and most traditional dish of Anatolian cuisine. We put all our craftsmanship into making mantı that tastes just like our mothers' did.

## Inspired by our mothers

To produce mantı, the indispensable dish of traditional Turkish cuisine, we have made every investment our sector demands. In every bite we bring you the perfect taste, with the utmost care for health and hygiene.

## The taste you know

The flavours we grew up with can be enjoyed at every table. "That's exactly it": the taste you recognise is the taste you know. Every day, whatever the circumstances, Okan Foods invites you to your mother's table.

## Halal

Our meat comes from animals slaughtered on our own behalf. Since the day we started, we have never departed from our halal principle. Because you deserve the best, and we do everything we can to deliver it.

## Mantı: a universal taste

Across the vast region where the Silk Road runs from China to Anatolia, more than 100 kinds of mantı are made. Mantı is eaten in 12 countries in different ways and has become a universal taste.`,
      seoTitle: "About us — Okan Foods, Turkish specialities since 2019",
      seoDescription:
        "Since 2019, Okan Foods has been making traditional Turkish mantı, inspired by our mothers' recipe. Halal and made with care for hygiene.",
    },
    tr: {
      title: "Okan Foods Hakkında",
      intro: "Türkiye'nin lezzetleri, sofranıza.",
      body: `## 2019'dan beri

Mantı, Anadolu mutfağının en eski ve en geleneksel yemeğidir. Annelerimizin elinden çıkmış gibi mantı yapabilmek için tüm ustalığımızı ortaya koyuyoruz.

## Annelerimizden ilham aldık

Geleneksel Türk mutfağının vazgeçilmez yemeği olan mantıyı üretebilmek için sektörümüzün gerektirdiği tüm yatırımları yaptık. Sağlığa ve hijyene en üst düzeyde özen göstererek her lokmada size mükemmel lezzeti sunuyoruz.

## Bildiğiniz lezzet

Büyüdüğümüz lezzetleri her sofrada tadabilirsiniz. "İşte tam olarak bu": tanıdığınız lezzet, bildiğiniz lezzettir. Okan Foods sizi her gün, her koşulda annenizin sofrasına davet ediyor.

## Helal

Etimizi kendi kestirdiğimiz hayvanlardan temin ediyoruz. Kuruluşumuzdan bu yana helal ilkemizden hiç ödün vermedik. Çünkü siz en iyisini hak ediyorsunuz; biz de bunu sunmak için elimizden gelenin en iyisini yapıyoruz.

## Mantı: evrensel bir lezzet

İpek Yolu'nun Çin'den Anadolu'ya uzandığı geniş coğrafyada 100'den fazla çeşit mantı yapılır. Mantı 12 ülkede farklı şekillerde yenir ve evrensel bir lezzet hâline gelmiştir.`,
      seoTitle: "Hakkımızda — Okan Foods, 2019'dan beri Türk lezzetleri",
      seoDescription:
        "Okan Foods, 2019'dan bu yana annelerimizin tarifinden ilham alarak geleneksel Türk mantısı üretiyor. Helal ve hijyene özen gösterilerek.",
    },
  },
  "veelgestelde-vragen": {
    en: {
      title: "Frequently asked questions",
      intro: "Answers to the most frequently asked questions about our products and orders.",
      body: `## How do I prepare mantı?

Place the mantı straight from frozen into boiling salted water and cook over a medium heat. Kayseri mantısı is ready in about 10 minutes, patatesli hingel in about 8 minutes. For exact preparation instructions, see the product page and the packaging.

## What do I serve mantı with?

Serve Kayseri mantısı hot with yoghurt and paprika sauce. Serve hingel with melted butter and yoghurt and paprika sauce; with a little garlic, it is irresistible.

## Where can I find ingredients and allergens?

On every product page and on our [Allergen information](/allergenen) page. Always check the label on the packaging as well.

## Are your products halal?

Since the day we started, we have held firm to our halal principle; our meat comes from animals slaughtered on our own behalf.

## How do I get in touch?

Email [info@okanmanti.nl](mailto:info@okanmanti.nl), call [+31 6 41717461](tel:+31641717461) or use our [contact form](/contact). We are available Monday to Friday from 08:30 to 18:00 and on Saturday from 10:00 to 16:00.`,
    },
    tr: {
      title: "Sıkça sorulan sorular",
      intro: "Ürünlerimiz ve siparişlerle ilgili en sık sorulan soruların yanıtları.",
      body: `## Mantıyı nasıl hazırlarım?

Mantıyı donmuş halde kaynayan tuzlu suya koyun ve orta ateşte pişirin. Kayseri mantısı yaklaşık 10 dakikada, patatesli hingel yaklaşık 8 dakikada hazır olur. Tam hazırlanış talimatı için ürün sayfasına ve ambalaja bakın.

## Mantıyı neyle servis ederim?

Kayseri mantısını yoğurt ve kırmızı biber sosuyla sıcak servis edin. Hingeli eritilmiş tereyağı ile yoğurt ve kırmızı biber sosuyla servis edin; biraz sarımsakla karşı konulmaz olur.

## İçindekileri ve alerjenleri nerede bulabilirim?

Her ürün sayfasında ve [Alerjen bilgileri](/allergenen) sayfamızda. Lütfen her zaman ambalajdaki etiketi de kontrol edin.

## Ürünleriniz helal mi?

Kuruluşumuzdan bu yana helal ilkemize bağlı kalıyoruz; etimizi kendi kestirdiğimiz hayvanlardan temin ediyoruz.

## Sizinle nasıl iletişime geçebilirim?

[info@okanmanti.nl](mailto:info@okanmanti.nl) adresine e-posta gönderin, [+31 6 41717461](tel:+31641717461) numarasını arayın ya da [iletişim formumuzu](/contact) kullanın. Pazartesiden cumaya 08:30–18:00, cumartesi 10:00–16:00 saatleri arasında bize ulaşabilirsiniz.`,
    },
  },
  verzending: {
    en: {
      title: "Shipping & delivery",
      intro: "Our products are frozen and require chilled or frozen transport.",
      body: `${DRAFT_NOTICE_EN}

## Delivery area

You will see the available delivery areas and shipping methods at checkout, based on your address. If we do not (yet) deliver to your address, you will not be able to complete checkout; please feel free to contact us.

## Frozen products

Mantı and hingel are frozen products. We only ship them using shipping methods that are suitable for frozen goods.

## Shipping costs

Shipping costs are calculated at checkout and shown before you pay.

## Delivery time

[To be completed by Okan Foods: only state verified delivery times.]`,
    },
    tr: {
      title: "Kargo ve teslimat",
      intro: "Ürünlerimiz dondurulmuş ürünlerdir ve soğutmalı ya da dondurulmuş taşıma gerektirir.",
      body: `${DRAFT_NOTICE_TR}

## Teslimat bölgesi

Geçerli teslimat bölgelerini ve gönderim yöntemlerini, adresinize göre ödeme adımında görürsünüz. Adresinize (henüz) teslimat yapmıyorsak ödemeyi tamamlayamazsınız; lütfen bizimle iletişime geçmekten çekinmeyin.

## Dondurulmuş ürünler

Mantı ve hingel dondurulmuş ürünlerdir. Bunları yalnızca dondurulmuş ürünlere uygun gönderim yöntemleriyle gönderiyoruz.

## Kargo ücreti

Kargo ücreti ödeme adımında hesaplanır ve ödeme yapmadan önce gösterilir.

## Teslimat süresi

[Okan Foods tarafından doldurulacak: yalnızca doğrulanmış teslimat süreleri belirtilmelidir.]`,
    },
  },
  retourneren: {
    en: {
      title: "Returns & refunds",
      intro: "What you can do if something is wrong with your order.",
      body: `${DRAFT_NOTICE_EN}

## Perishable products

For products that spoil quickly, such as frozen products, the statutory 14-day right of withdrawal generally does not apply. [Have this checked by a legal adviser.]

## Is something wrong with your order?

Contact us within [period to be completed] at info@okanmanti.nl with your order number and, if possible, a photo. We will work with you to find a solution.

## Refunds

Refunds are made via the original payment method.`,
    },
    tr: {
      title: "İade ve geri ödeme",
      intro: "Siparişinizle ilgili bir sorun olduğunda yapabilecekleriniz.",
      body: `${DRAFT_NOTICE_TR}

## Çabuk bozulan ürünler

Dondurulmuş ürünler gibi çabuk bozulan ürünlerde, yasal 14 günlük cayma hakkı kural olarak geçerli değildir. [Bunu bir hukuk uzmanına kontrol ettirin.]

## Siparişinizde bir sorun mu var?

[Süre doldurulacak] içinde sipariş numaranız ve mümkünse bir fotoğrafla birlikte info@okanmanti.nl adresinden bizimle iletişime geçin. Birlikte bir çözüm bulalım.

## Geri ödeme

Geri ödemeler orijinal ödeme yöntemiyle yapılır.`,
    },
  },
  privacy: {
    en: {
      title: "Privacy policy",
      intro: "How Okan Foods handles your personal data.",
      body: `${DRAFT_NOTICE_EN}

## Who are we?

Okan Foods, Amsterdam. Email: info@okanmanti.nl. [Chamber of Commerce (KvK) number and business address to be completed.]

## What data do we process?

- Details you enter when ordering: name, address, email address, telephone number.
- Account details if you create an account.
- Your email address if you sign up for the newsletter (only with your consent).
- Messages you send via the contact form.

## What do we use it for?

To process and deliver your order and keep you informed about it; to manage your account; and, only with your consent, to send you the newsletter.

## Payments

Payments are processed by our payment provider Mollie. We do not receive your full payment details.

## Retention periods

[To be completed. Note the statutory tax retention obligation for order data.]

## Your rights

You have the right to access, correct and delete your data. To do so, contact us at info@okanmanti.nl. You can also lodge a complaint with the Dutch Data Protection Authority (Autoriteit Persoonsgegevens).`,
    },
    tr: {
      title: "Gizlilik politikası",
      intro: "Okan Foods'un kişisel verilerinizi nasıl işlediği.",
      body: `${DRAFT_NOTICE_TR}

## Biz kimiz?

Okan Foods, Amsterdam. E-posta: info@okanmanti.nl. [Ticaret Odası (KvK) numarası ve işletme adresi doldurulacak.]

## Hangi verileri işliyoruz?

- Sipariş verirken girdiğiniz bilgiler: ad, adres, e-posta adresi, telefon numarası.
- Hesap oluşturursanız hesap bilgileriniz.
- Bültene kaydolursanız e-posta adresiniz (yalnızca onayınızla).
- İletişim formu aracılığıyla gönderdiğiniz mesajlar.

## Bu verileri ne için kullanıyoruz?

Siparişinizi işlemek, teslim etmek ve sizi bu konuda bilgilendirmek; hesabınızı yönetmek; ve yalnızca onayınızla size bülten göndermek için.

## Ödemeler

Ödemeler, ödeme hizmeti sağlayıcımız Mollie tarafından işlenir. Ödeme bilgilerinizin tamamı bize ulaşmaz.

## Saklama süreleri

[Doldurulacak. Sipariş verileri için yasal vergi saklama yükümlülüğüne dikkat edin.]

## Haklarınız

Verilerinize erişme, bunları düzeltme ve sildirme hakkına sahipsiniz. Bunun için info@okanmanti.nl adresinden bizimle iletişime geçin. Ayrıca Hollanda Kişisel Verileri Koruma Kurumu'na (Autoriteit Persoonsgegevens) şikâyette bulunabilirsiniz.`,
    },
  },
  cookies: {
    en: {
      title: "Cookie policy",
      intro: "Which cookies we use and why.",
      body: `${DRAFT_NOTICE_EN}

## Necessary cookies

These cookies are needed for the webshop to work, for example to log you in and to remember your cookie preferences. Your shopping basket and wishlist are stored locally in your browser.

## Analytical cookies

Only if you give your consent, and only if the administrator has set up an analytics service.

## Changing your preferences

You can change your choice at any time via the "Cookie settings" link at the bottom of every page.`,
    },
    tr: {
      title: "Çerez politikası",
      intro: "Hangi çerezleri neden kullandığımız.",
      body: `${DRAFT_NOTICE_TR}

## Zorunlu çerezler

Bu çerezler, online mağazanın çalışması için gereklidir; örneğin oturum açmanız ve çerez tercihlerinizin hatırlanması için. Alışveriş sepetiniz ve istek listeniz yerel olarak tarayıcınızda saklanır.

## Analitik çerezler

Yalnızca onay vermeniz hâlinde ve yalnızca yönetici bir analiz hizmeti kurmuşsa kullanılır.

## Tercihlerinizi değiştirme

Seçiminizi her sayfanın altındaki "Çerez ayarları" bağlantısından istediğiniz zaman değiştirebilirsiniz.`,
    },
  },
  "algemene-voorwaarden": {
    en: {
      title: "Terms and conditions",
      intro: "The terms that apply to orders placed with Okan Foods.",
      body: `${DRAFT_NOTICE_EN}

## Article 1 — Identity

Okan Foods, Amsterdam. Email: info@okanmanti.nl. Telephone: +31 6 41717461. [Chamber of Commerce (KvK) number, VAT number and business address to be completed.]

## Article 2 — Applicability

[To be completed. Consider the Thuiswinkel or model terms and conditions and have them checked by a legal adviser.]

## Article 3 — Prices

All prices are in euros and include VAT. Shipping costs are shown before you complete your order.

## Article 4 — Payment

Payment is made online in advance via our payment provider. An order is only processed once payment has been confirmed.

## Article 5 — Delivery

[To be completed.]`,
    },
    tr: {
      title: "Genel şartlar ve koşullar",
      intro: "Okan Foods'a verilen siparişler için geçerli olan koşullar.",
      body: `${DRAFT_NOTICE_TR}

## Madde 1 — Kimlik

Okan Foods, Amsterdam. E-posta: info@okanmanti.nl. Telefon: +31 6 41717461. [Ticaret Odası (KvK) numarası, KDV numarası ve işletme adresi doldurulacak.]

## Madde 2 — Uygulama alanı

[Doldurulacak. Thuiswinkel koşullarını veya örnek koşulları değerlendirin ve bunları bir hukuk uzmanına kontrol ettirin.]

## Madde 3 — Fiyatlar

Tüm fiyatlar avro cinsindendir ve KDV dahildir. Kargo ücreti, siparişinizi tamamlamadan önce gösterilir.

## Madde 4 — Ödeme

Ödeme, ödeme hizmeti sağlayıcımız aracılığıyla önceden online olarak yapılır. Sipariş ancak ödeme onaylandıktan sonra işleme alınır.

## Madde 5 — Teslimat

[Doldurulacak.]`,
    },
  },
  allergenen: {
    en: {
      title: "Allergen information",
      intro:
        "Below you will find the ingredients and allergens for each product, as known to us. Always check the label on the packaging as well; if in doubt, please contact us.",
    },
    tr: {
      title: "Alerjen bilgileri",
      intro:
        "Aşağıda her ürünün bildiğimiz kadarıyla içindekilerini ve alerjenlerini bulabilirsiniz. Lütfen her zaman ambalajdaki etiketi de kontrol edin; emin olamadığınız durumlarda bizimle iletişime geçebilirsiniz.",
    },
  },
};
