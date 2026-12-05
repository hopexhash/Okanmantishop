import type { MetadataRoute } from "next";
import { absoluteUrl, appUrl } from "@/lib/url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/afrekenen", "/winkelwagen", "/bestelling", "/api", "/verlanglijst", "/nieuwsbrief/afmelden", "/zoeken"] }],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: appUrl(),
  };
}
export const dynamic = "force-dynamic";
