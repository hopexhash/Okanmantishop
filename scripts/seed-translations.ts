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
      shortDescription:
        "Small Turkish mantı dumplings filled with spiced minced beef and onion. Frozen, and cooked straight from the freezer in about 10 minutes. Delicious with yoghurt and paprika sauce.",
      description: `Mantı is one of the best-loved dishes of traditional Turkish cuisine: small parcels of dough, filled with minced meat and folded closed in a distinctive way. All of Türkiye knows the mantı of Kayseri province, although the way it is prepared varies from region to region.

Our Kayseri mantısı is filled with spiced minced beef and onion, frozen fresh and ready to cook. Put the mantı straight from frozen into boiling salted water and cook for about 10 minutes. Traditionally, mantı is served hot with yoghurt and a paprika or tomato purée sauce.

Making mantı by hand takes a lot of work; with these frozen Turkish dumplings you can put this classic dish on the table with no effort at all. For everyone who knows mantı from home, and for anyone who wants to discover Turkish cuisine. Okan Foods has been making mantı since 2019, to our mothers' recipes. Keep the mantı in the freezer; see the packaging for storage advice.`,
      ingredients:
        "Dough 34% (pasteurised egg 5.8%, wheat flour, water, salt), filling (beef 80%, onion 20%, breadcrumbs (wheat flour, salt), salt, spices).",
      allergens: "Wheat (gluten), egg.",
      preparation:
        "Place 800 g of mantı (about 4 portions) straight from frozen into boiling salted water and cook over a medium heat for about 10 minutes. Serve hot with yoghurt and paprika sauce.",
      servings: "800 g is about 4 portions (according to the preparation instructions)",
      seoTitle: "Buy Kayseri manti – frozen Turkish dumplings",
      seoDescription:
        "Kayseri mantısı from Okan Foods: Turkish manti dumplings with spiced minced beef and onion, frozen. Cooked in about 10 minutes; serve with yoghurt.",
    },
    tr: {
      name: "Kayseri Mantısı",
      subtitle: "Baharatlı dana kıyma ve soğanlı mantı",
      shortDescription:
        "Baharatlı dana kıyma ve soğanla doldurulmuş küçük Türk mantısı. Dondurulmuş; dondurucudan çıkarıp yaklaşık 10 dakikada pişirin. Yoğurt ve kırmızı biber sosuyla servis edin.",
      description: `Mantı, geleneksel Türk mutfağının en sevilen yemeklerinden biridir: içine kıyma konan ve kendine özgü bir şekilde kapatılan küçük hamur bohçaları. Kayseri ilinin mantısını tüm Türkiye bilir, ancak hazırlanışı yöreden yöreye farklılık gösterir.

Kayseri mantımız baharatlı dana kıyma ve soğanla doldurulmuştur; dondurulmuş taze olup pişirmeye hazırdır. Mantıyı donmuş halde kaynayan tuzlu suya koyun ve yaklaşık 10 dakika pişirin. Mantı geleneksel olarak yoğurt ve kırmızı biber ya da salçalı sosla sıcak servis edilir.

Evde mantı yapmak zahmetlidir; bu dondurulmuş mantıyla bu klasik Türk yemeğini zahmetsizce sofranıza getirirsiniz. Mantıyı evden bilenler ve Türk mutfağını keşfetmek isteyenler için. Okan Foods 2019'dan beri annelerimizin tarifleriyle mantı yapıyor. Mantıyı dondurucuda saklayın; saklama koşulları için ambalaja bakın.`,
      ingredients:
        "Hamur %34 (pastörize yumurta %5,8, buğday unu, su, tuz), iç harcı (dana eti %80, soğan %20, galeta unu (buğday unu, tuz), tuz, baharatlar).",
      allergens: "Buğday (gluten), yumurta.",
      preparation:
        "800 g mantıyı (yaklaşık 4 porsiyon) donmuş halde kaynayan tuzlu suya koyun ve orta ateşte yaklaşık 10 dakika pişirin. Yoğurt ve kırmızı biber sosuyla sıcak servis edin.",
      servings: "800 g yaklaşık 4 porsiyondur (hazırlanış talimatına göre)",
      seoTitle: "Kayseri mantısı satın al – dondurulmuş mantı",
      seoDescription:
        "Okan Foods Kayseri mantısı: baharatlı dana kıyma ve soğanlı, dondurulmuş Türk mantısı. Hollanda'da online sipariş; yaklaşık 10 dakikada pişer.",
    },
  },
  "patatesli-hingel": {
    en: {
      name: "Patatesli Hingel",
      subtitle: "Hingel filled with potato",
      shortDescription:
        "Hingel, a kind of mantı with a filling of potato and onion. Frozen, and cooked in about 8 minutes. Serve with melted butter and yoghurt and paprika sauce.",
      description: `A traditional taste for anyone who wants to try different kinds of mantı: hingel. Hingel originally comes from Georgian cuisine, but you will find it in many regions under different names. In Sivas it is called Hambal; elsewhere it is known as Hingel, Çerkez or Metez. Hingel is made with meat or potato, and its shape sets it apart from other mantı.

Our patatesli hingel is filled with potato and onion, frozen fresh and ready to cook. Put the hingel straight from frozen into boiling salted water and cook for about 8 minutes.

Serve hingel hot with hot butter and tomato sauce, or with melted butter and yoghurt and paprika sauce. With a little garlic in particular, hingel is irresistible. Keep the hingel in the freezer; see the packaging for storage advice.`,
      ingredients:
        "Dough 80% (hen's egg 5.8%, wheat flour, water, salt). Filling: potato filling (potato 90%, onion 10%), (wheat flour, salt), salt, spices.",
      allergens: "Wheat (gluten), egg.",
      preparation:
        "Place 1000 g of frozen mantı (about 5 portions) into boiling salted water and cook over a medium heat for about 8 minutes. Serve hot with melted butter and yoghurt and paprika sauce.",
      servings: "1000 g is about 5 portions (according to the preparation instructions)",
      seoTitle: "Patatesli hingel – Turkish potato dumplings",
      seoDescription:
        "Patatesli hingel from Okan Foods: Turkish dumplings (a kind of manti) filled with potato and onion, frozen. Ready in about 8 minutes; serve with butter.",
    },
    tr: {
      name: "Patatesli Hingel",
      subtitle: "Patatesle doldurulmuş hingel",
      shortDescription:
        "Patates ve soğan dolgulu bir mantı çeşidi olan hingel. Dondurulmuş; yaklaşık 8 dakikada pişer. Eritilmiş tereyağı ile yoğurt ve kırmızı biber sosuyla servis edin.",
      description: `Farklı mantı çeşitlerini denemek isteyenler için geleneksel bir lezzet: hingel. Hingel aslen Gürcü mutfağından gelir, ancak birçok yörede farklı adlarla karşınıza çıkar. Sivas'ta Hambal denir; başka yerlerde Hingel, Çerkez ya da Metez olarak bilinir. Hingel etle veya patatesle hazırlanır ve şekliyle diğer mantılardan ayrılır.

Patatesli hingelimiz patates ve soğanla doldurulmuştur; dondurulmuş taze olup pişirmeye hazırdır. Hingeli donmuş halde kaynayan tuzlu suya koyun ve yaklaşık 8 dakika pişirin.

Hingeli kızgın tereyağı ve domates sosuyla ya da eritilmiş tereyağı ile yoğurt ve kırmızı biber sosuyla sıcak servis edin. Özellikle biraz sarımsakla hingele karşı koymak imkânsızdır. Hingeli dondurucuda saklayın; saklama koşulları için ambalaja bakın.`,
      ingredients:
        "Hamur %80 (tavuk yumurtası %5,8, buğday unu, su, tuz). İç harcı: patates dolgusu (patates %90, soğan %10), (buğday unu, tuz), tuz, baharatlar.",
      allergens: "Buğday (gluten), yumurta.",
      preparation:
        "1000 g dondurulmuş mantıyı (yaklaşık 5 porsiyon) kaynayan tuzlu suya koyun ve orta ateşte yaklaşık 8 dakika pişirin. Eritilmiş tereyağı ile yoğurt ve kırmızı biber sosuyla sıcak servis edin.",
      servings: "1000 g yaklaşık 5 porsiyondur (hazırlanış talimatına göre)",
      seoTitle: "Patatesli hingel satın al – patatesli mantı",
      seoDescription:
        "Okan Foods patatesli hingel: patates ve soğan dolgulu, dondurulmuş hingel (mantı çeşidi). Hollanda'da online sipariş; yaklaşık 8 dakikada pişer.",
    },
  },
};

export const categoryTranslations: Record<string, Translations> = {
  manti: {
    en: {
      name: "Mantı",
      description: `Mantı are small Turkish parcels of dough with a savoury filling, often called Turkish dumplings. They are one of the best-loved dishes of traditional Turkish cuisine: along the Silk Road, from China to Anatolia, more than a hundred kinds of mantı are made.

At Okan Foods you will find two kinds: [Kayseri mantısı](/en/product/kayseri-mantisi), filled with spiced minced beef and onion, and [patatesli hingel](/en/product/patatesli-hingel), filled with potato and onion. Both are frozen and ready to cook.

Preparing mantı is easy: put the mantı straight from the freezer into boiling salted water and cook for about 10 minutes (Kayseri mantısı) or 8 minutes (hingel). Serve hot with yoghurt and paprika sauce; hingel is also lovely with melted butter. You will find more tips in our [frequently asked questions](/en/faq).`,
      seoTitle: "Turkish manti – buy Kayseri manti & hingel",
      seoDescription:
        "Buy Turkish manti online from Okan Foods: Kayseri mantısı with spiced minced beef and patatesli hingel with potato. Frozen dumplings, ready in 8–10 minutes.",
    },
    tr: {
      name: "Mantı",
      description: `Mantı, içi doldurulmuş küçük hamur bohçalarıdır ve geleneksel Türk mutfağının en sevilen yemeklerinden biridir. Çin'den Anadolu'ya uzanan İpek Yolu boyunca yüzden fazla çeşit mantı yapılır.

Okan Foods'ta iki çeşit bulursunuz: baharatlı dana kıyma ve soğanla doldurulmuş [Kayseri mantısı](/tr/urun/kayseri-mantisi) ve patates ve soğanla doldurulmuş [patatesli hingel](/tr/urun/patatesli-hingel). İkisi de dondurulmuştur ve pişirmeye hazırdır.

Mantı hazırlamak çok kolay: mantıyı dondurucudan doğrudan kaynayan tuzlu suya koyun ve yaklaşık 10 dakika (Kayseri mantısı) ya da 8 dakika (hingel) pişirin. Yoğurt ve kırmızı biber sosuyla sıcak servis edin; hingel eritilmiş tereyağıyla da çok lezzetlidir. Daha fazla ipucu için [sıkça sorulan sorulara](/tr/sss) göz atın.`,
      seoTitle: "Mantı satın al – Kayseri mantısı ve hingel",
      seoDescription:
        "Hollanda'da Türk mantısı online: dana kıymalı Kayseri mantısı ve patatesli hingel. Okan Foods'tan dondurulmuş mantı, 8–10 dakikada pişirmeye hazır.",
    },
  },
  pogaca: {
    en: {
      name: "Poğaça",
      description: `Poğaça is a soft, savoury Turkish bun with a glossy top, often filled with white cheese, potato or olives and sprinkled with sesame or nigella seeds. It's part of almost every Turkish breakfast and delicious with a glass of tea.

Poğaça is coming soon to the Okan Foods range.`,
    },
    tr: {
      name: "Poğaça",
      description: `Poğaça; üzeri parlak, yumuşacık, çoğunlukla beyaz peynir, patates ya da zeytinle doldurulan ve susam veya çörek otuyla süslenen tuzlu bir Türk hamur işidir. Türk kahvaltısının vazgeçilmezi, bir bardak çayın en güzel eşlikçisidir.

Poğaça çok yakında Okan Foods ürün yelpazesinde.`,
    },
  },
  lahmacun: {
    en: {
      name: "Lahmacun",
      description: `Lahmacun is a thin, crispy Turkish flatbread topped with a layer of spiced minced meat, tomato and pepper. Traditionally it's eaten with fresh parsley, red onion and a squeeze of lemon, often rolled up.

Lahmacun is coming soon to the Okan Foods range.`,
    },
    tr: {
      name: "Lahmacun",
      description: `Lahmacun; ince ve çıtır hamurun üzerine baharatlı kıyma, domates ve biberden hazırlanan harcın yayıldığı bir Türk lezzetidir. Geleneksel olarak maydanoz, kırmızı soğan ve biraz limonla, çoğu zaman dürüm yapılarak yenir.

Lahmacun çok yakında Okan Foods ürün yelpazesinde.`,
    },
  },
  simit: {
    en: {
      name: "Simit",
      description: `Simit is the famous ring-shaped Turkish sesame bread: crunchy outside, soft inside and generously coated in sesame seeds. A breakfast classic with white cheese, olives and tea.

Simit is coming soon to the Okan Foods range.`,
    },
    tr: {
      name: "Simit",
      description: `Simit; dışı çıtır, içi yumuşak ve bol susamlı, halka şeklindeki meşhur Türk lezzetidir. Beyaz peynir, zeytin ve çayla kahvaltıların klasiğidir.

Simit çok yakında Okan Foods ürün yelpazesinde.`,
    },
  },
  borek: {
    en: {
      name: "Börek",
      description: `Börek is a savoury Turkish pastry made of paper-thin layers of yufka dough, filled for example with white cheese and parsley, spinach or minced meat. There are countless varieties, from tray bakes to rolls.

Börek is coming soon to the Okan Foods range.`,
    },
    tr: {
      name: "Börek",
      description: `Börek; incecik yufka katlarıyla hazırlanan, örneğin beyaz peynir ve maydanoz, ıspanak ya da kıymayla doldurulan tuzlu bir Türk hamur işidir. Tepsi böreğinden sigara böreğine kadar sayısız çeşidi vardır.

Börek çok yakında Okan Foods ürün yelpazesinde.`,
    },
  },
  baklava: {
    en: {
      name: "Baklava",
      description: `Baklava is the famous Turkish pastry of crisp layers of filo with nuts, soaked in sugar syrup and often finished with pistachio. Lovely with a cup of Turkish coffee or tea.

Baklava is coming soon to the Okan Foods range.`,
    },
    tr: {
      name: "Baklava",
      description: `Baklava; ince yufka katları ve cevizle ya da fıstıkla hazırlanan, şerbetle tatlandırılan ve çoğunlukla Antep fıstığıyla süslenen meşhur Türk tatlısıdır. Bir fincan Türk kahvesi ya da çayla harika gider.

Baklava çok yakında Okan Foods ürün yelpazesinde.`,
    },
  },
  desserts: {
    en: {
      name: "Desserts",
      description: `Turkish cuisine has a rich tradition of desserts, from künefe and fırın sütlaç (baked rice pudding) to Turkish delight (lokum). Sweet, festive and the perfect way to end a meal.

Turkish desserts are coming soon to the Okan Foods range.`,
    },
    tr: {
      name: "Tatlılar",
      description: `Türk mutfağının künefeden fırın sütlaca, lokuma kadar zengin bir tatlı geleneği vardır. Tatlı, bayram havasında ve bir yemeği taçlandırmak için mükemmel.

Türk tatlıları çok yakında Okan Foods ürün yelpazesinde.`,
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

Okan Foods has been making Turkish specialities since 2019; you may know us as Okan Mantı. Mantı is the oldest and most traditional dish of Anatolian cuisine. We put all our craftsmanship into making mantı that tastes just like our mothers' did.

## Inspired by our mothers

We make our mantı to our mothers' recipes. To produce mantı, the indispensable dish of traditional Turkish cuisine, we have made every investment our sector demands. In every bite we bring you the perfect taste, with the utmost care for health and hygiene.

## The taste you know

The flavours we grew up with can be enjoyed at every table. "That's exactly it": the taste you recognise is the taste you know. Every day, whatever the circumstances, Okan Foods invites you to your mother's table.

## Halal

Our meat comes from animals slaughtered on our own behalf. Since the day we started, we have never departed from our halal principle. Because you deserve the best, and we do everything we can to deliver it. Any questions about the way we work? [Feel free to get in touch](/en/contact).

## Mantı: a universal taste

Across the vast region where the Silk Road runs from China to Anatolia, more than 100 kinds of mantı are made. Mantı is eaten in 12 countries in different ways and has become a universal taste. Taste it for yourself with our [Kayseri mantısı](/en/product/kayseri-mantisi) or [patatesli hingel](/en/product/patatesli-hingel), or browse [all our Turkish food products](/en/products).`,
      seoTitle: "About us – Turkish specialities since 2019",
      seoDescription:
        "Okan Foods (formerly Okan Mantı) has been making Turkish mantı to our mothers' recipes since 2019. Read our story and learn about our halal principle.",
    },
    tr: {
      title: "Okan Foods Hakkında",
      intro: "Türkiye'nin lezzetleri, sofranıza.",
      body: `## 2019'dan beri

Okan Foods 2019'dan beri Türk lezzetleri üretiyor; bizi Okan Mantı olarak da tanıyor olabilirsiniz. Mantı, Anadolu mutfağının en eski ve en geleneksel yemeğidir. Annelerimizin elinden çıkmış gibi mantı yapabilmek için tüm ustalığımızı ortaya koyuyoruz.

## Annelerimizden ilham aldık

Mantımızı annelerimizin tarifleriyle yapıyoruz. Geleneksel Türk mutfağının vazgeçilmez yemeği olan mantıyı üretebilmek için sektörümüzün gerektirdiği tüm yatırımları yaptık. Sağlığa ve hijyene en üst düzeyde özen göstererek her lokmada size mükemmel lezzeti sunuyoruz.

## Bildiğiniz lezzet

Büyüdüğümüz lezzetleri her sofrada tadabilirsiniz. "İşte tam olarak bu": tanıdığınız lezzet, bildiğiniz lezzettir. Okan Foods sizi her gün, her koşulda annenizin sofrasına davet ediyor.

## Helal

Etimizi kendi kestirdiğimiz hayvanlardan temin ediyoruz. Kuruluşumuzdan bu yana helal ilkemizden hiç ödün vermedik. Çünkü siz en iyisini hak ediyorsunuz; biz de bunu sunmak için elimizden gelenin en iyisini yapıyoruz. Çalışma şeklimizle ilgili sorularınız mı var? [Bizimle iletişime geçin](/tr/iletisim).

## Mantı: evrensel bir lezzet

İpek Yolu'nun Çin'den Anadolu'ya uzandığı geniş coğrafyada 100'den fazla çeşit mantı yapılır. Mantı 12 ülkede farklı şekillerde yenir ve evrensel bir lezzet hâline gelmiştir. [Kayseri mantımızı](/tr/urun/kayseri-mantisi) ya da [patatesli hingelimizi](/tr/urun/patatesli-hingel) deneyin veya [tüm Türk ürünlerimize](/tr/urunler) göz atın.`,
      seoTitle: "Hakkımızda – 2019'dan beri Türk lezzetleri",
      seoDescription:
        "Okan Foods (eski adıyla Okan Mantı), 2019'dan beri annelerimizin tarifleriyle Türk mantısı üretiyor. Hikâyemizi ve helal ilkemizi buradan okuyun.",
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
