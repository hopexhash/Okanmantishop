import type { Metadata } from "next";
import { noindexRobots } from "@/lib/seo-meta";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { AddressForm } from "@/components/store/account-forms";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("account.editAddress"), robots: await noindexRobots() };
}

export default async function EditAddressPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser("/account/adressen");
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) notFound();
  const [a] = await db.select().from(schema.addresses).where(and(eq(schema.addresses.id, n), eq(schema.addresses.userId, user.id)));
  if (!a) notFound();
  const t = await getT();
  const { createdAt: _c, updatedAt: _u, userId: _uid, ...data } = a;
  return (
    <div className="max-w-2xl">
      <h2 className="mb-6 font-display text-2xl">{t("account.editAddress")}</h2>
      <AddressForm address={data} />
    </div>
  );
}
