import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema";
import { buildSearchText } from "../src/lib/text";
import { hashPassword } from "../src/lib/password";
import { loadEnv } from "./env";
import { categoriesSeed, pagesSeed, productsSeed } from "./seed-data";
import { categoryTranslations, pageTranslations, productTranslations } from "./seed-translations";
import { PREV_SEO_2026_12 } from "./seed-prev-seo-2026-12";
import { DEFAULT_I18N } from "../src/lib/settings-i18n";

loadEnv();
const client = postgres(process.env.DATABASE_URL!, { max: 1 });
const db = drizzle(client, { schema });

// Seeding is idempotent: existing records (matched by slug) are left untouched so admin edits are never overwritten.
for (const c of categoriesSeed) {
  await db.insert(schema.categories).values(c).onConflictDoNothing({ target: schema.categories.slug });
}
const cats = await db.select().from(schema.categories);

for (const { images, categorySlug, ...p } of productsSeed) {
  const [existing] = await db.select({ id: schema.products.id }).from(schema.products).where(eq(schema.products.slug, p.slug));
  if (existing) continue;
  const categoryId = cats.find((c) => c.slug === categorySlug)?.id ?? null;
  const cat = cats.find((c) => c.id === categoryId);
  const [row] = await db
    .insert(schema.products)
    .values({
      ...p,
      categoryId,
      searchText: buildSearchText([p.name, p.subtitle, p.shortDescription, p.tags, cat?.name, p.ingredients]),
    })
    .returning({ id: schema.products.id });
  await db.insert(schema.productImages).values(images.map((img, i) => ({ ...img, productId: row.id, sortOrder: i })));
  console.log(`+ product ${p.name}`);
}

for (const page of pagesSeed) {
  await db.insert(schema.contentPages).values(page).onConflictDoNothing({ target: schema.contentPages.slug });
}

if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  const [u] = await db.select().from(schema.users).where(eq(schema.users.email, process.env.ADMIN_EMAIL.toLowerCase()));
  if (!u) {
    await db.insert(schema.users).values({
      email: process.env.ADMIN_EMAIL.toLowerCase(),
      passwordHash: await hashPassword(process.env.ADMIN_PASSWORD),
      role: "admin",
      firstName: "Beheerder",
    });
    console.log(`+ admin ${process.env.ADMIN_EMAIL}`);
  }
}


// One-time rebrand "Okan Mantı" → "Okan Foods" for databases created before the rename.
// Guarded by a marker row, so later admin edits are never touched again.
{
  const MARK = "_migration_okan_foods";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    const OLD_SLOGANS = ["Ek işimiz değil, tek işimiz mantı. Mantı is niet ons bijbaantje, het is ons enige vak.", "Ek işimiz değil, tek işimiz MANTI", "Ek işimiz değil, tek işimiz mantı"];
    const NEW_SLOGAN = "Türkiye'nin lezzetleri, sofranıza";
    const fix = (col: unknown) => {
      let e = sql`replace(${col}, 'Okan Mantı', 'Okan Foods')`;
      for (const o of OLD_SLOGANS) e = sql`replace(${e}, ${o}, ${NEW_SLOGAN})`;
      e = sql`replace(${e}, 'Okan Foods, Turkse mantı sinds 2002', 'Okan Foods, Turkse specialiteiten sinds 2002')`;
      return e;
    };
    const P = schema.contentPages;
    await db.update(P).set({ title: fix(P.title), intro: fix(P.intro), body: fix(P.body), seoTitle: fix(P.seoTitle), seoDescription: fix(P.seoDescription) } as never);
    const PR = schema.products;
    await db.update(PR).set({ shortDescription: fix(PR.shortDescription), description: fix(PR.description), seoTitle: fix(PR.seoTitle), seoDescription: fix(PR.seoDescription) } as never);
    const C = schema.categories;
    await db.update(C).set({ description: fix(C.description), seoTitle: fix(C.seoTitle), seoDescription: fix(C.seoDescription) } as never);
    const S = schema.settings;
    await db.update(S).set({ value: sql`(${fix(sql`${S.value}::text`)})::jsonb` } as never);
    await db.insert(S).values({ key: MARK, value: { at: new Date().toISOString() } });
    console.log("✓ Rebranded stored content to Okan Foods");
  }
}

// One-time: founding year is 2019 (Okan Foods), replace the old 2002 in stored content.
{
  const MARK = "_migration_founded_2019";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    const y = (col: unknown) => sql`replace(${col}, '2002', '2019')`;
    const P = schema.contentPages;
    await db.update(P).set({ title: y(P.title), intro: y(P.intro), body: y(P.body), seoTitle: y(P.seoTitle), seoDescription: y(P.seoDescription) } as never);
    const PR = schema.products;
    await db.update(PR).set({ shortDescription: y(PR.shortDescription), description: y(PR.description), seoTitle: y(PR.seoTitle), seoDescription: y(PR.seoDescription) } as never);
    const S = schema.settings;
    await db.update(S).set({ value: sql`(${y(sql`${S.value}::text`)})::jsonb` } as never);
    await db.insert(S).values({ key: MARK, value: { at: new Date().toISOString() } });
    console.log("✓ Founding year set to 2019 in stored content");
  }
}

// Translations (EN/TR) for seeded records that have none yet; admin edits are never overwritten.
{
  let n = 0;
  for (const [slug, tr] of Object.entries(productTranslations)) {
    const r = await db.update(schema.products).set({ translations: tr }).where(sql`${schema.products.slug} = ${slug} and ${schema.products.translations} is null`).returning({ id: schema.products.id });
    n += r.length;
  }
  for (const [slug, tr] of Object.entries(categoryTranslations)) {
    const r = await db.update(schema.categories).set({ translations: tr }).where(sql`${schema.categories.slug} = ${slug} and ${schema.categories.translations} is null`).returning({ id: schema.categories.id });
    n += r.length;
  }
  for (const [slug, tr] of Object.entries(pageTranslations)) {
    const r = await db.update(schema.contentPages).set({ translations: tr }).where(sql`${schema.contentPages.slug} = ${slug} and ${schema.contentPages.translations} is null`).returning({ id: schema.contentPages.id });
    n += r.length;
  }
  if (n) console.log(`✓ Added translations to ${n} record(s)`);
}

// One-time SEO copy update (December 2026): new product/category/page texts, image alt texts (+ EN/TR)
// and homepage texts. A stored value is only replaced while it still equals the previous seed value
// (scripts/seed-prev-seo-2026-12.ts); translations are also filled in where they are missing.
// Admin edits are never overwritten. Guarded by a marker row.
{
  const MARK = "_migration_seo_copy_2026_12";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    const PREV = PREV_SEO_2026_12 as unknown as {
      products: Record<string, Prev>;
      categories: Record<string, Prev>;
      pages: Record<string, Prev>;
      imageAlts: Record<string, string>;
      settings: Record<string, Record<string, string>>;
      settingsI18n: Record<"en" | "tr", Record<string, Record<string, string>>>;
    };
    type Prev = { fields: Record<string, string>; translations: Record<"en" | "tr", Record<string, string>> };
    type Row = Record<string, unknown> & { translations: schema.Translations | null };
    let changed = 0;
    // Admin textareas save CRLF line endings: compare content, not line-ending style.
    const same = (a: unknown, b: unknown) => typeof a === "string" && typeof b === "string" && a.replace(/\r\n/g, "\n").trim() === b.replace(/\r\n/g, "\n").trim();

    /** Fields to update on one row: base fields equal to the previous value, translations missing or equal to the previous value. */
    const diff = (row: Row, prev: Prev, next: Record<string, unknown>, nextTr: schema.Translations | undefined) => {
      const set: Record<string, unknown> = {};
      for (const [k, old] of Object.entries(prev.fields)) {
        if (same(row[k], old) && next[k] != null && next[k] !== old) set[k] = next[k];
      }
      const tr: schema.Translations = structuredClone(row.translations ?? {});
      let trChanged = false;
      for (const lang of ["en", "tr"] as const) {
        for (const [k, old] of Object.entries(prev.translations[lang] ?? {})) {
          const cur = tr[lang]?.[k];
          const nv = nextTr?.[lang]?.[k];
          if (nv && nv !== cur && (cur == null || cur.trim() === "" || same(cur, old))) {
            tr[lang] = { ...(tr[lang] ?? {}), [k]: nv };
            trChanged = true;
          }
        }
      }
      if (trChanged) set.translations = tr;
      changed += Object.keys(set).length;
      return set;
    };

    for (const [slug, prev] of Object.entries(PREV.products)) {
      const [row] = await db.select().from(schema.products).where(eq(schema.products.slug, slug));
      const next = productsSeed.find((p) => p.slug === slug);
      if (!row || !next) continue;
      const set = diff(row as unknown as Row, prev, next, productTranslations[slug]);
      if (!Object.keys(set).length) continue;
      if (set.shortDescription) {
        const cat = cats.find((c) => c.id === row.categoryId);
        set.searchText = buildSearchText([row.name, row.subtitle, set.shortDescription as string, row.tags, cat?.name, row.ingredients]);
      }
      await db.update(schema.products).set(set).where(eq(schema.products.id, row.id));
    }
    for (const [slug, prev] of Object.entries(PREV.categories)) {
      const [row] = await db.select().from(schema.categories).where(eq(schema.categories.slug, slug));
      const next = categoriesSeed.find((c) => c.slug === slug);
      if (!row || !next) continue;
      const set = diff(row as unknown as Row, prev, next, categoryTranslations[slug]);
      if (Object.keys(set).length) await db.update(schema.categories).set(set).where(eq(schema.categories.id, row.id));
    }
    for (const [slug, prev] of Object.entries(PREV.pages)) {
      const [row] = await db.select().from(schema.contentPages).where(eq(schema.contentPages.slug, slug));
      const next = pagesSeed.find((c) => c.slug === slug);
      if (!row || !next) continue;
      const set = diff(row as unknown as Row, prev, next, pageTranslations[slug]);
      if (Object.keys(set).length) await db.update(schema.contentPages).set(set).where(eq(schema.contentPages.id, row.id));
    }

    // Image alt texts: Dutch alt only while unchanged; EN/TR alt only where missing.
    const seedImages = new Map(productsSeed.flatMap((p) => p.images.map((i) => [i.url, i] as const)));
    const imgs = await db.select().from(schema.productImages);
    for (const img of imgs) {
      const next = seedImages.get(img.url);
      if (!next) continue;
      const set: Partial<typeof schema.productImages.$inferInsert> = {};
      const oldAlt = PREV.imageAlts[img.url];
      if (oldAlt != null && same(img.alt, oldAlt) && next.alt !== oldAlt) set.alt = next.alt;
      const tr: schema.Translations = structuredClone(img.translations ?? {});
      let trChanged = false;
      for (const lang of ["en", "tr"] as const) {
        const nv = next.translations?.[lang]?.alt;
        if (nv && !tr[lang]?.alt?.trim()) {
          tr[lang] = { ...(tr[lang] ?? {}), alt: nv };
          trChanged = true;
        }
      }
      if (trChanged) set.translations = tr;
      if (Object.keys(set).length) {
        changed += Object.keys(set).length;
        await db.update(schema.productImages).set(set).where(eq(schema.productImages.id, img.id));
      }
    }

    // Homepage texts in stored settings rows (only exist after an admin saved the section).
    const getP = (o: unknown, path: string) => path.split(".").reduce<unknown>((a, k) => (a == null ? a : (a as Record<string, unknown>)[k]), o);
    const setP = (o: Record<string, unknown>, path: string, v: unknown) => {
      const ks = path.split(".");
      let cur = o as Record<string, unknown>;
      for (const k of ks.slice(0, -1)) cur = cur[k] as Record<string, unknown>;
      cur[ks[ks.length - 1]] = v;
    };
    const NEW_NL: Record<string, Record<string, string>> = {
      hero: {
        title: "Authentieke Turkse specialiteiten, met liefde gemaakt.",
        text: "Van Kayseri mantısı tot patatesli hingel: Turkse mantı volgens de recepten van onze moeders. Diepgevroren en binnen ongeveer 10 minuten op tafel.",
      },
      home: {
        storyText:
          "Okan Foods, voorheen Okan Mantı, maakt sinds 2019 Turkse specialiteiten. Ons hart ligt bij mantı, een van de meest geliefde gerechten uit de traditionele Turkse keuken: langs de Zijderoute, van China tot Anatolië, worden meer dan honderd soorten gemaakt. Wij lieten ons inspireren door onze moeders: om mantı te maken zoals we die van thuis kennen, hebben we alle investeringen gedaan die ons vak vraagt, met de hoogste aandacht voor gezondheid en hygiëne.",
        "whyItems.0.text": "Diepvries-mantı volgens de recepten van onze moeders: recht uit de vriezer in kokend water en binnen ongeveer 10 minuten op tafel.",
      },
    };
    for (const [key, fields] of Object.entries(PREV.settings)) {
      const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, key));
      if (!row || !row.value || typeof row.value !== "object") continue;
      const value = structuredClone(row.value) as Record<string, unknown>;
      let n = 0;
      for (const [path, old] of Object.entries(fields)) {
        if (same(getP(value, path), old) && NEW_NL[key]?.[path]) {
          setP(value, path, NEW_NL[key][path]);
          n++;
        }
      }
      if (n) {
        changed += n;
        await db.update(schema.settings).set({ value, updatedAt: new Date() }).where(eq(schema.settings.key, key));
      }
    }
    const [i18nRow] = await db.select().from(schema.settings).where(eq(schema.settings.key, "i18n"));
    if (i18nRow?.value && typeof i18nRow.value === "object") {
      const value = structuredClone(i18nRow.value) as Record<string, unknown>;
      let n = 0;
      for (const lang of ["en", "tr"] as const) {
        for (const [key, fields] of Object.entries(PREV.settingsI18n[lang])) {
          for (const [path, old] of Object.entries(fields)) {
            const nv = getP(DEFAULT_I18N[lang][key as keyof (typeof DEFAULT_I18N)["en"]], path);
            if (typeof nv === "string" && same(getP(value, `${lang}.${key}.${path}`), old)) {
              setP(value, `${lang}.${key}.${path}`, nv);
              n++;
            }
          }
        }
      }
      if (n) {
        changed += n;
        await db.update(schema.settings).set({ value, updatedAt: new Date() }).where(eq(schema.settings.key, "i18n"));
      }
    }

    await db.insert(schema.settings).values({ key: MARK, value: { at: new Date().toISOString(), changed } });
    console.log(`✓ SEO copy update (${MARK}): ${changed} field(s) updated`);
  }
}

// One-time (December 2026): range categories for the homepage. New categories are inserted above; the
// existing placeholder "börek" row is activated with its new text/photo, but only while it still holds the
// original placeholder (admin edits are never overwritten).
{
  const MARK = "_migration_range_categories_2026_12";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    const [row] = await db.select().from(schema.categories).where(eq(schema.categories.slug, "borek"));
    const next = categoriesSeed.find((c) => c.slug === "borek")!;
    let changed = 0;
    if (row && !row.isActive && (row.description ?? "").includes("Nog niet in het assortiment")) {
      await db
        .update(schema.categories)
        .set({ name: next.name, description: next.description, image: next.image, sortOrder: next.sortOrder, isActive: true, translations: categoryTranslations.borek })
        .where(eq(schema.categories.id, row.id));
      changed++;
    }
    const [spec] = await db.select().from(schema.categories).where(eq(schema.categories.slug, "turkse-specialiteiten"));
    if (spec && !spec.isActive) await db.update(schema.categories).set({ sortOrder: 9 }).where(eq(schema.categories.id, spec.id));
    await db.insert(schema.settings).values({ key: MARK, value: { at: new Date().toISOString(), changed } });
    console.log(`✓ Range categories (${MARK}): ${changed} existing category updated`);
  }
}

// One-time (December 2026): sharper wide banner photos, only where the old default photo is still set.
{
  const MARK = "_migration_banner_photos_2026_12";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    let changed = 0;
    const swaps: [string, string, string, string][] = [
      ["home", "storyImage", "/images/products/kayseri-mantisi-2.jpg", "/images/site/okan-manti-geserveerd.jpg"],
      ["promo", "image", "/images/products/kayseri-mantisi-3.jpg", "/images/site/manti-ambachtelijk-gevouwen.jpg"],
    ];
    for (const [key, field, from, to] of swaps) {
      const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, key));
      const v = row?.value as Record<string, unknown> | undefined;
      if (v && v[field] === from) {
        await db.update(schema.settings).set({ value: { ...v, [field]: to }, updatedAt: new Date() }).where(eq(schema.settings.key, key));
        changed++;
      }
    }
    await db.insert(schema.settings).values({ key: MARK, value: { at: new Date().toISOString(), changed } });
    console.log(`✓ Banner photos (${MARK}): ${changed} setting(s) updated`);
  }
}

// One-time (December 2026): new homepage hero photo, only where the old default is still set.
{
  const MARK = "_migration_hero_photo_2026_12";
  const [done] = await db.select().from(schema.settings).where(eq(schema.settings.key, MARK));
  if (!done) {
    let changed = 0;
    const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "hero"));
    const v = row?.value as Record<string, unknown> | undefined;
    if (v && v.image === "/images/site/hero-manti.jpg") {
      const next: Record<string, unknown> = { ...v, image: "/images/site/turkse-tafel-manti-simit-baklava.jpg" };
      if (v.imageAlt === "Turkse mantı met yoghurt en paprika op een koperen schaal")
        next.imageAlt = "Turkse tafel met mantı op een koperen schaal, simit, poğaça, lahmacun, baklava en Turkse thee";
      await db.update(schema.settings).set({ value: next, updatedAt: new Date() }).where(eq(schema.settings.key, "hero"));
      changed++;
    }
    await db.insert(schema.settings).values({ key: MARK, value: { at: new Date().toISOString(), changed } });
    console.log(`✓ Hero photo (${MARK}): ${changed} setting(s) updated`);
  }
}

console.log("✓ Seed complete");
await client.end();
