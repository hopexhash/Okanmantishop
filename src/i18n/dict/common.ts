import type { Namespace } from "../config";

/** Namespace "common". Keys are used as t("common.<key>"). Dutch is the source text. */
const ns: Namespace = {
  nl: {
    skipToContent: "Naar de inhoud",
    announcement: "Aankondiging",
    home: "Home",
    breadcrumb: "Kruimelpad",
    homepage: "Homepage",
    toHomepage: "Naar de homepage",
    loading: "Laden",
    priceTba: "Prijs volgt",
    soldOut: "Uitverkocht",
  },
  en: {
    skipToContent: "Skip to content",
    announcement: "Announcement",
    home: "Home",
    breadcrumb: "Breadcrumb",
    homepage: "Homepage",
    toHomepage: "Back to the homepage",
    loading: "Loading",
    priceTba: "Price coming soon",
    soldOut: "Sold out",
  },
  tr: {
    skipToContent: "İçeriğe geç",
    announcement: "Duyuru",
    home: "Ana sayfa",
    breadcrumb: "Sayfa yolu",
    homepage: "Ana sayfa",
    toHomepage: "Ana sayfaya dön",
    loading: "Yükleniyor",
    priceTba: "Fiyat yakında",
    soldOut: "Tükendi",
  },
};
export default ns;
