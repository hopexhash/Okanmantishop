import type { Namespace } from "../config";

/** Namespace "search". Keys are used as t("search.<key>"). Dutch is the source text. */
const ns: Namespace = {
  nl: {
    dialogLabel: "Zoeken",
    placeholder: "Zoek op product, categorie of ingrediënt…",
    close: "Zoeken sluiten",
    quickLinks: "Snel naar",
    noResults: "Geen resultaten voor “{q}”.",
    tryAnother: "Probeer een andere zoekterm, of bekijk een van onze categorieën:",
    allProducts: "Alle producten",
    priceTba: "Prijs volgt",
    viewAll: "Bekijk alle resultaten",
  },
  en: {
    dialogLabel: "Search",
    placeholder: "Search by product, category or ingredient…",
    close: "Close search",
    quickLinks: "Jump to",
    noResults: "No results for “{q}”.",
    tryAnother: "Try a different search term, or browse one of our categories:",
    allProducts: "All products",
    priceTba: "Price coming soon",
    viewAll: "View all results",
  },
  tr: {
    dialogLabel: "Ara",
    placeholder: "Ürün, kategori veya malzeme arayın…",
    close: "Aramayı kapat",
    quickLinks: "Hızlı erişim",
    noResults: "“{q}” için sonuç bulunamadı.",
    tryAnother: "Başka bir arama terimi deneyin ya da kategorilerimize göz atın:",
    allProducts: "Tüm ürünler",
    priceTba: "Fiyat yakında",
    viewAll: "Tüm sonuçları gör",
  },
};
export default ns;
