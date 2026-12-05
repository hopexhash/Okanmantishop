import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type DB = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as unknown as { __okanDb?: DB; __okanSql?: ReturnType<typeof postgres> };

function createDb(): DB {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env and configure PostgreSQL.");
  const client = postgres(url, { max: Number(process.env.DATABASE_POOL_MAX ?? 10), prepare: false });
  globalForDb.__okanSql = client;
  return drizzle(client, { schema });
}

/** Lazily-created singleton so builds without DATABASE_URL don't crash at import time. */
export const db: DB = new Proxy({} as DB, {
  get(_t, prop) {
    if (!globalForDb.__okanDb) globalForDb.__okanDb = createDb();
    const value = Reflect.get(globalForDb.__okanDb, prop);
    return typeof value === "function" ? value.bind(globalForDb.__okanDb) : value;
  },
});

export { schema };
