import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { absoluteUrl, appUrl } from "@/lib/url";
import { shouldNoindex } from "@/lib/indexing";
import { robotsRules } from "@/lib/crawl";

/**
 * Preview / pre-launch hosts: every crawler is kept out. Production: everything is crawlable
 * (including /_next/ assets and images) except admin, API and the private pages in all languages.
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const h = await headers();
  return robotsRules({
    preview: shouldNoindex(h.get("x-forwarded-host") ?? h.get("host")),
    sitemapUrl: absoluteUrl("/sitemap.xml"),
    host: appUrl(),
  });
}
export const dynamic = "force-dynamic";
