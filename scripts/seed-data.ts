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
    description:
      "Traditionele Turkse mantı: kleine, met de hand gevouwen deegpakketjes, diepvriesvers en klaar om te koken.",
    image: "/images/products/kayseri-mantisi-1.jpg",
    sortOrder: 1,
    isActive: true,
    seoTitle: "Turkse mantı bestellen — Kayseri mantısı & hingel",
    seoDescription:
      "Bestel Turkse mantı online: Kayseri mantısı met rundergehakt en patatesli hingel met aardappelvulling. Diepvriesvers van Okan Mantı.",
  },
  // Prepared for the future but NOT published: inactive until real products exist.
  {
    slug: "borek",
    name: "Börek",
    description: "Turkse börek. (Nog niet in het assortiment — activeer deze categorie zodra er producten zijn.)",
    image: null,
    sortOrder: 2,
    isActive: false,
  },
  {
    slug: "turkse-specialiteiten",
    name: "Turkse specialiteiten",
    description: "Overige Turkse specialiteiten. (Nog niet in het assortiment.)",
    image: null,
    sortOrder: 3,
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
    shortDescription: "Diepgevroren verse mantı, gevuld met gekruid rundergehakt en ui.",
    description: `Mantı is een van de meest geliefde gerechten uit de traditionele Turkse keuken. Het deeg wordt gevuld met gehakt en op een bijzondere manier dichtgevouwen. De gekookte mantı wordt geserveerd met yoghurt en een saus van tomatenpuree; zo kent heel Turkije de mantı uit de provincie Kayseri, al verschilt de bereiding per streek.

Mantı is veel werk om te maken, maar minstens zo lekker. Afhankelijk van de soort wordt mantı gekookt of in de oven bereid. Onze Kayseri mantısı is diepvriesvers en klaar om te koken.`,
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
    seoTitle: "Kayseri mantısı bestellen — Turkse mantı met rundergehakt",
    seoDescription:
      "Bestel authentieke Kayseri mantısı van Okan Mantı: diepvriesverse Turkse mantı met gekruid rundergehakt en ui. Klaar in ongeveer 10 minuten.",
    adminNotes: `TE CONTROLEREN DOOR BEHEERDER:
- Prijs ontbreekt (product is niet bestelbaar tot er een prijs is ingevuld).
- Gewicht/verpakkingsgrootte: de verpakkingsafbeelding toont "Inhoud 750 g", terwijl de bereidingswijze op de oude website over 800 g spreekt. Vul het juiste gewicht in.
- Voorraad: onbekend; voorraadbeheer staat uit.
- Allergenen zijn afgeleid uit de gepubliceerde ingrediëntenlijst (tarwe, ei). Controleer tegen het etiket.
- Voedingswaarden en bewaaradvies zijn niet gepubliceerd op de oude website.
- De verpakking toont helal-logo's ("Halal Food", "Okan Helal Şoksuz Kesim"): voeg desgewenst certificaatgegevens toe.

${KAYSERI_SOURCE_TR}`,
    images: [
      { url: "/images/products/kayseri-mantisi-verpakking.png", alt: "Verpakking Okan Mantı Kayseri mantısı" },
      { url: "/images/products/kayseri-mantisi-1.jpg", alt: "Kayseri mantısı met tomatensaus, paprikaboter en verse basilicum" },
      { url: "/images/products/kayseri-mantisi-2.jpg", alt: "Kayseri mantısı met yoghurt, paprikasaus en kruiden" },
      { url: "/images/products/kayseri-mantisi-3.jpg", alt: "Bord Kayseri mantısı met yoghurt, cherrytomaten en paprikasaus" },
      { url: "/images/products/kayseri-mantisi-4.jpg", alt: "Mantı met yoghurt, munt en paprikaboter in een pan" },
      { url: "/images/products/kayseri-mantisi-los.png", alt: "Ongekookte Kayseri mantısı" },
    ],
  },
  {
    slug: "patatesli-hingel",
    name: "Patatesli Hingel",
    subtitle: "Hingel gevuld met aardappel",
    shortDescription: "Diepgevroren hingel, gevuld met aardappel en ui.",
    description: `Een traditionele smaak voor wie verschillende soorten mantı wil proberen: hingel. Oorspronkelijk komt hingel uit de Georgische keuken, maar je vindt het in veel streken onder verschillende namen. In Sivas heet het Hambal; elders kent men het als Hingel, Çerkez of Metez. Hingel wordt met vlees of aardappel bereid en onderscheidt zich door zijn vorm van andere mantı.

De gekookte hingel wordt geserveerd met hete boter en tomatensaus. Vooral met een beetje knoflook is hingel onweerstaanbaar.`,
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
    seoTitle: "Patatesli hingel bestellen — Turkse hingel met aardappel",
    seoDescription:
      "Bestel patatesli hingel van Okan Mantı: diepvriesverse hingel gevuld met aardappel en ui. Klaar in ongeveer 8 minuten.",
    adminNotes: `TE CONTROLEREN DOOR BEHEERDER:
- Prijs ontbreekt (product is niet bestelbaar tot er een prijs is ingevuld).
- Gewicht/verpakkingsgrootte: de verpakkingsafbeelding toont "Inhoud 700 g", terwijl de bereidingswijze op de oude website over 1000 g spreekt. Vul het juiste gewicht in.
- ⚠️ De verpakking draagt een "VEGAN"-label, maar de gepubliceerde ingrediënten bevatten kippenei (5,8%). Er is daarom GEEN vegan-label op de website gezet. Controleer dit dringend.
- De ingrediëntenlijst op de oude website bevat "(buğday unu tuzu)"; vertaald als "(tarwebloem, zout)". Controleer tegen het etiket.
- Allergenen zijn afgeleid uit de gepubliceerde ingrediëntenlijst (tarwe, ei). Controleer tegen het etiket.
- Voorraad, voedingswaarden en bewaaradvies zijn niet gepubliceerd op de oude website.

${HINGEL_SOURCE_TR}`,
    images: [
      { url: "/images/products/patatesli-hingel-verpakking.png", alt: "Verpakking Okan Mantı patatesli hingel" },
      { url: "/images/products/patatesli-hingel-1.jpg", alt: "Hingel met yoghurt, paprikaboter en gedroogde munt" },
      { url: "/images/products/patatesli-hingel-2.jpg", alt: "Schaal hingel met yoghurt en verse kruiden" },
      { url: "/images/products/patatesli-hingel-los.png", alt: "Ongekookte patatesli hingel" },
    ],
  },
];

const DRAFT_NOTICE =
  "> Concepttekst: deze pagina moet door Okan Mantı worden gecontroleerd en aangevuld voordat de webshop live gaat.";

export const pagesSeed = [
  {
    slug: "over-ons",
    title: "Over Okan Mantı",
    intro: "Ek işimiz değil, tek işimiz mantı. Mantı is niet ons bijbaantje, het is ons enige vak.",
    isDraft: false,
    body: `## Sinds 2002

Mantı is het oudste en meest traditionele gerecht uit de Anatolische keuken. Om mantı te maken met de smaak van onze moeders, zetten we al ons vakmanschap in.

## Geïnspireerd door onze moeders

Om mantı, het onmisbare gerecht uit de traditionele Turkse keuken, te produceren, hebben we alle investeringen gedaan die onze sector vraagt. In elk stukje brengen we je de perfecte smaak, met de hoogste aandacht voor gezondheid en hygiëne.

## De smaak die je kent

De smaken waarmee we zijn opgegroeid, proef je aan iedere tafel. "Dit is 'm precies": de smaak die je herkent, is de smaak die je kent. Okan Mantı nodigt je elke dag, onder alle omstandigheden, uit aan de tafel van je moeder.

## Helal

Ons vlees betrekken we van dieren die we zelf laten slachten. Sinds onze oprichting hebben we nooit afgezien van ons helal-principe. Want jij verdient het beste, en wij doen ons uiterste om dat te leveren.

## Mantı: een universele smaak

Op het uitgestrekte gebied waar de Zijderoute van China naar Anatolië loopt, worden meer dan 100 soorten mantı gemaakt. Mantı wordt in 12 landen op verschillende manieren gegeten en is uitgegroeid tot een universele smaak.`,
    seoTitle: "Over ons — Okan Mantı, Turkse mantı sinds 2002",
    seoDescription: "Okan Mantı maakt sinds 2002 traditionele Turkse mantı, geïnspireerd door het recept van onze moeders. Helal en met aandacht voor hygiëne.",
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

[In te vullen door Okan Mantı: alleen geverifieerde levertijden vermelden.]`,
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
    intro: "Hoe Okan Mantı omgaat met je persoonsgegevens.",
    isDraft: true,
    body: `${DRAFT_NOTICE}

## Wie zijn wij?

Okan Mantı, Amsterdam. E-mail: info@okanmanti.nl. [KvK-nummer en vestigingsadres in te vullen.]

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
    intro: "De voorwaarden die gelden voor bestellingen bij Okan Mantı.",
    isDraft: true,
    body: `${DRAFT_NOTICE}

## Artikel 1 — Identiteit

Okan Mantı, Amsterdam. E-mail: info@okanmanti.nl. Telefoon: +31 6 41717461. [KvK-nummer, btw-nummer en vestigingsadres in te vullen.]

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
