"use server";

import { cookies } from "next/headers";
import { ACCESS_COOKIE, accessToken } from "@/lib/access";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { safeNext } from "@/lib/url";
import { redirect } from "next/navigation";

export type UnlockState = { error?: string } | null;

export async function unlock(_prev: UnlockState, fd: FormData): Promise<UnlockState> {
  const pw = process.env.SITE_PASSWORD;
  const next = safeNext(String(fd.get("next") ?? "/"), "/");
  if (!pw) redirect(next);
  if (!rateLimit(`unlock:${await clientIp()}`, 10, 10 * 60_000).ok) return { error: "Te veel pogingen. Probeer het over een paar minuten opnieuw." };
  if (String(fd.get("password") ?? "").trim() !== pw) return { error: "Onjuiste toegangscode." };
  (await cookies()).set(ACCESS_COOKIE, await accessToken(pw), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && !process.env.APP_URL?.startsWith("http://"),
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect(next === "/binnenkort" ? "/" : next);
}
