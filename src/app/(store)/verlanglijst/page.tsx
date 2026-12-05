import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { WishlistView } from "@/components/store/wishlist-view";

export const metadata: Metadata = { title: "Verlanglijst", robots: { index: false } };

export default function WishlistPage() {
  return (
    <div className="container-x pb-10 pt-8">
      <Breadcrumbs items={[{ name: "Verlanglijst", path: "/verlanglijst" }]} />
      <header className="mb-12 mt-8">
        <p className="eyebrow eyebrow-rule">Bewaard voor later</p>
        <h1 className="display-lg mt-4">Mijn verlanglijst</h1>
      </header>
      <WishlistView />
    </div>
  );
}
