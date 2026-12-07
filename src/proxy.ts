import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, accessToken } from "@/lib/access";

/**
 * Pre-launch gate: while SITE_PASSWORD is set, visitors without the access cookie see the
 * "binnenkort" (coming soon) screen at whatever URL they open. Admin, payment webhooks, cron and
 * static assets stay reachable.
 */
const OPEN = [/^\/binnenkort/, /^\/admin/, /^\/api\/webhooks\//, /^\/api\/cron\//, /^\/media\//, /^\/robots\.txt$/];

export async function proxy(req: NextRequest) {
  const pw = process.env.SITE_PASSWORD;
  if (!pw) return NextResponse.next();
  const { pathname } = req.nextUrl;
  if (OPEN.some((r) => r.test(pathname))) return NextResponse.next();
  if (req.cookies.get(ACCESS_COOKIE)?.value === (await accessToken(pw))) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Binnenkort beschikbaar" }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = "/binnenkort";
  url.search = "";
  const res = NextResponse.rewrite(url);
  res.headers.set("X-Robots-Tag", "noindex");
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|images/|mascot/|brand/|fonts/|icon|apple-icon|favicon).*)"],
};
