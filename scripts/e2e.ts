/**
 * End-to-end test of the real checkout → Mollie → webhook flow against a production build.
 *
 *   npm run build && npm run test:e2e
 *
 * Requires a local PostgreSQL server (E2E_DATABASE_URL, default .../okanmanti_e2e; the database is
 * DROPPED and recreated). Mollie is replaced by a local mock server through MOLLIE_API_BASE, so no
 * real payments are made. The mock mimics Mollie's contract: the webhook body only carries an id and
 * the app must fetch the payment to learn its status.
 */
import { spawn, type ChildProcess } from "node:child_process";
import http from "node:http";
import assert from "node:assert/strict";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq, sql } from "drizzle-orm";
import postgres from "postgres";
import { createRequire } from "node:module";
// Playwright is resolved at runtime (pre-installed globally or `npm i -D playwright`); not a build dependency.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const { chromium } = createRequire(import.meta.url)("playwright") as { chromium: any };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Page = any;
import * as schema from "../src/db/schema";
import { hashPassword } from "../src/lib/password";
import { loadEnv } from "./env";

loadEnv();
const DB_URL = process.env.E2E_DATABASE_URL ?? (process.env.DATABASE_URL ?? "postgres://okan:okan@localhost:5432/okanmanti").replace(/\/[^/]+$/, "/okanmanti_e2e");
const PORT = 3100;
const MOCK_PORT = 4010;
const BASE = `http://localhost:${PORT}`;
const MOCK = `http://localhost:${MOCK_PORT}`;

let failures = 0;
async function step(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    console.log(`  ✓ ${name}`);
  } catch (e) {
    failures++;
    console.error(`  ✗ ${name}\n    ${(e as Error).message}`);
  }
}

/* ───────── Mock Mollie ───────── */
type MockPayment = { id: string; status: string; amount: { value: string; currency: string }; amountRefunded?: { value: string; currency: string }; metadata: { orderId: number }; redirectUrl: string; method: string | null };
const payments = new Map<string, MockPayment>();
let seq = 0;
const tamper = new Set<string>();

function startMock() {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url!, MOCK);
    const body = await new Promise<string>((r) => {
      let b = "";
      req.on("data", (c) => (b += c));
      req.on("end", () => r(b));
    });
    const json = (code: number, data: unknown) => {
      res.writeHead(code, { "Content-Type": "application/json" });
      res.end(JSON.stringify(data));
    };
    const authed = /^Bearer test_[A-Za-z0-9]{20,}$/.test(req.headers.authorization ?? "");
    const view = (p: MockPayment) => ({ ...p, amount: tamper.has(p.id) ? { value: "0.01", currency: "EUR" } : p.amount, _links: { checkout: { href: `${MOCK}/checkout/${p.id}` } } });

    if (url.pathname === "/v2/payments" && req.method === "POST") {
      if (!authed) return json(401, { detail: "Unauthorized" });
      const b = JSON.parse(body);
      const id = `tr_mock${String(++seq).padStart(6, "0")}`;
      const p: MockPayment = { id, status: "open", amount: b.amount, metadata: b.metadata, redirectUrl: b.redirectUrl, method: null };
      payments.set(id, p);
      return json(201, view(p));
    }
    let m = url.pathname.match(/^\/v2\/payments\/(tr_\w+)$/);
    if (m && req.method === "GET") {
      if (!authed) return json(401, { detail: "Unauthorized" });
      const p = payments.get(m[1]);
      return p ? json(200, view(p)) : json(404, { detail: "Not found" });
    }
    m = url.pathname.match(/^\/v2\/payments\/(tr_\w+)\/refunds$/);
    if (m && req.method === "POST") {
      const p = payments.get(m[1]);
      if (!authed || !p) return json(404, { detail: "Not found" });
      const b = JSON.parse(body);
      const already = parseFloat(p.amountRefunded?.value ?? "0");
      p.amountRefunded = { value: (already + parseFloat(b.amount.value)).toFixed(2), currency: "EUR" };
      return json(201, { id: `re_mock${seq}`, status: "pending" });
    }
    // Hosted checkout page: the "customer" pays or cancels, then returns to the shop.
    m = url.pathname.match(/^\/checkout\/(tr_\w+)$/);
    if (m) {
      const p = payments.get(m[1]);
      if (!p) return json(404, {});
      const action = url.searchParams.get("action");
      if (action) {
        p.status = action === "pay" ? "paid" : "canceled";
        p.method = action === "pay" ? "ideal" : null;
        res.writeHead(302, { Location: p.redirectUrl });
        return res.end();
      }
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end(`<html><body><h1>Mock Mollie ${p.id} €${p.amount.value}</h1><a id="pay" href="?action=pay">Betalen</a> <a id="cancel" href="?action=cancel">Annuleren</a></body></html>`);
    }
    json(404, { detail: "Unknown mock route" });
  });
  return new Promise<http.Server>((r) => server.listen(MOCK_PORT, () => r(server)));
}

/* ───────── Database ───────── */
async function prepareDb() {
  const adminUrl = DB_URL.replace(/\/[^/]+$/, "/postgres");
  const dbName = DB_URL.split("/").pop()!;
  const admin = postgres(adminUrl, { max: 1 });
  await admin.unsafe(`DROP DATABASE IF EXISTS "${dbName}" WITH (FORCE)`);
  await admin.unsafe(`CREATE DATABASE "${dbName}"`);
  await admin.end();
  const env = { ...process.env, DATABASE_URL: DB_URL };
  for (const script of ["scripts/migrate.ts", "scripts/seed.ts"]) await run("npx", ["tsx", script], env);
  const client = postgres(DB_URL, { max: 2 });
  const db = drizzle(client, { schema });
  // Test-only catalogue data (never written to the real database).
  await db.update(schema.products).set({ price: 1250, trackStock: true, stockQuantity: 10 }).where(eq(schema.products.slug, "kayseri-mantisi"));
  const [zone] = await db.insert(schema.shippingZones).values({ name: "E2E NL", countries: ["NL"], postalPrefixes: [] }).returning();
  await db.insert(schema.shippingMethods).values({ zoneId: zone.id, name: "E2E Diepvries", price: 695, freeThreshold: 5000, supportsFrozen: true, supportsAmbient: true });
  await db.insert(schema.users).values({ email: "e2e-admin@example.com", passwordHash: await hashPassword("E2eAdmin12345"), role: "admin" });
  return { db, client };
}

function run(cmd: string, args: string[], env: NodeJS.ProcessEnv) {
  return new Promise<void>((resolve, reject) => {
    const p = spawn(cmd, args, { env, stdio: "inherit" });
    p.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} ${args.join(" ")} exited ${code}`))));
  });
}

async function startApp(): Promise<ChildProcess> {
  const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], {
    detached: true,
    env: {
      ...process.env,
      NODE_ENV: "production",
      DATABASE_URL: DB_URL,
      APP_URL: BASE,
      MOLLIE_API_KEY: "test_e2emockkey0000000000000000",
      MOLLIE_API_BASE: `${MOCK}/v2`,
      DISABLE_RATE_LIMIT: "1",
      SITE_PASSWORD: "",
      SMTP_HOST: "",
      UPLOAD_DIR: "/tmp/okanmanti-e2e-uploads",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  app.stderr!.on("data", (d) => process.env.E2E_VERBOSE && process.stderr.write(d));
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(BASE)).ok) return app;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error("App did not start (run `npm run build` first)");
}

async function checkout(page: Page, email: string) {
  await page.goto(`${BASE}/product/kayseri-mantisi`);
  await page.getByRole("button", { name: /in winkelwagen/i }).first().click();
  await page.goto(`${BASE}/afrekenen`);
  await page.fill("#email", email);
  await page.fill("#phone", "0612345678");
  await page.fill("#shipping-fn", "Test");
  await page.fill("#shipping-ln", "Klant");
  await page.fill("#shipping-pc", "1011AB");
  await page.fill("#shipping-hn", "1");
  await page.fill("#shipping-st", "Damstraat");
  await page.fill("#shipping-ci", "Amsterdam");
  await page.waitForSelector("input[name=shippingMethod]:checked", { timeout: 15000 });
  await page.check("#acceptTerms");
  await page.getByRole("button", { name: /bestellen en betalen/i }).click();
  try {
    await page.waitForURL(/localhost:4010\/checkout\/tr_/, { timeout: 20000 });
  } catch (e) {
    if (process.env.E2E_SHOTS) await page.screenshot({ path: `${process.env.E2E_SHOTS}/checkout-fail-${Date.now()}.png`, fullPage: true });
    throw e;
  }
  return page.url().match(/(tr_\w+)/)![1];
}

const webhook = (id: string) => fetch(`${BASE}/api/webhooks/mollie`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: `id=${id}` });

async function main() {
  console.log(`E2E database: ${DB_URL}`);
  const mock = await startMock();
  const { db, client } = await prepareDb();
  const app = await startApp();
  const browser = await chromium.launch();
  const ctx = await browser.newContext();
  await ctx.addCookies([{ name: "om_consent", value: encodeURIComponent(JSON.stringify({ necessary: true, analytics: false })), url: BASE }]);
  const page = await ctx.newPage();
  const order = async (paymentId: string) => {
    const [p] = await db.select().from(schema.payments).where(eq(schema.payments.providerPaymentId, paymentId));
    const [o] = await db.select().from(schema.orders).where(eq(schema.orders.id, p.orderId));
    return { o, p };
  };
  const stock = async () => (await db.select().from(schema.products).where(eq(schema.products.slug, "kayseri-mantisi")))[0].stockQuantity;

  try {
    console.log("Checkout & payment");
    let pid = "";
    await step("checkout creates an order awaiting payment with server-side totals", async () => {
      pid = await checkout(page, "e2e-1@example.com");
      const { o } = await order(pid);
      assert.equal(o.status, "awaiting_payment");
      assert.equal(o.total, 1250 + 695);
      assert.equal(payments.get(pid)!.amount.value, "19.45");
    });
    await step("forged webhook with unknown id changes nothing", async () => {
      const r = await webhook("tr_doesnotexist01");
      assert.equal(r.status, 200);
      assert.equal((await order(pid)).o.status, "awaiting_payment");
    });
    await step("malformed webhook is rejected", async () => assert.equal((await webhook("../etc/passwd")).status, 400));
    await step("returning without paying does not mark the order paid", async () => {
      await page.goto(`${BASE}/bestelling/${(await order(pid)).o.accessToken}`);
      await page.getByRole("heading", { name: "We wachten op je betaling" }).first().waitFor();
      assert.equal((await order(pid)).o.status, "awaiting_payment");
    });
    await step("verified payment marks the order paid and adjusts stock once", async () => {
      await page.goto(`${MOCK}/checkout/${pid}`);
      await page.click("#pay");
      await page.waitForURL(/\/bestelling\//);
      await page.getByRole("heading", { name: "Je betaling is ontvangen" }).first().waitFor();
      assert.equal(await page.locator("h1:visible").count(), 1, "exactly one visible h1");
      const { o } = await order(pid);
      assert.equal(o.status, "paid");
      assert.ok(o.paidAt);
      assert.equal(await stock(), 9);
    });
    await step("webhook replays are idempotent", async () => {
      await Promise.all([webhook(pid), webhook(pid), webhook(pid)]);
      assert.equal(await stock(), 9);
      const evts = await db.select().from(schema.orderEvents).where(sql`${schema.orderEvents.orderId} = ${(await order(pid)).o.id} and ${schema.orderEvents.message} like 'Status gewijzigd naar Betaald%'`);
      assert.equal(evts.length, 1);
    });
    await step("cart is cleared after a verified payment", async () => {
      const cart = await page.evaluate(() => localStorage.getItem("om_cart_v1"));
      assert.equal(JSON.parse(cart ?? "[]").length, 0);
    });

    console.log("Payment integrity");
    await step("amount mismatch reported by the provider is never accepted", async () => {
      const id = await checkout(page, "e2e-2@example.com");
      tamper.add(id);
      payments.get(id)!.status = "paid";
      await webhook(id);
      const { o } = await order(id);
      assert.equal(o.status, "awaiting_payment");
      const warn = await db.select().from(schema.orderEvents).where(sql`${schema.orderEvents.orderId} = ${o.id} and ${schema.orderEvents.message} like '%komt niet overeen%'`);
      assert.equal(warn.length, 1);
      assert.equal(await stock(), 9);
    });
    await step("cancelled payment cancels the order", async () => {
      await page.evaluate(() => localStorage.removeItem("om_cart_v1"));
      const id = await checkout(page, "e2e-3@example.com");
      await page.click("#cancel");
      await page.waitForURL(/\/bestelling\//);
      await page.getByRole("heading", { name: "Deze bestelling is geannuleerd" }).first().waitFor();
      assert.equal((await order(id)).o.status, "cancelled");
    });

    console.log("Admin");
    await step("admin area requires login", async () => {
      const r = await fetch(`${BASE}/admin`, { redirect: "manual" });
      assert.ok([302, 303, 307].includes(r.status) || r.url.includes("/admin/login"), "admin requires login");
    });
    await step("admin refund goes through Mollie and status follows the verified state", async () => {
      await page.goto(`${BASE}/admin/login`);
      await page.fill("#email", "e2e-admin@example.com");
      await page.fill("#password", "E2eAdmin12345");
      await page.click("main button[type=submit]");
      await page.waitForURL(`${BASE}/admin`);
      const { o } = await order(pid);
      await page.goto(`${BASE}/admin/bestellingen/${o.id}`);
      await page.getByText("Terugbetalen via Mollie").click();
      const form = page.locator("form").filter({ hasText: "Terugbetaling uitvoeren" });
      await form.locator("input[name=confirm]").check();
      await form.getByRole("button", { name: "Terugbetaling uitvoeren" }).click();
      // Fully refunded: the refund form disappears and the verified status is shown.
      await page.getByText(/Terugbetaling van .* aangevraagd bij Mollie/).first().waitFor();
      assert.equal((await order(pid)).o.status, "refunded");
    });
    await step("CSV export requires admin", async () => {
      const r = await fetch(`${BASE}/api/admin/export/orders`);
      assert.equal(r.status, 401);
    });
    await step("cron endpoint requires the secret", async () => assert.equal((await fetch(`${BASE}/api/cron/abandoned-carts`, { method: "POST" })).status, 401));
  } finally {
    await browser.close();
    try {
      process.kill(-app.pid!, "SIGTERM");
    } catch {}
    mock.close();
    await client.end();
  }
  console.log(failures ? `\n${failures} step(s) failed` : "\nAll E2E steps passed");
  process.exit(failures ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
