import { NextResponse, type NextRequest } from "next/server";
import { suggestProducts } from "@/lib/catalog";
import { rateLimit } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 80);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (!rateLimit(`search:${ip}`, 120, 60_000).ok) return NextResponse.json({ results: [] }, { status: 429 });
  if (q.length < 2) return NextResponse.json({ results: [] });
  const results = await suggestProducts(q, 6);
  return NextResponse.json({ results }, { headers: { "Cache-Control": "public, max-age=30, s-maxage=60" } });
}
