import type { Namespace } from "../config";

/** Namespace "mascot". Keys are used as t("mascot.<key>"). Dutch is the source text. */
const ns: Namespace = {
  nl: {
    label: "Okan, de Okan Foods-mascotte",
    peekAgain: "Laat Okan nog eens kijken",
    packAlt: "Verpakking {name}",
    presents: "Okan presenteert",
    ourStory: "Ons verhaal",
    aboutTagline: "De smaken van Turkije, aan jouw tafel. Sinds {year}.",
    discoverProducts: "Ontdek onze producten",
    lastUpdated: "Laatst bijgewerkt:",
    askAway: "Vraag maar!",
    faqMissingBefore: "Staat je vraag er niet bij?",
    faqContactLink: "Neem contact met ons op",
    faqMissingAfter: ", we helpen je graag.",
  },
  en: {
    label: "Okan, the Okan Foods mascot",
    peekAgain: "Let Okan take another peek",
    packAlt: "{name} packaging",
    presents: "Okan presents",
    ourStory: "Our story",
    aboutTagline: "The flavours of Turkey, at your table. Since {year}.",
    discoverProducts: "Discover our products",
    lastUpdated: "Last updated:",
    askAway: "Ask away!",
    faqMissingBefore: "Can't find your question?",
    faqContactLink: "Get in touch",
    faqMissingAfter: " and we'll be happy to help.",
  },
  tr: {
    label: "Okan, Okan Foods maskotu",
    peekAgain: "Okan bir kez daha baksın",
    packAlt: "{name} ambalajı",
    presents: "Okan sunar",
    ourStory: "Hikâyemiz",
    aboutTagline: "Türkiye'nin lezzetleri, sofranıza. {year} yılından beri.",
    discoverProducts: "Ürünlerimizi keşfedin",
    lastUpdated: "Son güncelleme:",
    askAway: "Sorun bakalım!",
    faqMissingBefore: "Sorunuz listede yok mu?",
    faqContactLink: "Bize ulaşın",
    faqMissingAfter: ", size memnuniyetle yardımcı oluruz.",
  },
};
export default ns;
