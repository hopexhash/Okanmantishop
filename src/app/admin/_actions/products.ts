"use server";

import { and, eq, inArray, ne } from "drizzle-orm";
import { revalidatePath } from "@/lib/data-cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { buildSearchText, slugify } from "@/lib/text";
import { deleteUpload, saveImage } from "@/lib/uploads";
import { bool, cents, fail, int, list, opt, str, translationsFrom, type AdminState } from "./util";

/** Product text fields that can be translated (EN/TR). */
const PRODUCT_TR_FIELDS = ["name", "subtitle", "shortDescription", "description", "ingredients", "allergens", "mayContain", "preparation", "storage", "packageSize", "servings", "seoTitle", "seoDescription"];

const NUTRITION_KEYS = ["per", "energyKj", "energyKcal", "fat", "saturatedFat", "carbohydrates", "sugars", "fibre", "protein", "salt"] as const;

function revalidateCatalog(slug?: string) {
  revalidatePath("/", "layout");
  if (slug) revalidatePath(`/product/${slug}`);
}

async function refreshSearchText(id: number) {
  const p = await db.query.products.findFirst({ where: eq(schema.products.id, id), with: { category: true } });
  if (!p) return;
  await db
    .update(schema.products)
    .set({ searchText: buildSearchText([p.name, p.subtitle, p.shortDescription, p.tags, p.category?.name, p.ingredients, p.sku]) })
    .where(eq(schema.products.id, id));
}

export async function saveProduct(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = int(fd, "id");
  const errors: Record<string, string> = {};
  const name = str(fd, "name", 200);
  if (name.length < 2) errors.name = "Vul een productnaam in.";
  const slug = slugify(str(fd, "slug", 180) || name);
  if (!slug) errors.slug = "Ongeldige URL-naam.";
  const price = cents(fd, "price");
  const salePrice = cents(fd, "salePrice");
  if (Number.isNaN(price)) errors.price = "Ongeldige prijs (bijv. 12,50).";
  if (Number.isNaN(salePrice)) errors.salePrice = "Ongeldige prijs.";
  if (salePrice != null && price != null && salePrice >= price) errors.salePrice = "Actieprijs moet lager zijn dan de normale prijs.";
  if (salePrice != null && price == null) errors.salePrice = "Vul eerst de normale prijs in.";
  const vatRate = int(fd, "vatRate", 9)!;
  if (![0, 9, 21].includes(vatRate)) errors.vatRate = "Kies 0, 9 of 21%.";
  const weightGrams = int(fd, "weightGrams");
  if (Number.isNaN(weightGrams) || (weightGrams != null && weightGrams < 0)) errors.weightGrams = "Vul een geheel aantal gram in.";
  const stockQuantity = int(fd, "stockQuantity", 0)!;
  const lowStockThreshold = int(fd, "lowStockThreshold", 5)!;
  if (Number.isNaN(stockQuantity) || stockQuantity < 0) errors.stockQuantity = "Ongeldige voorraad.";
  if (Number.isNaN(lowStockThreshold) || lowStockThreshold < 0) errors.lowStockThreshold = "Ongeldige drempel.";
  const status = str(fd, "status") as "draft" | "active" | "archived";
  if (!["draft", "active", "archived"].includes(status)) errors.status = "Ongeldige status.";
  const temperature = str(fd, "temperature") as "ambient" | "chilled" | "frozen";
  if (!["ambient", "chilled", "frozen"].includes(temperature)) errors.temperature = "Ongeldige bewaarklasse.";
  const categoryId = int(fd, "categoryId");

  const [dupe] = await db.select({ id: schema.products.id }).from(schema.products).where(id ? and(eq(schema.products.slug, slug), ne(schema.products.id, id)) : eq(schema.products.slug, slug));
  if (dupe) errors.slug = "Deze URL-naam is al in gebruik.";
  if (Object.keys(errors).length) return fail("Controleer de gemarkeerde velden.", errors);

  const nutrition: Record<string, string> = {};
  for (const k of NUTRITION_KEYS) {
    const v = str(fd, `nutrition.${k}`, 60);
    if (v) nutrition[k] = v;
  }

  const values = {
    name,
    slug,
    subtitle: opt(fd, "subtitle", 200),
    shortDescription: opt(fd, "shortDescription", 1000),
    description: opt(fd, "description", 20000),
    status,
    categoryId: categoryId || null,
    price,
    salePrice,
    vatRate,
    sku: opt(fd, "sku", 80),
    barcode: opt(fd, "barcode", 80),
    weightGrams,
    packageSize: opt(fd, "packageSize", 120),
    servings: opt(fd, "servings", 120),
    ingredients: opt(fd, "ingredients", 5000),
    allergens: opt(fd, "allergens", 2000),
    mayContain: opt(fd, "mayContain", 2000),
    nutrition: Object.keys(nutrition).length ? nutrition : null,
    preparation: opt(fd, "preparation", 5000),
    storage: opt(fd, "storage", 2000),
    temperature,
    trackStock: bool(fd, "trackStock"),
    stockQuantity,
    lowStockThreshold,
    isFeatured: bool(fd, "isFeatured"),
    isBestseller: bool(fd, "isBestseller"),
    sortOrder: int(fd, "sortOrder", 0) || 0,
    tags: list(fd, "tags").slice(0, 30),
    dietary: list(fd, "dietary").map((d) => d.toLowerCase()).slice(0, 10),
    adminNotes: opt(fd, "adminNotes", 20000),
    seoTitle: opt(fd, "seoTitle", 200),
    seoDescription: opt(fd, "seoDescription", 320),
    translations: translationsFrom(fd, PRODUCT_TR_FIELDS),
  };

  let productId = id;
  if (id) {
    const r = await db.update(schema.products).set(values).where(eq(schema.products.id, id)).returning({ id: schema.products.id });
    if (!r.length) return fail("Product niet gevonden.");
  } else {
    const [r] = await db.insert(schema.products).values(values).returning({ id: schema.products.id });
    productId = r.id;
  }

  // Shipping restrictions (methods this product may NOT use)
  const restricted = fd.getAll("restrictedMethods").map(Number).filter((n) => Number.isInteger(n) && n > 0);
  await db.delete(schema.shippingRestrictions).where(eq(schema.shippingRestrictions.productId, productId!));
  if (restricted.length) await db.insert(schema.shippingRestrictions).values(restricted.map((methodId) => ({ productId: productId!, methodId })));

  await refreshSearchText(productId!);
  revalidateCatalog(slug);
  if (!id) redirect(`/admin/producten/${productId}?nieuw=1`);
  return { ok: true, message: "Product opgeslagen." };
}

export async function deleteProduct(fd: FormData) {
  await requireAdmin({ adminOnly: true });
  const id = Number(fd.get("id"));
  const [used] = await db.select({ id: schema.orderItems.id }).from(schema.orderItems).where(eq(schema.orderItems.productId, id)).limit(1);
  if (used) {
    // Keep order history intact: archive instead of hard delete.
    await db.update(schema.products).set({ status: "archived" }).where(eq(schema.products.id, id));
  } else {
    const imgs = await db.select().from(schema.productImages).where(eq(schema.productImages.productId, id));
    await db.delete(schema.products).where(eq(schema.products.id, id));
    for (const i of imgs) await deleteUpload(i.url);
  }
  revalidateCatalog();
  redirect("/admin/producten");
}

export async function duplicateProduct(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const p = await db.query.products.findFirst({ where: eq(schema.products.id, id), with: { images: true, variants: true } });
  if (!p) return;
  const { id: _i, createdAt: _c, updatedAt: _u, images, variants, ...rest } = p;
  const [copy] = await db
    .insert(schema.products)
    .values({ ...rest, name: `${p.name} (kopie)`, slug: `${p.slug}-kopie-${Date.now().toString(36)}`, status: "draft", sku: null })
    .returning({ id: schema.products.id });
  if (images.length) await db.insert(schema.productImages).values(images.map(({ id: _x, productId: _p, ...im }) => ({ ...im, productId: copy.id })));
  if (variants.length) await db.insert(schema.productVariants).values(variants.map(({ id: _x, productId: _p, ...v }) => ({ ...v, productId: copy.id, sku: null })));
  redirect(`/admin/producten/${copy.id}`);
}

export async function bulkProducts(fd: FormData) {
  await requireAdmin();
  const ids = fd.getAll("ids").map(Number).filter((n) => Number.isInteger(n) && n > 0);
  const op = String(fd.get("op"));
  if (!ids.length) return;
  const set =
    op === "activate" ? { status: "active" as const } : op === "draft" ? { status: "draft" as const } : op === "archive" ? { status: "archived" as const } : null;
  if (set) await db.update(schema.products).set(set).where(inArray(schema.products.id, ids));
  revalidateCatalog();
}

/* ───────── Images ───────── */

export async function uploadProductImages(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const productId = Number(fd.get("productId"));
  const files = fd.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return fail("Kies één of meer afbeeldingen.");
  if (files.length > 12) return fail("Maximaal 12 afbeeldingen tegelijk.");
  const [p] = await db.select({ name: schema.products.name, slug: schema.products.slug }).from(schema.products).where(eq(schema.products.id, productId));
  if (!p) return fail("Product niet gevonden.");
  const existing = await db.select({ s: schema.productImages.sortOrder }).from(schema.productImages).where(eq(schema.productImages.productId, productId));
  let order = existing.reduce((m, r) => Math.max(m, r.s), -1) + 1;
  try {
    for (const f of files) {
      const img = await saveImage(f, "products");
      await db.insert(schema.productImages).values({ productId, url: img.url, width: img.width, height: img.height, alt: p.name, sortOrder: order++ });
    }
  } catch (e) {
    return fail((e as Error).message);
  }
  revalidateCatalog(p.slug);
  return { ok: true, message: `${files.length} afbeelding(en) toegevoegd.` };
}

export async function updateProductImage(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = Number(fd.get("id"));
  await db.update(schema.productImages).set({ alt: str(fd, "alt", 300), sortOrder: int(fd, "sortOrder", 0) || 0 }).where(eq(schema.productImages.id, id));
  revalidateCatalog();
  return { ok: true, message: "Opgeslagen." };
}

export async function deleteProductImage(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const [img] = await db.delete(schema.productImages).where(eq(schema.productImages.id, id)).returning();
  if (img) await deleteUpload(img.url);
  revalidateCatalog();
}

export async function makePrimaryImage(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const [img] = await db.select().from(schema.productImages).where(eq(schema.productImages.id, id));
  if (!img) return;
  const all = await db.select().from(schema.productImages).where(eq(schema.productImages.productId, img.productId));
  const ordered = [img, ...all.filter((a) => a.id !== id).sort((a, b) => a.sortOrder - b.sortOrder)];
  for (const [i, a] of ordered.entries()) await db.update(schema.productImages).set({ sortOrder: i }).where(eq(schema.productImages.id, a.id));
  revalidateCatalog();
}

/* ───────── Variants ───────── */

export async function saveVariant(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const productId = Number(fd.get("productId"));
  const id = int(fd, "id");
  const name = str(fd, "name", 160);
  const price = cents(fd, "price");
  const salePrice = cents(fd, "salePrice");
  const stock = int(fd, "stockQuantity", 0)!;
  const weight = int(fd, "weightGrams");
  const errors: Record<string, string> = {};
  if (!name) errors.name = "Vul een naam in.";
  if (Number.isNaN(price)) errors.price = "Ongeldige prijs.";
  if (Number.isNaN(salePrice)) errors.salePrice = "Ongeldige prijs.";
  if (Number.isNaN(stock) || stock < 0) errors.stockQuantity = "Ongeldige voorraad.";
  if (Number.isNaN(weight)) errors.weightGrams = "Ongeldig gewicht.";
  if (Object.keys(errors).length) return fail("Controleer de velden.", errors);
  const values = { name, sku: opt(fd, "sku", 80), price, salePrice, weightGrams: weight, stockQuantity: stock, isActive: bool(fd, "isActive"), sortOrder: int(fd, "sortOrder", 0) || 0 };
  if (id) await db.update(schema.productVariants).set(values).where(and(eq(schema.productVariants.id, id), eq(schema.productVariants.productId, productId)));
  else await db.insert(schema.productVariants).values({ ...values, productId });
  revalidateCatalog();
  return { ok: true, message: "Variant opgeslagen." };
}

export async function deleteVariant(fd: FormData) {
  await requireAdmin();
  await db.delete(schema.productVariants).where(eq(schema.productVariants.id, Number(fd.get("id"))));
  revalidateCatalog();
}

/* ───────── Categories ───────── */

export async function saveCategory(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = int(fd, "id");
  const name = str(fd, "name", 160);
  const slug = slugify(str(fd, "slug", 160) || name);
  if (name.length < 2) return fail("Vul een naam in.", { name: "Vul een naam in." });
  const [dupe] = await db.select({ id: schema.categories.id }).from(schema.categories).where(id ? and(eq(schema.categories.slug, slug), ne(schema.categories.id, id)) : eq(schema.categories.slug, slug));
  if (dupe) return fail("Deze URL-naam is al in gebruik.", { slug: "Al in gebruik." });
  let image = opt(fd, "currentImage", 500);
  const file = fd.get("image");
  if (file instanceof File && file.size > 0) {
    try {
      image = (await saveImage(file, "categories")).url;
    } catch (e) {
      return fail((e as Error).message);
    }
  }
  const values = {
    name,
    slug,
    description: opt(fd, "description", 2000),
    image,
    sortOrder: int(fd, "sortOrder", 0) || 0,
    isActive: bool(fd, "isActive"),
    showInNav: bool(fd, "showInNav"),
    seoTitle: opt(fd, "seoTitle", 200),
    seoDescription: opt(fd, "seoDescription", 320),
    translations: translationsFrom(fd, ["name", "description", "seoTitle", "seoDescription"]),
  };
  if (id) await db.update(schema.categories).set(values).where(eq(schema.categories.id, id));
  else await db.insert(schema.categories).values(values);
  revalidateCatalog();
  return { ok: true, message: "Categorie opgeslagen." };
}

export async function deleteCategory(fd: FormData) {
  await requireAdmin({ adminOnly: true });
  await db.delete(schema.categories).where(eq(schema.categories.id, Number(fd.get("id"))));
  revalidateCatalog();
}
