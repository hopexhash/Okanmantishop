import "server-only";
import { revalidatePath as nextRevalidatePath } from "next/cache";

/**
 * Tiny in-process cache for data that every page needs but rarely changes (site settings, menu
 * categories, content pages). It saves several database round trips per request. Prices, stock,
 * carts, orders and customer data are never cached here.
 *
 * Invalidation: every admin save goes through `revalidatePath` below (re-exported for the admin
 * actions), which clears the cache; a TTL caps staleness for writes from elsewhere (e.g. the seed).
 */
const TTL_MS = 5 * 60_000;
const store = new Map<string, { at: number; value: Promise<unknown> }>();

export function cached<T>(key: string, load: () => Promise<T>, ttlMs = TTL_MS): Promise<T> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as Promise<T>;
  const value = load();
  store.set(key, { at: Date.now(), value });
  // Never keep a failed load.
  value.catch(() => store.delete(key));
  return value;
}

export function invalidateDataCache() {
  store.clear();
}

/** next/cache revalidatePath that also clears the data cache. Use in every mutation. */
export function revalidatePath(...args: Parameters<typeof nextRevalidatePath>) {
  invalidateDataCache();
  return nextRevalidatePath(...args);
}
