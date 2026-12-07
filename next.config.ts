import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // HTTPS only (Railway terminates TLS; the custom domain is served over https).
  ...(process.env.NODE_ENV === "production" ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }] : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75, 85],
    // Optimized images (AVIF/WebP) may be cached by browsers for a week; uploads get unique names.
    minimumCacheTTL: 60 * 60 * 24 * 7,
    localPatterns: [{ pathname: "/images/**" }, { pathname: "/media/**" }, { pathname: "/brand/**" }, { pathname: "/mascot/**" }],
  },
  serverExternalPackages: ["sharp", "nodemailer"],
  experimental: {
    serverActions: { bodySizeLimit: "12mb" },
  },
  async redirects() {
    return [
      // The shop moved from /winkel to /producten ("Turkse producten").
      { source: "/winkel", destination: "/producten", permanent: true },
      { source: "/winkel/:path*", destination: "/producten/:path*", permanent: true },
    ];
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Static brand/mascot/photo files (not fingerprinted): a week in the browser, then refreshed in the background.
      ...["/mascot/:path*", "/brand/:path*", "/images/:path*"].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
      })),
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // Never index preview/hosting domains (e.g. the Railway URL); the real domain is indexed normally.
      { source: "/:path*", has: [{ type: "host", value: "(.+\\.)?(up\\.railway\\.app|railway\\.app|vercel\\.app)" }], headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      ...(process.env.SITE_NOINDEX === "1" || process.env.SITE_NOINDEX === "true"
        ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }]
        : []),
    ];
  },
};

export default nextConfig;
