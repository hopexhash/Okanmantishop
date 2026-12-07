import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { quoteCart } from "@/lib/checkout";
import { getT } from "@/i18n/server";

const bodySchema = z.object({
  items: z
    .array(z.object({ productId: z.number().int().positive(), variantId: z.number().int().positive().nullish(), quantity: z.number().int().min(1).max(99) }))
    .max(50),
  country: z.string().length(2).optional(),
  postalCode: z.string().max(20).optional(),
  discountCode: z.string().max(60).nullish(),
  shippingMethodId: z.number().int().positive().nullish(),
});

export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: (await getT())("errors.invalidRequest") }, { status: 400 });
  const { items, ...opts } = parsed.data;
  const quote = await quoteCart(items, opts);
  return NextResponse.json(quote, { headers: { "Cache-Control": "no-store" } });
}
