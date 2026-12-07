import type { Metadata } from "next";
import { noindexRobots } from "@/lib/seo-meta";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { WishlistView } from "@/components/store/wishlist-view";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("pages.wishlistTitle"), robots: await noindexRobots() };
}

export default async function WishlistPage() {
  const t = await getT();
  return (
    <div className="container-x pb-10 pt-8">
      <Breadcrumbs items={[{ name: t("pages.wishlistTitle"), path: "/verlanglijst" }]} />
      <header className="mb-12 mt-8">
        <p className="eyebrow eyebrow-rule">{t("pages.wishlistEyebrow")}</p>
        <h1 className="display-lg mt-4">{t("pages.wishlistHeading")}</h1>
      </header>
      <WishlistView />
    </div>
  );
}
