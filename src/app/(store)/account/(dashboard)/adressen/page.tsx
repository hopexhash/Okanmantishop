import type { Metadata } from "next";
import { noindexRobots } from "@/lib/seo-meta";
import Link from "@/i18n/link";
import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { deleteAddress, setDefaultAddress } from "@/app/actions/account";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("account.myAddresses"), robots: await noindexRobots() };
}

export default async function AddressesPage({ searchParams }: { searchParams: Promise<{ opgeslagen?: string }> }) {
  const user = await requireUser("/account/adressen");
  const { opgeslagen } = await searchParams;
  const t = await getT();
  const rows = await db.select().from(schema.addresses).where(eq(schema.addresses.userId, user.id)).orderBy(desc(schema.addresses.isDefault), desc(schema.addresses.createdAt));
  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl">{t("account.navAddresses")}</h2>
        <Link href="/account/adressen/nieuw" className="btn btn-primary btn-sm">{t("account.addAddress")}</Link>
      </div>
      {opgeslagen && <p role="status" className="mb-6 rounded-sm bg-success/10 p-4 text-sm font-semibold text-success">{t("account.addressSaved")}</p>}
      {rows.length === 0 ? (
        <p className="rounded-sm bg-ivory p-8 text-center text-stone">{t("account.noAddresses")}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {rows.map((a) => (
            <li key={a.id} className={`rounded-sm border p-6 ${a.isDefault ? "border-ink" : "border-line"}`}>
              <div className="mb-3 flex items-center justify-between">
                <p className="font-semibold">{a.label || t("account.address")}</p>
                {a.isDefault && <span className="badge">{t("account.default")}</span>}
              </div>
              <address className="not-italic text-sm leading-relaxed text-stone">
                {a.firstName} {a.lastName}<br />
                {a.street} {a.houseNumber}<br />
                {a.postalCode} {a.city}<br />
                {["NL", "BE", "DE", "LU", "FR", "AT"].includes(a.country) ? t(`checkout.country${a.country}`) : a.country}
              </address>
              <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold">
                <Link href={`/account/adressen/${a.id}`} className="link-underline">{t("account.edit")}</Link>
                {!a.isDefault && (
                  <form action={setDefaultAddress}>
                    <input type="hidden" name="id" value={a.id} />
                    <button type="submit" className="link-underline">{t("account.makeDefault")}</button>
                  </form>
                )}
                <form action={deleteAddress}>
                  <input type="hidden" name="id" value={a.id} />
                  <button type="submit" className="text-red link-underline">{t("account.delete")}</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
