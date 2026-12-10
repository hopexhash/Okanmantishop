/**
 * Seed data migrated from www.okanmanti.nl (inspected December 2026).
 * Source text was Turkish; Dutch versions are translations of that text. The original
 * Turkish source is preserved in admin_notes so the administrator can verify it.
 *
 * NOT invented: prices, weights, stock levels, nutrition, storage instructions, delivery
 * costs. Those fields are left empty and flagged for the administrator.
 */

export const categoriesSeed = [
  {
    slug: "manti",
    name: "Mantı",
    description: `Mantı zijn kleine Turkse deegpakketjes met een hartige vulling, ook wel Turkse dumplings genoemd. Het is een van de meest geliefde gerechten uit de traditionele Turkse keuken: langs de Zijderoute, van China tot Anatolië, worden meer dan honderd soorten mantı gemaakt.

Bij Okan Foods vind je twee soorten: [Kayseri mantısı](/product/kayseri-mantisi), gevuld met gekruid rundergehakt en ui, en [patatesli hingel](/product/patatesli-hingel), gevuld met aardappel en ui. Beide zijn diepgevroren en klaar om te koken.

Mantı bereiden is eenvoudig: doe de mantı rechtstreeks uit de vriezer in kokend gezouten water en kook ongeveer 10 minuten (Kayseri mantısı) of 8 minuten (hingel). Serveer warm met yoghurt en paprikasaus; hingel ook met gesmolten boter. Meer tips vind je bij de [veelgestelde vragen](/veelgestelde-vragen).`,
    image: "/images/products/kayseri-mantisi-1.jpg",
    sortOrder: 1,
    isActive: true,
    seoTitle: "Turkse mantı kopen – Kayseri mantı & hingel",
    seoDescription:
      "Turkse mantı online kopen bij Okan Foods: Kayseri mantısı met gekruid rundergehakt en patatesli hingel met aardappel. Diepgevroren, in 8–10 minuten klaar.",
  },
  // Range categories shown on the homepage (December 2026). Until a category has products, its page shows a
  // "coming soon" message and is kept out of search engines and the menu (see the category page).
  {
    slug: "pogaca",
    name: "Poğaça",
    description: `Poğaça is een zacht, hartig Turks broodje met een glanzende bovenkant, vaak gevuld met witte kaas, aardappel of olijven en bestrooid met sesam of nigellazaad. Je vindt het bij vrijwel elk Turks ontbijt en het is heerlijk bij een glas thee.

Poğaça komt binnenkort in het assortiment van Okan Foods.`,
    image: "/images/categories/turkse-pogaca.jpg",
    sortOrder: 2,
    isActive: true,
  },
  {
    slug: "lahmacun",
    name: "Lahmacun",
    description: `Lahmacun is een dun, krokant Turks platbrood met een laagje gekruid gehakt, tomaat en paprika. Traditioneel eet je het met verse peterselie, rode ui en een kneepje citroen, vaak opgerold.

Lahmacun komt binnenkort in het assortiment van Okan Foods.`,
    image: "/images/categories/turkse-lahmacun.jpg",
    sortOrder: 3,
    isActive: true,
  },
  {
    slug: "simit",
    name: "Simit",
    description: `Simit is het bekende Turkse sesambroodje in ringvorm: knapperig van buiten, zacht van binnen en rijkelijk bedekt met sesamzaad. Een klassieker bij het ontbijt, met witte kaas, olijven en thee.

Simit komt binnenkort in het assortiment van Okan Foods.`,
    image: "/images/categories/turkse-simit.jpg",
    sortOrder: 4,
    isActive: true,
  },
  {
    slug: "borek",
    name: "Börek",
    description: `Börek is een hartig Turks gebak van flinterdunne lagen yufka-deeg, bijvoorbeeld gevuld met witte kaas en peterselie, spinazie of gehakt. Er bestaan talloze varianten, van ovenschotel tot gerold.

Börek komt binnenkort in het assortiment van Okan Foods.`,
    image: "/images/categories/turkse-borek.jpg",
    sortOrder: 5,
    isActive: true,
  },
  {
    slug: "baklava",
    name: "Baklava",
    description: `Baklava is het beroemde Turkse gebak van knapperige laagjes filodeeg met noten, overgoten met suikersiroop en vaak afgewerkt met pistache. Lekker bij een kop Turkse koffie of thee.

Baklava komt binnenkort in het assortiment van Okan Foods.`,
    image: "/images/categories/turkse-baklava.jpg",
    sortOrder: 6,
    isActive: true,
  },
  {
    slug: "desserts",
    name: "Desserts",
    description: `De Turkse keuken kent een rijke traditie van desserts, van künefe en fırın sütlaç (gebakken rijstpudding) tot lokum. Zoet, feestelijk en perfect om een maaltijd mee af te sluiten.

Turkse desserts komen binnenkort in het assortiment van Okan Foods.`,
    image: "/images/categories/turkse-desserts.jpg",
    sortOrder: 7,
    isActive: true,
  },
  {
    slug: "turkse-specialiteiten",
    name: "Turkse specialiteiten",
    description: "Overige Turkse specialiteiten. (Nog niet in het assortiment.)",
    image: null,
    sortOrder: 9,
    isActive: false,
  },
];

const KAYSERI_SOURCE_TR = `BRON www.okanmanti.nl (Turks, origineel):
Kayseri Mantısı — Baharatlı dana kıyma ve soğan ile doldurulmuş, dondurulmuş taze mantı.
İçindekiler: %34 Hamur ürünü ( %5,8 pastörize yumurta, Buğday unu, su, tuz), İç harcı (%80 Dana eti, %20 Soğan, Galeta unu (Buğday unu, tuz), tuz, baharatlar)
Hazırlanışı: 800g Mantıyı (yaklaşık 4 porsiyon) kaynayan tuzlu suda donmuş halde koyun, orta ateşte yaklaşık 10 dakika pişirin. Yoğurt ve kırmızı biber sosu ile sıcak servis yapın.`;

const HINGEL_SOURCE_TR = `BRON www.okanmanti.nl (Turks, origineel):
Patetesli Hingel — Patates ile Doldurulmuş Hingel
Malzemeler; %80 hamur ürünü %5,8 tavuk yumurtası buğday unu, su, tuz. Dolgu; Patates dolgusu %90 patates %10 soğan (buğday unu tuzu) tuz baharat
Hazırlanışı; 1000 gram Dondurulmuş mantıyı (yaklaşık 5 porsiyon) tuzlu kaynar suya koyun ve orta ateşte yaklaşık 8 dakika pişirin. Eritilmiş tereyağı ve (yoğurt ve biber sosu) ile sıcak servis yapın.`;

export const productsSeed = [
  {
    slug: "kayseri-mantisi",
    name: "Kayseri Mantısı",
    subtitle: "Mantı met gekruid rundergehakt en ui",
    shortDescription:
      "Kleine Turkse mantı, gevuld met gekruid rundergehakt en ui. Diepgevroren en recht uit de vriezer in ongeveer 10 minuten gekookt. Lekker met yoghurt en paprikasaus.",
    description: `Mantı is een van de meest geliefde gerechten uit de traditionele Turkse keuken: kleine deegpakketjes, gevuld met gehakt en op een bijzondere manier dichtgevouwen. Heel Turkije kent de mantı uit de provincie Kayseri, al verschilt de bereiding per streek.

Onze Kayseri mantısı is gevuld met gekruid rundergehakt en ui, diepvriesvers en klaar om te koken. Je doet de mantı diepgevroren in kokend gezouten water en kookt ze in ongeveer 10 minuten gaar. Traditioneel serveer je mantı warm met yoghurt en een paprikasaus of een saus van tomatenpuree.

Mantı zelf maken is veel werk; met deze diepvriesmantı zet je dit klassieke Turkse gerecht zonder moeite op tafel. Voor wie mantı kent van thuis, en voor wie de Turkse keuken wil ontdekken. Okan Foods maakt mantı sinds 2019, volgens de recepten van onze moeders. Bewaar de mantı in de vriezer; zie de verpakking voor het bewaaradvies.`,
    categorySlug: "manti",
    status: "active" as const,
    price: null,
    vatRate: 9,
    ingredients:
      "Deeg 34% (gepasteuriseerd ei 5,8%, tarwebloem, water, zout), vulling (rundvlees 80%, ui 20%, paneermeel (tarwebloem, zout), zout, specerijen).",
    allergens: "Tarwe (gluten), ei.",
    preparation:
      "Doe 800 g mantı (ongeveer 4 porties) diepgevroren in kokend gezouten water en kook op middelhoog vuur ongeveer 10 minuten. Warm serveren met yoghurt en paprikasaus.",
    servings: "800 g is ongeveer 4 porties (volgens de bereidingswijze)",
    temperature: "frozen" as const,
    trackStock: false,
    stockQuantity: 0,
    isFeatured: true,
    isBestseller: true,
    sortOrder: 1,
    tags: ["mantı", "manti", "kayseri", "rundvlees", "gehakt", "diepvries", "turkse mantı"],
    seoTitle: "Kayseri mantı kopen – Turkse manti (diepvries)",
    seoDescription:
      "Kayseri mantısı van Okan Foods: Turkse mantı met gekruid rundergehakt en ui, diepgevroren. In ± 10 minuten gekookt, lekker met yoghurt en paprikasaus.",
    adminNotes: `TE CONTROLEREN DOOR BEHEERDER:
- Prijs ontbreekt (product is niet bestelbaar tot er een prijs is ingevuld).
- Gewicht/verpakkingsgrootte: de verpakkingsafbeelding toont "Inhoud 750 g", terwijl de bereidingswijze op de oude website over 800 g spreekt. Vul het juiste gewicht in.
- Voorraad: onbekend; voorraadbeheer staat uit.
- Allergenen zijn afgeleid uit de gepubliceerde ingrediëntenlijst (tarwe, ei). Controleer tegen het etiket.
- Voedingswaarden en bewaaradvies zijn niet gepubliceerd op de oude website.
- De verpakking toont helal-logo's ("Halal Food", "Okan Helal Şoksuz Kesim"): voeg desgewenst certificaatgegevens toe.

${KAYSERI_SOURCE_TR}`,
    images: [
      { url: "/images/products/kayseri-mantisi-verpakking.png", alt: "Verpakking Okan Mantı Kayseri mantısı", translations: { en: { alt: "Okan Mantı Kayseri mantısı packaging" }, tr: { alt: "Okan Mantı Kayseri mantısı ambalajı" } } },
      { url: "/images/products/kayseri-mantisi-1.jpg", alt: "Kayseri mantısı met tomatensaus, paprikaboter en verse basilicum", translations: { en: { alt: "Kayseri mantısı with tomato sauce, paprika butter and fresh basil" }, tr: { alt: "Domates sosu, kırmızı biberli tereyağı ve taze fesleğenli Kayseri mantısı" } } },
      { url: "/images/products/kayseri-mantisi-2.jpg", alt: "Bord mantı met paprikaboter, chilivlokken en tomatensaus", translations: { en: { alt: "Plate of mantı with paprika butter, chilli flakes and tomato sauce" }, tr: { alt: "Kırmızı biberli tereyağı, pul biber ve domates soslu bir tabak mantı" } } },
      { url: "/images/products/kayseri-mantisi-3.jpg", alt: "Bord Kayseri mantısı met yoghurt, cherrytomaten en paprikasaus", translations: { en: { alt: "Plate of Kayseri mantısı with yoghurt, cherry tomatoes and paprika sauce" }, tr: { alt: "Yoğurt, çeri domates ve kırmızı biber soslu bir tabak Kayseri mantısı" } } },
      { url: "/images/products/kayseri-mantisi-4.jpg", alt: "Mantı met yoghurt, gedroogde munt en paprika in een donkere kom", translations: { en: { alt: "Mantı with yoghurt, dried mint and paprika in a dark bowl" }, tr: { alt: "Koyu renkli bir kâsede yoğurtlu, kuru naneli ve kırmızı biberli mantı" } } },
      { url: "/images/products/kayseri-mantisi-los.png", alt: "Twee borden mantı met yoghurt en paprikasaus", translations: { en: { alt: "Two plates of mantı with yoghurt and paprika sauce" }, tr: { alt: "Yoğurt ve kırmızı biber soslu iki tabak mantı" } } },
    ],
  },
  {
    slug: "patatesli-hingel",
    name: "Patatesli Hingel",
    subtitle: "Hingel gevuld met aardappel",
    shortDescription:
      "Hingel, een mantı-soort met een vulling van aardappel en ui. Diepgevroren en in ongeveer 8 minuten gekookt. Serveer met gesmolten boter en yoghurt- en paprikasaus.",
    description: `Een traditionele smaak voor wie verschillende soorten mantı wil proberen: hingel. Oorspronkelijk komt hingel uit de Georgische keuken, maar je vindt het in veel streken onder verschillende namen. In Sivas heet het Hambal; elders kent men het als Hingel, Çerkez of Metez. Hingel wordt met vlees of aardappel bereid en onderscheidt zich door zijn vorm van andere mantı.

Onze patatesli hingel is gevuld met aardappel en ui, diepvriesvers en klaar om te koken. Je doet de hingel diepgevroren in kokend gezouten water en kookt hem in ongeveer 8 minuten gaar.

Serveer hingel warm met hete boter en tomatensaus, of met gesmolten boter en yoghurt- en paprikasaus. Vooral met een beetje knoflook is hingel onweerstaanbaar. Bewaar de hingel in de vriezer; zie de verpakking voor het bewaaradvies.`,
    categorySlug: "manti",
    status: "active" as const,
    price: null,
    vatRate: 9,
    ingredients:
      "Deeg 80% (kippenei 5,8%, tarwebloem, water, zout). Vulling: aardappelvulling (aardappel 90%, ui 10%), (tarwebloem, zout), zout, specerijen.",
    allergens: "Tarwe (gluten), ei.",
    preparation:
      "Doe 1000 g diepgevroren mantı (ongeveer 5 porties) in kokend gezouten water en kook op middelhoog vuur ongeveer 8 minuten. Warm serveren met gesmolten boter en yoghurt- en paprikasaus.",
    servings: "1000 g is ongeveer 5 porties (volgens de bereidingswijze)",
    temperature: "frozen" as const,
    trackStock: false,
    stockQuantity: 0,
    isFeatured: true,
    isBestseller: true,
    sortOrder: 2,
    tags: ["hingel", "patatesli hingel", "aardappel", "mantı", "manti", "diepvries", "vleesloos"],
    seoTitle: "Patatesli hingel kopen – mantı met aardappel",
    seoDescription:
      "Patatesli hingel van Okan Foods: Turkse hingel (mantı) gevuld met aardappel en ui, diepgevroren. In ± 8 minuten klaar; serveer met boter en yoghurt.",
    adminNotes: `TE CONTROLEREN DOOR BEHEERDER:
- Prijs ontbreekt (product is niet bestelbaar tot er een prijs is ingevuld).
- Gewicht/verpakkingsgrootte: de verpakkingsafbeelding toont "Inhoud 700 g", terwijl de bereidingswijze op de oude website over 1000 g spreekt. Vul het juiste gewicht in.
- ⚠️ De verpakking draagt een "VEGAN"-label, maar de gepubliceerde ingrediënten bevatten kippenei (5,8%). Er is daarom GEEN vegan-label op de website gezet. Controleer dit dringend.
- De ingrediëntenlijst op de oude website bevat "(buğday unu tuzu)"; vertaald als "(tarwebloem, zout)". Controleer tegen het etiket.
- Allergenen zijn afgeleid uit de gepubliceerde ingrediëntenlijst (tarwe, ei). Controleer tegen het etiket.
- Voorraad, voedingswaarden en bewaaradvies zijn niet gepubliceerd op de oude website.

${HINGEL_SOURCE_TR}`,
    images: [
      { url: "/images/products/patatesli-hingel-verpakking.png", alt: "Verpakking Okan Mantı patatesli hingel", translations: { en: { alt: "Okan Mantı patatesli hingel packaging" }, tr: { alt: "Okan Mantı patatesli hingel ambalajı" } } },
      { url: "/images/products/patatesli-hingel-1.jpg", alt: "Kom gekookte hingel met yoghurt, zwarte peper en tijm", translations: { en: { alt: "Bowl of boiled hingel with yoghurt, black pepper and thyme" }, tr: { alt: "Yoğurtlu, karabiberli ve kekikli bir kâse haşlanmış hingel" } } },
      { url: "/images/products/patatesli-hingel-2.jpg", alt: "Bord hingel met tomatensaus en verse dille", translations: { en: { alt: "Plate of hingel with tomato sauce and fresh dill" }, tr: { alt: "Domates soslu ve taze dereotlu bir tabak hingel" } } },
      { url: "/images/products/patatesli-hingel-los.png", alt: "Twee borden hingel met yoghurt en paprikaboter", translations: { en: { alt: "Two plates of hingel with yoghurt and paprika butter" }, tr: { alt: "Yoğurtlu ve kırmızı biberli tereyağlı iki tabak hingel" } } },
    ],
  },
];

const DRAFT_NOTICE =
  "> Concepttekst: deze pagina moet door Okan Foods worden gecontroleerd en aangevuld voordat de webshop live gaat.";

export const pagesSeed = [
  {
    slug: "over-ons",
    title: "Over Okan Foods",
    intro: "Türkiye'nin lezzetleri, sofranıza: de smaken van Turkije, aan jouw tafel.",
    isDraft: false,
    body: `## Sinds 2019

Okan Foods maakt sinds 2019 Turkse specialiteiten; je kent ons misschien nog als Okan Mantı. Mantı is het oudste en meest traditionele gerecht uit de Anatolische keuken. Om mantı te maken met de smaak van onze moeders, zetten we al ons vakmanschap in.

## Geïnspireerd door onze moeders

We maken onze mantı volgens de recepten van onze moeders. Om mantı, het onmisbare gerecht uit de traditionele Turkse keuken, te produceren, hebben we alle investeringen gedaan die onze sector vraagt. In elk stukje brengen we je de perfecte smaak, met de hoogste aandacht voor gezondheid en hygiëne.

## De smaak die je kent

De smaken waarmee we zijn opgegroeid, proef je aan iedere tafel. "Dit is 'm precies": de smaak die je herkent, is de smaak die je kent. Okan Foods nodigt je elke dag, onder alle omstandigheden, uit aan de tafel van je moeder.

## Helal

Ons vlees betrekken we van dieren die we zelf laten slachten. Sinds onze oprichting hebben we nooit afgezien van ons helal-principe. Want jij verdient het beste, en wij doen ons uiterste om dat te leveren. Heb je vragen over onze werkwijze? [Neem gerust contact met ons op](/contact).

## Mantı: een universele smaak

Op het uitgestrekte gebied waar de Zijderoute van China naar Anatolië loopt, worden meer dan 100 soorten mantı gemaakt. Mantı wordt in 12 landen op verschillende manieren gegeten en is uitgegroeid tot een universele smaak. Proef het zelf met onze [Kayseri mantısı](/product/kayseri-mantisi) of [patatesli hingel](/product/patatesli-hingel), of bekijk [al onze Turkse producten](/producten).`,
    seoTitle: "Over ons – Turkse specialiteiten sinds 2019",
    seoDescription:
      "Okan Foods (voorheen Okan Mantı) maakt sinds 2019 Turkse mantı volgens de recepten van onze moeders. Lees ons verhaal en meer over ons helal-principe.",
  },
  {
    slug: "veelgestelde-vragen",
    title: "Veelgestelde vragen",
    intro: "Antwoorden op de meest gestelde vragen over onze producten en bestellingen.",
    isDraft: false,
    body: `## Hoe bereid ik mantı?

Doe de mantı diepgevroren in kokend gezouten water en kook op middelhoog vuur. Kayseri mantısı is in ongeveer 10 minuten klaar, patatesli hingel in ongeveer 8 minuten. Kijk voor de exacte bereiding op de productpagina en op de verpakking.

## Waarmee serveer ik mantı?

Kayseri mantısı serveer je warm met yoghurt en paprikasaus. Hingel serveer je met gesmolten boter en yoghurt- en paprikasaus; met een beetje knoflook is het onweerstaanbaar.

## Waar vind ik ingrediënten en allergenen?

Op elke productpagina en op onze pagina [Allergeneninformatie](/allergenen). Controleer altijd ook het etiket op de verpakking.

## Zijn jullie producten helal?

Sinds onze oprichting houden we vast aan ons helal-principe; ons vlees betrekken we van dieren die we zelf laten slachten.

## Hoe neem ik contact op?

Mail naar [info@okanmanti.nl](mailto:info@okanmanti.nl), bel [+31 6 41717461](tel:+31641717461) of gebruik ons [contactformulier](/contact). We zijn bereikbaar van maandag tot en met vrijdag van 08:30 tot 18:00 en op zaterdag van 10:00 tot 16:00.`,
  },
  {
    slug: "verzending",
    title: "Verzending & bezorging",
    intro: "Onze producten zijn diepvriesproducten en vragen om gekoeld of bevroren transport.",
    isDraft: true,
    body: `${DRAFT_NOTICE}

## Bezorggebied

De beschikbare bezorggebieden en verzendmethoden zie je bij het afrekenen, op basis van je adres. Bezorgen we (nog) niet op jouw adres? Dan kun je niet afrekenen; neem gerust contact met ons op.

## Diepvriesproducten

Mantı en hingel zijn diepvriesproducten. We verzenden ze alleen met verzendmethoden die geschikt zijn voor bevroren producten.

## Verzendkosten

De verzendkosten worden bij het afrekenen berekend en getoond voordat je betaalt.

## Levertijd

[In te vullen door Okan Foods: alleen geverifieerde levertijden vermelden.]`,
  },
  {
    slug: "retourneren",
    title: "Retourneren & terugbetaling",
    intro: "Wat je kunt doen als er iets mis is met je bestelling.",
    isDraft: true,
    body: `${DRAFT_NOTICE}

## Bederfelijke producten

Voor producten die snel bederven, zoals diepvriesproducten, geldt het wettelijke herroepingsrecht van 14 dagen in de regel niet. [Laat dit juridisch controleren.]

## Is er iets mis met je bestelling?

Neem binnen [termijn in te vullen] contact met ons op via info@okanmanti.nl met je bestelnummer en, indien mogelijk, een foto. We zoeken samen naar een oplossing.

## Terugbetaling

Terugbetalingen verlopen via de oorspronkelijke betaalmethode.`,
  },
  {
    slug: "privacy",
    title: "Privacybeleid",
    intro: "Hoe Okan Foods omgaat met je persoonsgegevens.",
    isDraft: true,
    body: `${DRAFT_NOTICE}

## Wie zijn wij?

Okan Foods, Amsterdam. E-mail: info@okanmanti.nl. [KvK-nummer en vestigingsadres in te vullen.]

## Welke gegevens verwerken we?

- Gegevens die je invult bij het bestellen: naam, adres, e-mailadres, telefoonnummer.
- Accountgegevens als je een account aanmaakt.
- Je e-mailadres als je je aanmeldt voor de nieuwsbrief (alleen met jouw toestemming).
- Berichten die je via het contactformulier stuurt.

## Waarvoor gebruiken we ze?

Om je bestelling te verwerken, te bezorgen en je hierover te informeren; om je account te beheren; en, alleen met toestemming, om je de nieuwsbrief te sturen.

## Betalingen

Betalingen worden verwerkt door onze betaalprovider Mollie. Wij ontvangen geen volledige betaalgegevens.

## Bewaartermijnen

[In te vullen. Let op de fiscale bewaarplicht voor bestelgegevens.]

## Jouw rechten

Je hebt recht op inzage, correctie en verwijdering van je gegevens. Neem hiervoor contact op via info@okanmanti.nl. Je kunt ook een klacht indienen bij de Autoriteit Persoonsgegevens.`,
  },
  {
    slug: "cookies",
    title: "Cookiebeleid",
    intro: "Welke cookies we gebruiken en waarom.",
    isDraft: true,
    body: `${DRAFT_NOTICE}

## Noodzakelijke cookies

Deze cookies zijn nodig om de webshop te laten werken, bijvoorbeeld om je in te loggen en je cookievoorkeuren te onthouden. Je winkelwagen en verlanglijst worden lokaal in je browser bewaard.

## Analytische cookies

Alleen als je hiervoor toestemming geeft, en alleen als de beheerder een analysedienst heeft ingesteld.

## Je voorkeuren wijzigen

Je kunt je keuze altijd aanpassen via de link "Cookie-instellingen" onderaan elke pagina.`,
  },
  {
    slug: "algemene-voorwaarden",
    title: "Algemene voorwaarden",
    intro: "De voorwaarden die gelden voor bestellingen bij Okan Foods.",
    isDraft: true,
    body: `${DRAFT_NOTICE}

## Artikel 1 — Identiteit

Okan Foods, Amsterdam. E-mail: info@okanmanti.nl. Telefoon: +31 6 41717461. [KvK-nummer, btw-nummer en vestigingsadres in te vullen.]

## Artikel 2 — Toepasselijkheid

[In te vullen. Overweeg de Thuiswinkel- of modelvoorwaarden en laat deze juridisch controleren.]

## Artikel 3 — Prijzen

Alle prijzen zijn in euro's en inclusief btw. Verzendkosten worden voor het afronden van de bestelling getoond.

## Artikel 4 — Betaling

Betaling vindt vooraf online plaats via onze betaalprovider. Een bestelling wordt pas verwerkt na een bevestigde betaling.

## Artikel 5 — Levering

[In te vullen.]`,
  },
  {
    slug: "allergenen",
    title: "Allergeneninformatie",
    intro:
      "Hieronder vind je per product de ingrediënten en allergenen zoals bij ons bekend. Controleer altijd ook het etiket op de verpakking; bij twijfel kun je contact met ons opnemen.",
    isDraft: false,
    body: "",
  },
];
