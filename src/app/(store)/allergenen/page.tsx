import type { Metadata } from "next";
import Link from "@/i18n/link";
import { canonicalUrl, pageMetadata } from "@/lib/seo-meta";
import { JsonLd, webPageJsonLd } from "@/lib/seo";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { getContentPage } from "@/lib/catalog";
import { ContentPageView } from "@/components/store/content-page";
import { getLocale, getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return pageMetadata({ path: "/allergenen", title: t("seo.allergensTitle"), description: t("seo.allergensDescription") });
}

export default async function AllergensPage() {
  const [page, products, t] = await Promise.all([
    getContentPage("allergenen"),
    db
      .select({ slug: schema.products.slug, name: schema.products.name, ingredients: schema.products.ingredients, allergens: schema.products.allergens, mayContain: schema.products.mayContain })
      .from(schema.products)
      .where(eq(schema.products.status, "active"))
      .orderBy(asc(schema.products.sortOrder), asc(schema.products.name)),
    getT(),
  ]);
  const [locale, url] = await Promise.all([getLocale(), canonicalUrl("/allergenen")]);
  const p = page ?? { slug: "allergenen", title: t("pages.allergensTitle"), intro: null, body: "", isDraft: false, updatedAt: new Date() };
  return (
    <>
    <JsonLd data={webPageJsonLd("WebPage", { url, name: t("seo.allergensTitle"), description: t("seo.allergensDescription"), locale, dateModified: page?.updatedAt })} />
    <ContentPageView page={p}>
      <div className="mt-6 overflow-x-auto rounded-sm border border-line bg-white">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-ivory">
            <tr>
              <th scope="col" className="px-5 py-4 font-semibold">{t("pages.allergensColProduct")}</th>
              <th scope="col" className="px-5 py-4 font-semibold">{t("pages.allergensColContains")}</th>
              <th scope="col" className="px-5 py-4 font-semibold">{t("pages.allergensColIngredients")}</th>
            </tr>
          </thead>
          <tbody>
            {products.map((r) => (
              <tr key={r.slug} className="border-t border-line align-top">
                <th scope="row" className="px-5 py-4 font-display text-lg font-normal">
                  <Link href={`/product/${r.slug}`} className="hover:text-red">{r.name}</Link>
                </th>
                <td className="px-5 py-4 font-semibold text-red">
                  {r.allergens || <span className="font-normal text-stone">{t("pages.notYetFilled")}</span>}
                  {r.mayContain && <span className="mt-1 block font-normal text-stone">{t("pages.mayContain", { list: r.mayContain })}</span>}
                </td>
                <td className="px-5 py-4 text-ink-soft">{r.ingredients || <span className="text-stone">{t("pages.notYetFilled")}</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ContentPageView>
    </>
  );
}
