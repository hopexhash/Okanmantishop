import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema";
import { buildSearchText } from "../src/lib/text";
import { hashPassword } from "../src/lib/password";
import { loadEnv } from "./env";
import { categoriesSeed, pagesSeed, productsSeed } from "./seed-data";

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

console.log("✓ Seed complete");
await client.end();
