import Image from "next/image";
import Link from "next/link";
import { and, asc, eq, ilike, isNull, or, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { formatPrice } from "@/lib/money";
import { foldText } from "@/lib/text";
import { bulkProducts } from "@/app/admin/_actions/products";
import { Empty, PageHeader, Pill } from "@/components/admin/ui";
import { Submit } from "@/components/admin/form";

export const metadata = { title: "Producten" };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; filter?: string; cat?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const where: SQL[] = [];
  if (sp.q) where.push(or(ilike(schema.products.searchText, `%${foldText(sp.q)}%`), ilike(schema.products.sku, `%${sp.q}%`))!);
  if (sp.status && ["draft", "active", "archived"].includes(sp.status)) where.push(eq(schema.products.status, sp.status as "draft"));
  if (sp.filter === "missing") where.push(or(isNull(schema.products.price), isNull(schema.products.weightGrams), isNull(schema.products.nutrition))!);
  if (sp.filter === "lowstock") where.push(and(eq(schema.products.trackStock, true), sql`${schema.products.stockQuantity} <= ${schema.products.lowStockThreshold}`)!);
  if (sp.cat) where.push(eq(schema.products.categoryId, Number(sp.cat)));

  const [rows, cats] = await Promise.all([
    db.query.products.findMany({
      where: where.length ? and(...where) : undefined,
      with: { images: { orderBy: (i, { asc }) => [asc(i.sortOrder)], limit: 1 }, category: true, variants: true },
      orderBy: [asc(schema.products.sortOrder), asc(schema.products.name)],
      limit: 500,
    }),
    db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder)),
  ]);

  return (
    <>
      <PageHeader title="Producten" description={`${rows.length} product(en)`} actions={<Link href="/admin/producten/nieuw" className="btn btn-primary btn-sm">Nieuw product</Link>} />
      <form className="mb-5 flex flex-wrap gap-3" role="search">
        <label className="sr-only" htmlFor="q">Zoeken</label>
        <input id="q" name="q" defaultValue={sp.q} placeholder="Zoek op naam of SKU…" className="field h-10 max-w-xs" />
        <select name="status" defaultValue={sp.status ?? ""} className="field h-10 w-auto" aria-label="Status">
          <option value="">Alle statussen</option><option value="active">Actief</option><option value="draft">Concept</option><option value="archived">Gearchiveerd</option>
        </select>
        <select name="cat" defaultValue={sp.cat ?? ""} className="field h-10 w-auto" aria-label="Categorie">
          <option value="">Alle categorieën</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select name="filter" defaultValue={sp.filter ?? ""} className="field h-10 w-auto" aria-label="Filter">
          <option value="">Geen filter</option><option value="missing">Ontbrekende gegevens</option><option value="lowstock">Lage voorraad</option>
        </select>
        <button className="btn btn-dark btn-sm h-10">Filter</button>
      </form>
      {rows.length === 0 ? (
        <Empty>Geen producten gevonden.</Empty>
      ) : (
        <form action={bulkProducts} className="admin-card overflow-x-auto">
          <div className="flex items-center gap-2 border-b border-line px-4 py-3 text-sm">
            <span className="text-stone">Met selectie:</span>
            <select name="op" className="field h-9 w-auto" aria-label="Bulkactie">
              <option value="activate">Activeren</option><option value="draft">Naar concept</option><option value="archive">Archiveren</option>
            </select>
            <Submit className="btn btn-outline btn-sm h-9" pendingText="…">Toepassen</Submit>
          </div>
          <table className="admin-table">
            <thead><tr><th className="w-8"><span className="sr-only">Selecteer</span></th><th>Product</th><th>Status</th><th>Prijs</th><th>Voorraad</th><th>Categorie</th><th>Aanvullen</th></tr></thead>
            <tbody>
              {rows.map((p) => {
                const missing = [p.price == null && "prijs", p.weightGrams == null && "gewicht", !p.nutrition && "voedingswaarde", !p.allergens && "allergenen", !p.storage && "bewaren", !p.images.length && "foto"].filter(Boolean) as string[];
                return (
                  <tr key={p.id}>
                    <td><input type="checkbox" name="ids" value={p.id} className="checkbox" aria-label={`Selecteer ${p.name}`} /></td>
                    <td>
                      <Link href={`/admin/producten/${p.id}`} className="flex items-center gap-3 font-semibold hover:text-red">
                        <span className="relative h-11 w-11 flex-none overflow-hidden rounded-sm bg-ivory">{p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="44px" className="object-cover" />}</span>
                        <span>{p.name}{p.sku && <span className="block text-xs font-normal text-stone">{p.sku}</span>}</span>
                      </Link>
                    </td>
                    <td><Pill tone={p.status === "active" ? "good" : p.status === "draft" ? "warn" : "neutral"}>{{ active: "Actief", draft: "Concept", archived: "Gearchiveerd" }[p.status]}</Pill></td>
                    <td>{p.price == null ? <span className="text-red">Niet ingesteld</span> : p.salePrice ? <><s className="text-stone">{formatPrice(p.price)}</s> {formatPrice(p.salePrice)}</> : formatPrice(p.price)}</td>
                    <td>{p.trackStock ? <span className={p.stockQuantity <= p.lowStockThreshold ? "font-semibold text-red" : ""}>{p.stockQuantity}</span> : <span className="text-stone">Niet bijgehouden</span>}{p.variants.length > 0 && <span className="block text-xs text-stone">{p.variants.length} varianten</span>}</td>
                    <td>{p.category?.name ?? "—"}</td>
                    <td className="text-xs text-stone">{missing.length ? missing.join(", ") : "✓"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </form>
      )}
    </>
  );
}
