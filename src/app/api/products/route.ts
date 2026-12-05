import { NextResponse, type NextRequest } from "next/server";
import { getProductsByIds } from "@/lib/catalog";
import { effectiveUnitPrice } from "@/lib/pricing";

/** Public, minimal product info by id (recently viewed, wishlist). */
export async function GET(req: NextRequest) {
  const ids = (req.nextUrl.searchParams.get("ids") ?? "")
    .split(",")
    .map((x) => parseInt(x, 10))
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 50);
  const products = await getProductsByIds(ids);
  return NextResponse.json({
    products: products.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      image: p.image,
      imageAlt: p.imageAlt,
      price: effectiveUnitPrice(p),
      regularPrice: p.price,
      packageSize: p.packageSize,
      inStock: p.inStock,
      purchasable: p.purchasable,
      shortDescription: p.shortDescription,
      categoryName: p.categoryName,
    })),
  });
}
