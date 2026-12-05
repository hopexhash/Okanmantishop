import "server-only";
import { quoteCart, type CartInputItem } from "./checkout";

/** Turns stored cart items into fully hydrated client cart items using current database data. */
export async function hydrateCartItems(items: CartInputItem[]) {
  if (!items.length) return [];
  const q = await quoteCart(items, {});
  return q.lines.map((l) => ({
    productId: l.productId,
    variantId: l.variantId ?? null,
    quantity: l.quantity,
    name: l.name,
    slug: l.slug,
    image: l.image,
    unitPrice: l.unitPrice,
    packageSize: l.packageSize,
  }));
}
