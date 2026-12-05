"use server";

import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, schema } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import type { FormState } from "./public";
import { findVerifiedPurchase } from "@/lib/reviews";

const reviewSchema = z.object({
  productId: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1, "Kies een beoordeling.").max(5),
  title: z.string().trim().max(160).optional(),
  body: z.string().trim().min(10, "Schrijf minimaal 10 tekens.").max(3000),
  authorName: z.string().trim().min(2, "Vul je naam in.").max(120),
});

export async function submitReview(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Log in om een review te schrijven." };
  const parsed = reviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { ok: false, message: "Controleer je review.", errors };
  }
  const orderId = await findVerifiedPurchase(user.id, parsed.data.productId);
  if (!orderId) return { ok: false, message: "Alleen klanten die dit product hebben gekocht kunnen een review schrijven." };
  const [existing] = await db
    .select({ id: schema.reviews.id })
    .from(schema.reviews)
    .where(and(eq(schema.reviews.userId, user.id), eq(schema.reviews.productId, parsed.data.productId)));
  if (existing) return { ok: false, message: "Je hebt dit product al beoordeeld." };
  await db.insert(schema.reviews).values({ ...parsed.data, title: parsed.data.title || null, userId: user.id, orderId, status: "pending" });
  return { ok: true, message: "Bedankt voor je review! Na controle wordt deze op de website geplaatst." };
}
