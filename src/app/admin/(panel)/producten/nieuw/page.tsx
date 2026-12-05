import { asc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { ProductEditor } from "@/components/admin/product-editor";

export const metadata = { title: "Nieuw product" };

export default async function NewProduct() {
  await requireAdmin();
  const [cats, methods] = await Promise.all([
    db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder)),
    db.select().from(schema.shippingMethods).orderBy(asc(schema.shippingMethods.sortOrder)),
  ]);
  return (
    <>
      <PageHeader title="Nieuw product" back={{ href: "/admin/producten", label: "Producten" }} />
      <ProductEditor categories={cats} methods={methods} restricted={[]} />
    </>
  );
}
