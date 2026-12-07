"use client";

import { useActionState, useState } from "react";
import { submitReview } from "@/app/actions/reviews";
import type { FormState } from "@/app/actions/public";
import { IconStar } from "../icons";
import { useT } from "@/i18n/client";

export function ReviewForm({ productId, defaultName }: { productId: number; defaultName: string }) {
  const t = useT();
  const [state, action, pending] = useActionState<FormState, FormData>(submitReview, null);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  if (state?.ok) return <p role="status" className="rounded-sm bg-ivory p-5 font-semibold">{state.message}</p>;
  return (
    <form action={action} className="space-y-4 rounded-sm border border-line bg-white p-6">
      <p className="font-display text-2xl">{t("product.writeReview")}</p>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />
      <fieldset>
        <legend className="field-label">{t("product.yourRating")}</legend>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)} onMouseEnter={() => setHover(n)} aria-label={t("product.starsAria", { n })} aria-pressed={rating === n} className="text-red">
              <IconStar size={28} filled={(hover || rating) >= n} />
            </button>
          ))}
        </div>
        {state?.errors?.rating && <p className="field-error">{state.errors.rating}</p>}
      </fieldset>
      <div>
        <label className="field-label" htmlFor="r-name">{t("product.reviewName")}</label>
        <input id="r-name" name="authorName" defaultValue={defaultName} className="field" required aria-invalid={!!state?.errors?.authorName} />
        {state?.errors?.authorName && <p className="field-error">{state.errors.authorName}</p>}
      </div>
      <div>
        <label className="field-label" htmlFor="r-title">{t("product.reviewTitle")}</label>
        <input id="r-title" name="title" className="field" maxLength={160} />
      </div>
      <div>
        <label className="field-label" htmlFor="r-body">{t("product.reviewBody")}</label>
        <textarea id="r-body" name="body" className="field" required minLength={10} aria-invalid={!!state?.errors?.body} />
        {state?.errors?.body && <p className="field-error">{state.errors.body}</p>}
      </div>
      {state && !state.ok && <p role="alert" className="text-sm font-semibold text-red">{state.message}</p>}
      <button type="submit" disabled={pending} className="btn btn-primary">{pending ? t("product.sending") : t("product.submitReview")}</button>
      <p className="text-xs text-stone">{t("product.reviewModerationNote")}</p>
    </form>
  );
}
