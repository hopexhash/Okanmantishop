# Keyword strategy – Okan Foods (www.okanfoods.nl)

Status: December 2026, written before launch. Owner: marketing / site owner.

## 0. Read this first: what this document is and is not

- **No keyword tool was available** when this was written (restricted network). This document therefore contains
  **no search volumes, keyword difficulty or CPC figures**. Every keyword below is marked
  **Volume / difficulty: _te verifiëren in Google Keyword Planner / Search Console_**. Nothing here is an estimate
  dressed up as data.
- What it *does* contain: the keyword universe that fits the **actual** catalogue (2 frozen products, 1 active
  category), the search intent, a qualitative commercial-potential rating with reasoning, and **one target URL per
  keyword** (no cannibalisation).
- Catalogue facts used (from `scripts/seed-data.ts`): Kayseri Mantısı (beef + onion filling, ~10 min), Patatesli
  Hingel (potato + onion filling, ~8 min), both frozen, wheat + egg allergens. Unknown and **not** to be claimed:
  prices, weights (pack 750 g/700 g vs. text 800 g/1000 g), nutrition, storage temperature, halal certification,
  vegan (hingel contains egg), delivery area.

### How to fill in volume and difficulty (owner checklist, ~1 hour)

1. **Google Keyword Planner** (ads.google.com → Tools → Keyword Planner → *Discover new keywords* and
   *Get search volume and forecasts*). A Google Ads account is free; no campaign needs to run, but without
   spend you get ranges (e.g. 10–100) instead of exact numbers, which is enough for prioritising.
   - Paste the keywords of one cluster at a time (column "Keyword" below).
   - Set **Location**: Netherlands (and separately Belgium); **Language**: Dutch for NL clusters, English for the
     EN cluster, Turkish for the TR cluster (the Turkish diaspora often searches in Turkish from NL/BE IPs).
   - Export to CSV; copy "Avg. monthly searches", "Competition" and "Top of page bid" into the tables below.
2. **Google Search Console** (after launch; verify `https://www.okanfoods.nl` as a *Domain* property):
   Performance → Search results → filter *Query contains* "manti" / "mantı" / "hingel" / "turkse"; add the
   *Page* dimension to see which URL ranks for which query (this is also your cannibalisation check).
   Compare 28 days vs. previous period monthly. Queries with many impressions but position 8–20 are the
   quickest wins.
3. **Google Trends** (trends.google.com): compare "manti", "mantı", "turkse pizza", "börek" for
   *Netherlands* and *Belgium*, 5 years, to see seasonality (e.g. Ramadan / winter peaks) and the
   "manti" vs. "mantı" spelling split. Trends shows relative interest only, not volumes.
4. Optional, paid: Ahrefs / Semrush / SE Ranking for keyword difficulty. Do not buy these before Search Console
   has 2–3 months of data.

Legend – **Intent**: Info = informational, Comm = commercial investigation, Trans = transactional,
Nav = navigational, B2B. **Potential** = commercial potential (qualitative): High / Medium / Low.

---

## 1. Cluster: Turkse producten / levensmiddelen / specialiteiten (NL/BE, Dutch)

Broad head terms. Realistic only for the homepage and `/producten`, and only once the range grows; with two
products, big Turkish supermarkets/webshops will outrank us. Still worth targeting because the brand promise
is "Turkse specialiteiten".

| Keyword | Intent | Potential | Target URL | Secondary / variations |
|---|---|---|---|---|
| turkse producten online | Trans | Medium – right intent, but users expect a full assortment (2 SKUs today) | `/producten` | turkse producten kopen, turkse producten bestellen, turkse webshop |
| turkse specialiteiten | Comm | Medium – matches brand positioning | `/` (homepage) | turkse specialiteiten online, authentieke turkse specialiteiten, turkse delicatessen |
| turkse levensmiddelen | Trans/Nav | Low – mostly searches for supermarkets / local stores | `/producten` (secondary only) | turkse levensmiddelen online, turkse supermarkt online |
| turkse gerechten | Info | Low direct, Medium as content entry | `/blog/populaire-turkse-gerechten` | populaire turkse gerechten, traditionele turkse gerechten, turkse keuken |
| okan foods / okan manti / okanmanti | Nav | High – brand; must always rank #1 | `/` | okan mantı, okan pasta, okan foods amsterdam |

Volume / difficulty for all: _te verifiëren in Google Keyword Planner / Search Console_.

## 2. Cluster: Turkse diepvries (NL/BE)

| Keyword | Intent | Potential | Target URL | Secondary / variations |
|---|---|---|---|---|
| turkse diepvriesproducten | Trans | Medium – exact match with what we sell, likely low competition | `/producten` | turkse diepvries, turks diepvries eten |
| diepvries manti / manti diepvries | Trans | High – exactly our products | `/categorie/manti` | diepvriesmantı, bevroren manti, kant-en-klare manti |
| turkse diepvries online bestellen | Trans | Medium – depends on verified delivery area & frozen shipping | `/producten` | diepvries thuisbezorgd turks |

## 3. Cluster: manti (core cluster, NL/BE, Dutch)

| Keyword | Intent | Potential | Target URL | Secondary / variations |
|---|---|---|---|---|
| manti kopen | Trans | **High** – purchase intent, exact category | `/categorie/manti` | mantı kopen, manti bestellen, manti online bestellen, manti webshop |
| turkse manti | Comm/Info | High – mixed intent; category page with intro text answers both | `/categorie/manti` | turkse mantı, turkse manti kopen, echte turkse manti |
| kayseri manti / kayseri mantısı | Comm/Trans | **High** – our flagship product name | `/product/kayseri-mantisi` | kayseri mantı kopen, kayseri mantisi bestellen, manti met gehakt, manti rundergehakt |
| manti bereiden | Info | Medium – top-of-funnel, links to product | `/blog/manti-bereiden` | manti koken, hoe lang manti koken, diepvries manti bereiden, manti saus, manti met yoghurt |
| wat is manti | Info | Low–Medium – awareness for non-Turkish Dutch audience | `/blog/wat-is-manti` | manti betekenis, manti gerecht, manti recept (do not target "recept" with a product page) |
| turkse dumplings | Info/Comm | Medium – how non-Turkish Dutch searchers describe manti | `/blog/manti-vs-dumplings` (info), category as secondary link | turkse ravioli, turkse pasta met gehakt, dumplings met yoghurt |
| manti recept | Info | Low – people who want to make it themselves; only an indirect sale | `/blog/manti-bereiden` (section "zelf maken vs. diepvries"), no own page | manti zelf maken |

Note on spelling: Dutch users type both "manti" and "mantı" (dotless ı). Google mostly treats them as the same;
verify in Search Console which form drives impressions and use that form in titles. The new titles mix both on
purpose ("Kayseri mantı kopen – Turkse manti").

## 4. Cluster: hingel / aardappel-manti

| Keyword | Intent | Potential | Target URL | Secondary / variations |
|---|---|---|---|---|
| hingel / patatesli hingel | Comm/Trans | Medium – niche, low competition expected, exact product | `/product/patatesli-hingel` | hingel kopen, patatesli hingel kopen, hingel bestellen |
| manti met aardappel | Comm | Medium | `/product/patatesli-hingel` | aardappel manti, patates mantı, manti zonder vlees (see note) |
| wat is hingel | Info | Low | `/blog/wat-is-hingel` | hingel betekenis, hambal, çerkez mantısı |

Note: "vegetarische manti / vegan manti" are attractive, but **must not be targeted** until the owner confirms:
the pack says "VEGAN" while the published ingredients contain egg (see README). "Vegetarisch" may be defensible
(no meat in the ingredient list) but needs confirmation about the production line first.

## 5. Cluster: B2B (Dutch)

| Keyword | Intent | Potential | Target URL | Secondary / variations |
|---|---|---|---|---|
| turkse food groothandel | B2B | High value per lead, **but see caveat** | `/zakelijk` | turkse groothandel, turkse levensmiddelen groothandel |
| turkse diepvries groothandel | B2B | High value per lead, caveat | `/zakelijk` | manti groothandel, diepvries manti groothandel, manti leverancier |
| leverancier turkse producten supermarkt | B2B | Medium | `/zakelijk` | turkse producten leverancier, manti leverancier horeca |
| manti horeca | B2B | Medium | `/zakelijk` | manti voor restaurants, horeca diepvries turks |

**Caveat (honest assessment):** Google ranks wholesale pages that show a real wholesale offer: pack sizes / case
quantities, minimum order, delivery regions, lead times, (food-safety) certifications, a price-list request
flow. Today none of these are verified. `/zakelijk` can rank for long-tail enquiry terms ("manti leverancier
horeca"), but head terms like "turkse groothandel" will only become realistic once the owner confirms and
publishes a genuine wholesale offering. Until then, treat B2B as lead capture, not as a traffic channel.

## 6. Cluster: English (NL/BE expats, tourists, international)

| Keyword | Intent | Potential | Target URL | Secondary / variations |
|---|---|---|---|---|
| turkish food products netherlands | Trans | Medium | `/en/products` | turkish food online netherlands, turkish groceries netherlands |
| turkish frozen food | Trans | Medium | `/en/products` | frozen turkish food netherlands |
| buy manti online | Trans | High (small volume expected) | `/en/category/manti` | manti netherlands, order manti, turkish manti buy |
| turkish dumplings / turkish manti | Comm/Info | Medium | `/en/category/manti` (comm), `/en/blog/what-is-manti` (info) | manti dumplings, turkish ravioli |
| kayseri manti | Comm/Trans | High | `/en/product/kayseri-mantisi` | kayseri mantısı, beef manti |
| how to cook frozen manti | Info | Medium | `/en/blog/how-to-cook-frozen-manti` | cooking manti, manti with yoghurt sauce |
| potato manti / hingel | Comm | Low–Medium | `/en/product/patatesli-hingel` | potato dumplings turkish |
| turkish food wholesale netherlands | B2B | see B2B caveat | `/en/business` | turkish food supplier netherlands |

## 7. Cluster: Turkish-language queries (Turkish diaspora in NL/BE)

Typed in Turkish from Dutch/Belgian locations. Likely the most commercially valuable audience (knows the product,
high purchase intent), but phrasing varies a lot ("Hollanda", "Hollanda'da", city names).

| Keyword | Intent | Potential | Target URL | Secondary / variations |
|---|---|---|---|---|
| mantı sipariş hollanda | Trans | **High** | `/tr/kategori/manti` | hollanda'da mantı, online mantı siparişi, mantı satın al |
| kayseri mantısı satın al | Trans | **High** | `/tr/urun/kayseri-mantisi` | kayseri mantısı sipariş, kayseri mantısı hollanda |
| dondurulmuş mantı | Trans | High | `/tr/kategori/manti` | donuk mantı, hazır mantı, dondurulmuş mantı satın al |
| donuk mantı nasıl pişirilir | Info | Medium | `/tr/blog/donuk-manti-nasil-pisirilir` | hazır mantı pişirme, mantı kaç dakika haşlanır |
| patatesli hingel / patatesli mantı | Trans | Medium | `/tr/urun/patatesli-hingel` | hingel sipariş, patatesli mantı satın al |
| türk ürünleri hollanda | Trans | Medium | `/tr/urunler` | türk market hollanda online, hollanda türk gıda |
| helal mantı | Comm | Query note only – see below | (no dedicated page) | helal mantı hollanda |
| mantı nedir / hingel nedir | Info | Low | `/tr/blog/manti-nedir`, `/tr/blog/hingel-nedir` | |

**"helal mantı":** this is a real need of the audience, but Okan Foods has no certificate details on file. The
site only repeats the company's published *principle* ("sinds onze oprichting houden we vast aan ons
helal-principe"; meat from animals slaughtered on own behalf). Do **not** write "helal sertifikalı / gecertificeerd
halal" in titles, descriptions or schema. If certification is confirmed (certifying body + certificate number),
add it to the product pages and the FAQ, then this keyword becomes a High-potential target for the category page.

---

## 8. Cannibalisation map (one primary page per keyword)

| Page | Primary keyword (NL) | EN primary | TR primary | Must NOT target |
|---|---|---|---|---|
| `/` | turkse specialiteiten, brand (okan foods / okan manti) | turkish specialities | türk lezzetleri | manti kopen (→ category) |
| `/producten` | turkse producten (online kopen), turkse diepvriesproducten | turkish food products | türk ürünleri | individual product names |
| `/categorie/manti` | manti kopen, turkse manti, diepvries manti | buy manti online, turkish manti | mantı sipariş, dondurulmuş mantı | kayseri manti, hingel (→ products) |
| `/product/kayseri-mantisi` | kayseri manti(sı) kopen | kayseri manti | kayseri mantısı satın al | generic "manti kopen" |
| `/product/patatesli-hingel` | patatesli hingel, manti met aardappel | potato manti / hingel | patatesli hingel | vegan/vegetarisch manti (unverified) |
| `/blog/wat-is-manti` | wat is manti | what is manti | mantı nedir | manti kopen |
| `/blog/manti-bereiden` | manti bereiden / koken | how to cook frozen manti | donuk mantı nasıl pişirilir | — |
| `/blog/manti-vs-dumplings` | turkse dumplings | turkish dumplings vs … | — | — |
| `/blog/wat-is-hingel` | wat is hingel | what is hingel | hingel nedir | hingel kopen (→ product) |
| `/blog/populaire-turkse-gerechten` | turkse gerechten | popular turkish dishes | popüler türk yemekleri | turkse producten |
| `/over-ons` | okan foods (brand/E-E-A-T), okan mantı (former name) | about okan foods | okan foods hakkında | — |
| `/veelgestelde-vragen` | long-tail questions (hoe lang manti koken, helal?) | faq | sss | — |
| `/zakelijk` | turkse food groothandel, manti leverancier | turkish food wholesale | toptan mantı (check) | consumer terms |

Rule of thumb: blog articles link to the product/category page with the transactional keyword as anchor text;
product pages link back to the category; the category links to both products (this is now in the category intro).
Check monthly in Search Console (Performance → Queries → click a query → Pages tab): if two URLs share impressions
for one query, strengthen the intended page and de-optimise the other (title/H1/anchor text).

## 9. Local SEO assessment

- **No city landing pages** ("manti Amsterdam", "manti Rotterdam", "turkse diepvries Den Haag") are created, and
  none should be until there is evidence. Pages that list cities without a real local service are thin/doorway
  content and risk a Google spam action.
- Evidence the owner would need before creating local pages:
  1. A **verified delivery/service area** (shipping zones configured in Admin → Verzending, with postcodes) and
     real delivery times per region.
  2. Or a **physical location** customers can visit (shop, pick-up point, factory outlet) with opening hours.
  3. Or **named retail partners** (supermarkets / Turkish stores) per city that stock the products, with their
     permission to be listed ("verkrijgbaar bij …" store locator).
  4. Ideally local proof: reviews from customers in that city, local press, photos.
- What to do now instead: create/claim a **Google Business Profile** only if there is an address customers can
  visit or that legitimately serves a service area (settings mention "Okan Pasta, Amsterdam" – owner must confirm
  whether that is a public-facing address). Keep NAP (name, address, phone) identical on the site, GBP and
  directories. Mention "Nederland" (and "België" once shipping exists) as the delivery country, not cities.

## 10. Content gaps

| Gap | Why it matters | Owner input needed |
|---|---|---|
| Prices, pack weight, portions | Product rich results (price) and conversion; "manti kopen" users compare price per kg | Price, final weight (750 g vs 800 g; 700 g vs 1000 g) |
| Nutrition values & storage advice | Completeness, EU food-information rules, trust | Label data, storage temperature |
| Delivery area & frozen shipping info (`/verzending` is a draft) | Needed for any "bestellen/online" keyword and for local SEO | Zones, carriers, delivery days, costs |
| Halal certificate (if any) | Strong decision factor for TR/NL Muslim audience | Certifying body + number, or keep the principle wording |
| Vegetarian status of hingel | "manti zonder vlees / vegetarische manti" | Confirm production line, fix "VEGAN" pack claim |
| Real product photos (higher resolution, uncooked product, pack back side) | Image search, trust; some current photos look like stock serving suggestions | New photography |
| Reviews | Review stars in search results are only allowed with genuine reviews | Ask first customers to review |
| Wholesale offer (`/zakelijk`) | Required for any B2B ranking | Case sizes, MOQ, regions, certifications |
| Where-to-buy (retail) | "manti kopen bij [supermarkt]" type searches | List of stockists |
| Recipes / serving ideas per product (yoghurt-garlic sauce, paprika butter) | Long-tail traffic, internal links to products | Approve recipes, ideally own photos |

## 11. Prioritised roadmap

**Now (done in this release)**
- Unique titles/meta descriptions and richer descriptions for both products and the manti category (NL/EN/TR),
  keyword-led but natural; category intro with links to both products; `/producten` H1 "Turkse producten" /
  "Turkish food products" / "Türk ürünleri"; homepage H1 "Authentieke Turkse specialiteiten, met liefde gemaakt.";
  over-ons E-E-A-T copy (founded 2019, formerly Okan Mantı, mothers' recipes, helal principle, contact link);
  accurate, translated image alt texts.

**Before launch (owner)**
1. Fill in price, weight, storage → then extend titles/descriptions with weight/price if useful.
2. Finish `/verzending` (delivery area) – blocks transactional keywords.
3. Decide on halal wording (certificate or principle only) and on vegetarian/vegan.
4. Verify the site in Google Search Console, submit `sitemap.xml`; set up Bing Webmaster Tools (import from GSC).
5. Run Keyword Planner for all tables above and fill in volume/difficulty.

**First 3 months after launch**
1. Weekly: Search Console → Performance → queries per page; fix cannibalisation per section 8.
2. Publish/refresh blog content in the order: manti bereiden → wat is manti → turkse dumplings → hingel →
   Turkse gerechten (articles exist in NL/EN/TR; update with own photos and internal links to products).
3. Collect the first genuine reviews (product review schema only shows real reviews).
4. Request redirects/backlinks: update the old okanmanti.nl links on Facebook/Instagram profiles, ask partner
   stores to link to the product pages.

**3–6 months**
1. If wholesale is confirmed: expand `/zakelijk` with a real offer (pack sizes, MOQ, regions) → B2B cluster.
2. If a delivery area / stockists are confirmed: a single "Waar te koop / bezorggebied" page; city pages only
   with the evidence listed in section 9.
3. When the range grows (börek, other specialities): activate the prepared categories with real products and
   their own intro text – never as empty/thin pages.
