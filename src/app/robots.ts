import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { absoluteUrl, appUrl } from "@/lib/url";
import { shouldNoindex } from "@/lib/indexing";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const h = await headers();
  if (shouldNoindex(h.get("x-forwarded-host") ?? h.get("host"))) {
    // Preview / pre-launch: keep every crawler out.
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/afrekenen", "/winkelwagen", "/bestelling", "/api", "/verlanglijst", "/nieuwsbrief/afmelden", "/zoeken"] }],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: appUrl(),
  };
}
export const dynamic = "force-dynamic";
