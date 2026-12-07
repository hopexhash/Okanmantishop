import type { Metadata } from "next";
import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { getContentPage } from "@/lib/catalog";
import { ContentPageView } from "@/components/store/content-page";

export const metadata: Metadata = {
  title: "Allergeneninformatie",
  description: "Ingrediënten en allergenen van alle producten van Okan Foods op één overzichtelijke pagina.",
  alternates: { canonical: "/allergenen" },
};

export default async function AllergensPage() {
  const [page, products] = await Promise.all([
    getContentPage("allergenen"),
    db
      .select({ slug: schema.products.slug, name: schema.products.name, ingredients: schema.products.ingredients, allergens: schema.products.allergens, mayContain: schema.products.mayContain })
      .from(schema.products)
      .where(eq(schema.products.status, "active"))
      .orderBy(asc(schema.products.sortOrder), asc(schema.products.name)),
  ]);
  const p = page ?? { slug: "allergenen", title: "Allergeneninformatie", intro: null, body: "", isDraft: false, updatedAt: new Date() };
  return (
    <ContentPageView page={p}>
      <div className="mt-6 overflow-x-auto rounded-sm border border-line bg-white">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-ivory">
            <tr>
              <th scope="col" className="px-5 py-4 font-semibold">Product</th>
              <th scope="col" className="px-5 py-4 font-semibold">Bevat</th>
              <th scope="col" className="px-5 py-4 font-semibold">Ingrediënten</th>
            </tr>
          </thead>
          <tbody>
            {products.map((r) => (
              <tr key={r.slug} className="border-t border-line align-top">
                <th scope="row" className="px-5 py-4 font-display text-lg font-normal">
                  <Link href={`/product/${r.slug}`} className="hover:text-red">{r.name}</Link>
                </th>
                <td className="px-5 py-4 font-semibold text-red">
                  {r.allergens || <span className="font-normal text-stone">Nog niet ingevuld</span>}
                  {r.mayContain && <span className="mt-1 block font-normal text-stone">Kan sporen bevatten van: {r.mayContain}</span>}
                </td>
                <td className="px-5 py-4 text-ink-soft">{r.ingredients || <span className="text-stone">Nog niet ingevuld</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ContentPageView>
  );
}
