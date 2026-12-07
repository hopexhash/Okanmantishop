# SEO audit & implementation – www.okanfoods.nl

Status: 7 December 2026, pre-launch (the site is still behind the `SITE_PASSWORD` "Binnenkort open" gate, which sends
`noindex` and blocks crawling; nothing below is visible to Google until the gate is removed).
Keyword research and landing-page mapping: see [`keyword-strategy.md`](keyword-strategy.md).

## 1. Audit findings (before this round) and what was done

| # | Finding | Priority | Status |
|---|---|---|---|
| 1 | English and Turkish existed only via a cookie on the same URL → Google could only ever index Dutch; no hreflang | Critical | **Fixed**: own URLs per language (`/`, `/en/…`, `/tr/…`) with translated paths (`/en/products`, `/tr/urunler`), self-canonicals, reciprocal hreflang (nl/en/tr + x-default), `<html lang>` per URL, no browser-language redirects |
| 2 | Shop listing at `/winkel` (no search demand) | High | Renamed to `/producten` ("Turkse producten"); `/winkel` → 308 permanent |
| 3 | Titles/descriptions partly generic or missing per language | High | Unique title + description on every indexable page in all 3 languages (crawl: 51 indexable URLs, 0 duplicates) |
| 4 | Structured data limited to Organization/Product/Breadcrumb | High | Organization (+`alternateName` Okan Mantı), WebSite + SearchAction, Product/ProductGroup (offers only with a real price), BreadcrumbList (localized), CollectionPage + ItemList, AboutPage, ContactPage, FAQPage (visible FAQ only), Article + FAQPage on blog posts. All blocks parse; no fake ratings/prices |
| 5 | Sitemap Dutch-only, no alternates | High | Multilingual sitemap with `xhtml:link` alternates per URL, products with image entries, blog per language; drafts/noindex pages excluded |
| 6 | robots.txt disallows only Dutch private routes | Medium | Private routes disallowed in all languages; sitemap referenced; preview hosts stay fully blocked |
| 7 | No informational content to rank for "manti bereiden", "wat is manti" … | High | Blog with 6 articles × 3 languages (per-language slugs) linked to products |
| 8 | No B2B landing page for wholesale/retail queries | Medium | `/zakelijk` (`/en/business`, `/tr/kurumsal`) with a working enquiry form (stored + emailed), no invented wholesale claims |
| 9 | Heading hierarchy skipped levels (Markdown h3 under h1), product cards | Medium | Exactly one H1 per page, no skipped levels (verified by crawl) |
| 10 | Image alt text Dutch-only; some alts didn't match the photo | Medium | Alts corrected and translated (product_images.translations) |
| 11 | No analytics/consent infrastructure beyond GA-after-consent | Medium | Consent Mode v2 (default denied), GA4 / GTM / Google Ads load only with consent and only when IDs are set; GA4 e-commerce + lead + click events; Search Console / Bing verification fields |
| 12 | Homepage LCP 5.1 s (mobile, simulated slow 4G) | Medium | Mascot images resized (1200→900 px, −30 %), hero stays `priority`; LCP now 3.4–4.2 s, Performance 84–91 |
| 13 | Accessibility: contrast on red, labels, focusable content in closed drawers | Medium | Fixed → Accessibility 100 |
| 14 | HTTP not forced to HTTPS by the app | Low | 308 to https on real domains + HSTS |
| 15 | Unknown URLs return HTTP 200 (with `noindex`) because the storefront `loading.tsx` streams before `notFound()` | Low | **Open** – Google treats them as excluded (noindex). Removing the streaming loader would bring back the "footer first" flash on slow navigations. Revisit if Search Console reports many soft 404s |

## 2. Test results (production build)

- Crawler (all links from `/`, `/en`, `/tr`): 81 URLs, 51 indexable; **0** broken links, **0** broken images,
  **0** missing/duplicate titles or descriptions, canonicals self-referencing, hreflang complete, one H1, all JSON-LD valid.
- Lighthouse (mobile, simulated throttling) on `/`, `/producten`, `/categorie/manti`, `/product/kayseri-mantisi`,
  `/en/blog/what-is-manti`, `/zakelijk`: **SEO 100** and **Accessibility 100** when served under the real host name,
  **Best Practices 100**, **Performance 84–91** (LCP 3.4–4.2 s, CLS 0, TBT 60–170 ms).
  (On localhost/preview hosts SEO shows 69 by design: robots.txt blocks everything there.)
- Unit tests 129/129, E2E checkout/payment suite 13/13, production build OK.

## 3. What the owner must do (cannot be done from code)

1. **Launch**: remove `SITE_PASSWORD` in Railway. Until then the whole site is `noindex`.
2. **Google Search Console**: add a *Domain* property `okanfoods.nl` (DNS TXT at mijndomein) or a URL-prefix
   property `https://www.okanfoods.nl` using the HTML-tag method (paste the code in Admin → Instellingen →
   Analytics → *Search Console-verificatie*). Submit `https://www.okanfoods.nl/sitemap.xml`.
3. **Bing Webmaster Tools**: same, field *Bing-verificatie*.
4. **GA4 / GTM / Google Ads**: create the properties and paste the IDs in Admin → Instellingen → Analytics
   (use GA4 *either* directly *or* inside GTM, not both). Create a Google Ads purchase conversion and paste its label.
   Mark `generate_lead` and `purchase` as key events in GA4.
5. **Google Merchant Center**: only after prices are set. Feed: `https://www.okanfoods.nl/feeds/google-merchant.xml`
   (lists only products with a real price). Configure shipping zones/rates in the admin first so the site, feed
   and structured data agree.
6. **Google Business Profile**: only with a real, verifiable address/service area.
7. **okanmanti.nl**: at launch, 301-forward the old domain to `https://www.okanfoods.nl` and update social profile links.
8. **SMTP**: needed for contact/business enquiry notification e-mails.

## 4. Open data questions (blocking further SEO gains)

Prices · confirmed pack weights (750 g/700 g on the pack vs. 800 g/1000 g in old texts) · storage temperature and
nutrition values from the label · halal certificate details (until then only the published "helal-principe" wording) ·
whether hingel can be called vegetarian · delivery area (needed before any city/region landing pages) · wholesale
facts for `/zakelijk` (case sizes, minimums, regions) · higher-resolution own product photography.

## 5. Roadmap after launch

- Weeks 1–4: verify Search Console, submit sitemap, watch *Pages* (indexing) and *Enhancements* (Product, Breadcrumb).
- Monthly: one new article per cluster gap (see keyword-strategy.md), refresh product copy with confirmed data,
  add real customer reviews (only genuine, verified buyers – the site already supports this).
- When the range grows (börek etc.): activate the prepared categories only with ≥ 2 products and an intro text.
- Local/regional pages only once real distribution points or delivery zones exist.

## 6. Architecture notes (for developers)

- Languages: `src/i18n/routing.ts` (segment maps, `localizePath`/`parsePath`), `src/proxy.ts` (rewrites, canonical
  redirects, gate, https). Links: `import Link from "@/i18n/link"` with Dutch internal paths.
- Metadata: `pageMetadata()` / `pageAlternates()` in `src/lib/seo-meta.ts`; strings in `src/i18n/dict/seo.ts`.
- Structured data builders: `src/lib/structured-data.ts`; blog schema: `src/content/blog/schema.ts`.
- Sitemap/robots helpers: `src/lib/crawl.ts`. Merchant feed: `src/lib/merchant-feed.ts`.
- Tracking: `src/lib/track.ts`, consent: `src/components/store/cookie-consent.tsx`.
- Blog articles: `src/content/blog/*.ts` (one file per article, nl/en/tr with own slug).
