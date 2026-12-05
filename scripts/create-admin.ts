/**
 * Create or promote an administrator:
 *   npm run admin:create -- email@example.com "a-strong-password"
 */
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema";
import { hashPassword } from "../src/lib/password";
import { loadEnv } from "./env";

loadEnv();
const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 10) {
  console.error('Usage: npm run admin:create -- <email> "<password (min. 10 chars)>"');
  process.exit(1);
}
const client = postgres(process.env.DATABASE_URL!, { max: 1 });
const db = drizzle(client, { schema });
const lower = email.toLowerCase();
const [existing] = await db.select().from(schema.users).where(sql`lower(${schema.users.email}) = ${lower}`);
const passwordHash = await hashPassword(password);
if (existing) {
  await db.update(schema.users).set({ role: "admin", passwordHash }).where(eq(schema.users.id, existing.id));
  console.log(`✓ ${lower} is now an admin (password updated)`);
} else {
  await db.insert(schema.users).values({ email: lower, passwordHash, role: "admin", firstName: "Beheerder" });
  console.log(`✓ Admin ${lower} created`);
}
await client.end();
