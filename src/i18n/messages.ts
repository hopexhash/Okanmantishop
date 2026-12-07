import { LOCALES, type Dict, type Locale, type Namespace } from "./config";
import common from "./dict/common";
import nav from "./dict/nav";
import footer from "./dict/footer";
import search from "./dict/search";
import cookies from "./dict/cookies";
import newsletter from "./dict/newsletter";
import pages from "./dict/pages";
import contact from "./dict/contact";
import home from "./dict/home";
import shop from "./dict/shop";
import product from "./dict/product";
import mascot from "./dict/mascot";
import cart from "./dict/cart";
import checkout from "./dict/checkout";
import order from "./dict/order";
import account from "./dict/account";
import errors from "./dict/errors";
import blog from "./dict/blog";
import seo from "./dict/seo";
import business from "./dict/business";

const NAMESPACES: Record<string, Namespace> = { common, nav, footer, search, cookies, newsletter, pages, contact, home, shop, product, mascot, cart, checkout, order, account, errors, blog, seo, business };

/** Flat dictionaries per language: { "ns.key": "text" }. */
export const messages = Object.fromEntries(
  LOCALES.map((l) => [l, Object.fromEntries(Object.entries(NAMESPACES).flatMap(([ns, d]) => Object.entries(d[l]).map(([k, v]) => [`${ns}.${k}`, v])))]),
) as Record<Locale, Dict>;
