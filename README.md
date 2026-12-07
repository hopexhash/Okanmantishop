# Okan Mantı: webshop

A complete e-commerce platform for **Okan Foods** (formerly Okan Mantı; Turkish food since 2019), built to replace www.okanfoods.nl.
Storefront in Dutch, English and Turkish, a full admin area, Mollie payments with verified webhooks, and transactional e-mail.

> **Status:** technically complete and tested. Before launch, the business owner must fill in the data in
> [Configuration before launch](#configuration-before-launch). Prices, weights, nutritional values, shipping costs
> and legal details were deliberately **not** invented.

## Tech stack

| Part | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Server Actions, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS v4, self-hosted fonts (Fraunces + Manrope), brand red `#BD1E2C` taken from the logo |
| Database | PostgreSQL + Drizzle ORM (migrations in `./drizzle`) |
| Payments | Mollie Payments API v2 (REST, no SDK) |
| E-mail | SMTP via Nodemailer |
| Images | `next/image` + sharp (uploads are re-encoded to WebP) |
| Tests | Vitest (unit), Playwright + mock Mollie (E2E) |

## Getting started (local)

```bash
cp .env.example .env              # fill in DATABASE_URL (and optionally the rest)
npm install
npm run db:migrate                # create tables
npm run db:seed                   # categories, products (without prices), pages, settings
npm run admin:create -- you@example.com "a-strong-password"
npm run dev                       # http://localhost:3000 · admin: http://localhost:3000/admin
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` / `build` / `start` | Development / production build / production server |
| `npm run lint` | TypeScript type check |
| `npm test` | Unit tests (pricing, VAT, discounts, shipping rules, Markdown sanitising, redirects) |
| `npm run test:e2e` | E2E against the production build (run `npm run build` first). Creates and drops the database `okanmanti_e2e` and uses a mock Mollie server |
| `npm run db:generate` | Generate a new migration after schema changes |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Idempotent seed: existing records are never overwritten |
| `npm run admin:create -- email "pw"` | Create an administrator, or promote an existing account |

## Environment variables

See **`.env.example`** for the full, documented list.

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL |
| `APP_URL` | ✅ | Public https URL (Mollie webhook/redirect, e-mail links, sitemap, canonicals) |
| `MOLLIE_API_KEY` | for payments | `test_…` or `live_…`. Checkout is blocked while this is missing |
| `MOLLIE_WEBHOOK_URL` | – | Override the webhook URL (e.g. a tunnel) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | for e-mail | Order confirmations, status updates, password resets |
| `ADMIN_NOTIFICATION_EMAIL`, `CONTACT_FORM_TO` | – | Recipients of notifications |
| `UPLOAD_DIR` | – | Storage for uploaded images (persistent volume!) |
| `CRON_SECRET` | for abandoned-cart reminders | Protects `/api/cron/abandoned-carts` |
| `DATABASE_POOL_MAX` | – | Connection pool size |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | – | First admin during `db:seed` |
| `SITE_NOINDEX` | – | `1` = block search engines on every domain. Preview domains (`*.up.railway.app`) are always blocked |
| `SITE_PASSWORD` | – | Pre-launch gate: shows the "Binnenkort open" page to everyone without the access code. Remove at launch |
| `MOLLIE_API_BASE`, `DISABLE_RATE_LIMIT` | test only | Never set in production |

Secrets live only in environment variables, never in the database or the browser bundle. The admin area shows
whether Mollie and SMTP are configured, without revealing the keys.

## Deployment

The app is a standard Node.js server (Node ≥ 20) and needs a PostgreSQL database plus a persistent volume for uploads.

1. Create a PostgreSQL database (e.g. Railway, Neon, Supabase or your own server).
2. Set the environment variables (at least `DATABASE_URL`, `APP_URL`, `MOLLIE_API_KEY`, `SMTP_*`, `UPLOAD_DIR`, `CRON_SECRET`).
3. Build and migrate:
   ```bash
   npm ci && npm run build && npm run db:migrate && npm run db:seed
   npm run admin:create -- owner@okanfoods.nl "strong-password"
   npm start                        # listens on $PORT (default 3000)
   ```
4. Point the domain (www.okanfoods.nl) at it with HTTPS. Set `APP_URL=https://www.okanfoods.nl`.
5. Mollie: no extra configuration needed. Every payment carries the webhook URL `https://www.okanfoods.nl/api/webhooks/mollie`.
   Enable the desired payment methods (iDEAL, Bancontact, cards) in the Mollie dashboard.
6. Cron (optional, for abandoned-cart reminders): call this every hour:
   `curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://www.okanfoods.nl/api/cron/abandoned-carts`
7. Make sure `UPLOAD_DIR` points to persistent storage. On serverless platforms without a persistent disk, use a host with a volume.

Serverless (e.g. Vercel) works for the storefront, but image uploads need a persistent disk; a Node host with a volume
(Railway, Render, Fly.io, a VPS) is the simplest option.

## Security & payments

- **No order is marked as paid without verification.** The Mollie webhook only receives an id. The server fetches the payment
  from Mollie with the secret key and checks amount, currency and order reference. Status changes are atomic and
  idempotent (stock, discount usage and confirmation e-mail are processed exactly once, even when webhooks are repeated).
- "Paid" cannot be set manually in the admin. Refunds go through the Mollie API, and the status follows Mollie's confirmation.
- Prices, discounts, stock and shipping costs are always recalculated on the server; client prices are never trusted.
- Passwords: scrypt. Sessions: random tokens, stored only as hashes in the database, in an httpOnly cookie.
- Every admin page, server action and API route checks the role on the server (`staff` / `admin`). Destructive actions are admin-only.
- Rate limiting on login, registration, password reset, checkout, contact and newsletter (in-memory, per instance).
- Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`); admin is `noindex`. A Content Security Policy can be added once the analytics/payment domains are final.
- CSV exports are protected against formula injection. Uploads are validated and re-encoded (metadata stripped).

## Features at a glance

**Storefront:** homepage (hero, categories, bestsellers, story, featured, why Okan Mantı, promo banner, newsletter),
shop with filters (category, price, availability, storage type, dietary) and sorting, category pages, rich product pages (gallery with zoom,
sticky mobile add-to-cart, nutrition values, allergens, preparation, frequently bought together based on real orders, related products,
genuine reviews from verified buyers), instant search with suggestions, cart drawer and cart page, checkout,
order status page, customer accounts (orders, track & trace, addresses, profile, password reset, account deletion),
wishlist, recently viewed, cookie consent (GA only after consent), legal pages, sitemap, robots, JSON-LD.

**Admin (`/admin`):** dashboard with KPIs, sales chart and launch checklist · products (images, variants, stock, nutrition values,
shipping restrictions, SEO, internal notes, "needs completion" markers) · categories · orders (search, filters, status, notes,
track & trace, refunds, CSV) · customers · reviews (moderation) · discount codes · abandoned carts · homepage & website content ·
pages (Markdown) · newsletter (CSV export, GDPR consent log) · contact messages · shipping (zones, postcodes, methods,
free-shipping threshold, minimum order value, frozen/chilled) · settings · e-mail log · admin users.

## Languages (NL / EN / TR) & SEO

Dutch lives at the root, English under `/en/…` and Turkish under `/tr/…`, with translated paths
(`/producten` → `/en/products` → `/tr/urunler`), self-canonicals and hreflang. `src/proxy.ts` rewrites the prefixed
URLs to the (Dutch) app routes; use `import Link from "@/i18n/link"` with Dutch paths and it localizes them.

- Interface texts: `src/i18n/dict/*.ts` (`nl` / `en` / `tr`). Server: `await getT()`; client: `useT()`.
- Products, categories and pages: the **English / Türkçe** card in each admin editor. Empty fields fall back to Dutch.
- Homepage & website texts: the language tabs on **Admin → Homepage & website**.
- Blog articles: `src/content/blog/` (one file per article, all three languages, own slug per language).
- SEO audit, test results and owner to-dos: [`docs/seo/SEO-AUDIT.md`](docs/seo/SEO-AUDIT.md); keywords:
  [`docs/seo/keyword-strategy.md`](docs/seo/keyword-strategy.md).
- E-mails and the admin area stay Dutch.

## Brand mascot ("Okan")

The mascot is the original character from the Okan Mantı packaging, cut into layers (body, arms, legs, eyelid
mask) on a shared canvas in `public/mascot/` (WebP, ±60 KB total, loaded lazily). The pixels are the original artwork;
only the geometry is animated (transform and opacity only, no animation libraries).

- `src/components/mascot/okan-mascot.tsx`: `<OkanMascot>`, the single reusable component. Props: `pose` (idle, sit, walk,
  present, rest), `size`, `flip`, `product` (real pack image), `intro` / `ambient` actions, `bubble`, `interactive`.
  Ref handle: `play(action)`, `sequence([...])`, `setPose()`, `say()`.
- `actions.ts`: one-shot actions (wave, point, jump, land, look, celebrate, peekIn/out, ok, lift, turn, waveR, …).
  Add a new action by adding one entry there.
- `mascot.css`: looping base poses; loops pause off-screen; everything is static with `prefers-reduced-motion`.
- `scenes.tsx`: choreographies (hero wave + jump onto the headline + pointing at the buttons, peek, sitting on an edge,
  jumping onto headings, celebrations). `signature-promo.tsx`: the homepage signature moment.
- Development playground: `/mascot-lab` (unavailable in production).

## Configuration before launch

The dashboard's **launch checklist** shows live what is still missing. In short:

1. **Product prices**: no prices were known; products without a price are visible but cannot be ordered ("Prijs volgt binnenkort").
2. **Weights / package sizes**: the old site contradicts itself (Kayseri: 750 g on the pack vs. "800 g" in the text; Hingel: 700 g vs. "1000 g"). See each product's internal notes.
3. **Vegan label**: the old site called the mantı "VEGAN", but the published ingredients contain egg (and the Kayseri contains beef). No vegan label is shown.
4. **Allergens**: derived from the published ingredient lists. Verify against the label.
5. **Nutritional values and storage advice**: not published; take them from the label.
6. **Shipping**: no zones or rates are set up (none were invented). Without a zone, checkout is blocked. Configure zones, rates, the free-shipping threshold and frozen transport.
7. **Mollie API key and SMTP**: set them as environment variables.
8. **Company details**: legal name, KvK number and VAT number (not published on the old site).
9. **Legal pages** (shipping, returns, privacy, cookies, terms) are **drafts** with a visible notice; have them checked.
10. **Halal**: the old site states a "helal principle"; there are no certificate details. Only add a certification once there is proof.
11. **Photos**: the available product photos are 500×500 px; higher-resolution images are recommended (upload them via the admin).

## Project structure

```
src/app/(store)/      storefront (Dutch URLs: /winkel, /product/…, /afrekenen …)
src/app/admin/        admin (login + panel); server actions in admin/_actions
src/app/api/          search, cart quote/sync, wishlist, Mollie webhook, cron, CSV export
src/lib/              pricing engine, checkout, orders/payments, Mollie, e-mail, auth, settings
src/db/schema.ts      database schema (Drizzle)
scripts/              migrate, seed, admin:create, e2e
tests/                unit tests
```
