import { eq } from "drizzle-orm";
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

console.log("✓ Seed complete");
await client.end();
