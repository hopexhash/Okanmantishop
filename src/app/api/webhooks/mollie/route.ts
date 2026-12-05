import { NextResponse, type NextRequest } from "next/server";
import { syncPaymentFromProvider } from "@/lib/orders";
import { isMollieConfigured } from "@/lib/mollie";

/**
 * Mollie webhook. Mollie POSTs `id=tr_xxx` (form-encoded). The body carries NO status:
 * we fetch the payment from Mollie using our secret API key, so a forged request can at most
 * trigger a harmless re-sync of a real payment. Unknown ids are ignored. Always respond 200
 * for known/unknown ids so Mollie doesn't leak info by retry behaviour; 5xx on our own failures
 * so Mollie retries.
 */
export async function POST(req: NextRequest) {
  if (!isMollieConfigured()) return new NextResponse("Not configured", { status: 503 });
  let id: string | null = null;
  try {
    const ct = req.headers.get("content-type") ?? "";
    if (ct.includes("application/json")) id = ((await req.json()) as { id?: string }).id ?? null;
    else id = new URLSearchParams(await req.text()).get("id");
  } catch {
    return new NextResponse("Bad request", { status: 400 });
  }
  if (!id || !/^tr_[A-Za-z0-9]{4,40}$/.test(id)) return new NextResponse("Bad request", { status: 400 });
  try {
    await syncPaymentFromProvider(id);
    return new NextResponse("OK", { status: 200 });
  } catch (e) {
    const status = (e as { status?: number }).status;
    if (status === 404) return new NextResponse("OK", { status: 200 }); // not a payment of ours
    console.error("[mollie webhook]", (e as Error).message);
    return new NextResponse("Error", { status: 500 });
  }
}
