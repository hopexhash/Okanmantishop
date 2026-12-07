# Performance – www.okanfoods.nl

Status: 7 December 2026. All numbers are measured, not estimated; method and raw results below.

## How it was measured

- **Lab (simulated)**: Lighthouse 12, mobile preset (Moto G Power, simulated slow 4G 1.6 Mbit/s, 150 ms RTT,
  4× CPU slowdown), median of 3 runs per page, against a local production build (`next build` + `next start`)
  served under the real host name.
- **Lab (real browser)**: Chromium with DevTools network throttling (slow 4G, 150 ms latency) and 4× CPU
  throttling; LCP read from the browser's own `largest-contentful-paint` entries; median of 3.
- **Live server**: time to first byte of the deployed site (Railway, europe-west4), median of 3 warm requests.

## Findings (audit)

| # | Finding | Impact | Fix |
|---|---|---|---|
| 1 | **Database in the USA (Railway `iad`), web server in the Netherlands**: every query crossed the Atlantic (~90 ms) | Live TTFB 0.72–1.0 s (network baseline 0.17 s) | Postgres moved to `europe-west4` (same region as the web service) |
| 2 | Hero/product LCP images requested at **Low** priority: Next 16 deprecated `priority`, so no `fetchpriority=high` | LCP load delay 2.6–3.3 s (simulated) | `loading="eager"` + `fetchPriority="high"` on the LCP image of every template |
| 3 | Product page rendered **both** galleries' first image (mobile slider + desktop zoom), each eager | Desktop downloaded a 100vw image it never shows; phones a desktop image | `sizes` with a 16 px candidate for the hidden layout |
| 4 | Product-card hover photo downloaded on touch devices (opacity 0, never shown) | +1 image per card on mobile | Hidden below `lg` (`display:none` → not fetched) |
| 5 | Mascot illustrations (65–75 KB each, 1200 px) fetched at High priority on load, incl. the one in the closed cart drawer | Competed with the hero | Resized to 900 px (−30 %); `src` only set when the mascot is within 600 px of the viewport **and** the page has loaded |
| 6 | Both Manrope files (latin + latin-ext) downloaded and preloaded on every page; an unused font family (Fraunces) declared | +15 KB render-critical font | `unicode-range` per file; only basic Latin is preloaded; Fraunces removed |
| 7 | Settings, menu categories and content pages read from the database on every request | 2–3 extra DB round trips per page | In-process cache (5 min TTL), cleared on every admin save; prices/stock/cart/checkout never cached |
| 8 | Static brand/mascot/photo files served with `max-age=0` | Re-validated on every visit | `public, max-age=604800, stale-while-revalidate=2592000`; optimized images `minimumCacheTTL` 7 days |
| 9 | Accessibility/contrast issues found by Lighthouse | — | Fixed earlier (Accessibility 100) |

Not changed, on purpose:
- **JavaScript**: ~177 KB compressed per page, of which ~118 KB is the React/Next.js runtime and ~40 KB site code.
  TBT is already low (60–230 ms simulated). The 39 KB polyfill chunk is only fetched by legacy browsers.
- **Animations**: all are transform/opacity/clip-path; the reveal observer keeps above-the-fold content visible
  before JavaScript runs; `prefers-reduced-motion` is respected. No layout shifts measured (CLS 0.000 everywhere).
- **Logo SVGs** (~19 KB gzip): whitespace minification saves only ~1 KB; not worth touching the brand files.
- **Third-party scripts**: none load before consent; GA4/GTM/Ads only after consent and only when IDs are set.

## Results

### Lighthouse mobile (simulated), median of 3

| Page | Perf before → after | LCP before → after | Page weight before → after | Images before → after |
|---|---|---|---|---|
| `/` | 76 → 83 | 5.08 → 3.98 s | 934 → 772 KB | 644 → 481 KB |
| `/product/kayseri-mantisi` | 80 → 84 | 4.98 → 4.03 s | 677 → 598 KB | 375 → 295 KB |
| `/categorie/manti` | 85 → 85 | 4.30 → 3.86 s | 651 → 571 KB | 356 → 276 KB |
| `/over-ons` | 89 → 86 | 3.63 → 3.87 s | 548 → 484 KB | 267 → 203 KB |
| `/contact` | 86 → 91 | 4.10 → 3.04 s | 575 → 511 KB | 288 → 224 KB |
| `/en` | 84 → 84 | 3.95 → 4.40 s | 912 → 771 KB | 623 → 481 KB |
| `/en/products` | 82 → 88 | 4.73 → 3.71 s | 625 → 544 KB | 331 → 251 KB |

CLS 0.000 on all pages before and after. FCP ~1.4–1.8 s. Run-to-run noise is ±0.3–0.5 s on LCP.

### Real browser, slow 4G + 4× CPU (local server)

| Page | LCP | FCP |
|---|---|---|
| `/` | 1.11 s (hero image) | 1.09 s |
| `/product/kayseri-mantisi` | 1.16 s (product photo) | 1.12 s |
| `/over-ons` | 1.03 s | 1.03 s |
| `/contact` | 0.91 s | 0.91 s |
| `/en/products` | 1.07 s | 1.07 s |

In a real browser the largest element paints together with the first paint. Lighthouse's simulated mode models
every script as render-blocking for streamed pages and therefore reports a much later LCP; Core Web Vitals in
Search Console use real-visitor data.

### Live server response (TTFB)

See the table at the end of this file (filled in after the database move).

## External / infrastructure notes

- **Railway**: web + Postgres both in `europe-west4` after the move. Railway's edge terminates TLS and serves
  HTTP/2; HTML is compressed by Next.js. Optional: Railway's edge CDN (`cdn` setting) could cache static assets
  closer to visitors outside the EU; not enabled yet.
- **Volume**: the web service has a volume (uploads), so Railway stops the old deployment before starting the new
  one → ~5 s of downtime per deploy. Moving uploads to object storage (S3/R2) would allow zero-downtime deploys.
- **Backups**: Railway backups require the Pro plan. Recommended before launch.

### Live server response after moving the database to the EU (12:41 UTC)

Warm TTFB of the deployed site (measured from outside the EU, so it includes ~0.17 s of network round trip):

| | Before (DB in USA) | After (DB in NL) |
|---|---|---|
| Pages | 0.72–1.00 s | 0.24–0.50 s |

### Coming-soon page (what the public and tools like GTmetrix currently see)

GTmetrix reported LCP 4.5 s because the large mascot stayed invisible until JavaScript had loaded and played its
entrance, and the homepage logo curtain also played over the gate page at `/`. Fixed: the entrance is now a CSS
animation that starts with the first paint (same motion, the scripted wave/pinch follow), the mascot image is
requested at high priority, and the curtain is skipped on the gate page (the real homepage keeps it).

| Lighthouse (median of 3) | Performance | LCP |
|---|---|---|
| Desktop | 100 | 0.8 s |
| Mobile (simulated slow 4G) | 93 | 3.1 s |

Note for GTmetrix: its default test location is Vancouver (Canada); choose London or Amsterdam for numbers
representative of Dutch/Belgian visitors.
