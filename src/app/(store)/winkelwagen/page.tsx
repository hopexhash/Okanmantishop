import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { CartView } from "@/components/store/cart-view";

export const metadata: Metadata = { title: "Winkelwagen", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="container-x pb-10 pt-8">
      <Breadcrumbs items={[{ name: "Winkelwagen", path: "/winkelwagen" }]} />
      <h1 className="display-lg mb-12 mt-8">Winkelwagen</h1>
      <Suspense fallback={<div className="skeleton h-64 rounded-sm" />}>
        <CartView />
      </Suspense>
    </div>
  );
}
