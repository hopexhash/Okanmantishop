import type { Metadata } from "next";
import { noindexRobots } from "@/lib/seo-meta";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { CartView } from "@/components/store/cart-view";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("cart.title"), robots: await noindexRobots() };
}

export default async function CartPage() {
  const t = await getT();
  return (
    <div className="container-x container-tight pb-10 pt-8">
      <Breadcrumbs items={[{ name: t("cart.title"), path: "/winkelwagen" }]} />
      <h1 className="display-lg mb-12 mt-8">{t("cart.title")}</h1>
      <Suspense fallback={<div className="skeleton h-64 rounded-sm" />}>
        <CartView />
      </Suspense>
    </div>
  );
}
