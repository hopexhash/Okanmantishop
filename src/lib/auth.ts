import "server-only";
import { cookies, headers } from "next/headers";
import { lhref } from "@/i18n/server";
import { redirect } from "next/navigation";
import { cache } from "react";
import { and, eq, gt, lt } from "drizzle-orm";
import { db, schema } from "@/db";
import { randomToken, sha256 } from "./password";

export const SESSION_COOKIE = "om_session";
const SESSION_DAYS = 30;

export type SessionUser = {
  id: number;
  email: string;
  role: "customer" | "staff" | "admin";
  firstName: string | null;
  lastName: string | null;
};

export async function createSession(userId: number) {
  const token = randomToken(32);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  const ua = (await headers()).get("user-agent")?.slice(0, 300) ?? null;
  await db.insert(schema.sessions).values({ id: sha256(token), userId, expiresAt, userAgent: ua });
  await db.update(schema.users).set({ lastLoginAt: new Date() }).where(eq(schema.users.id, userId));
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && !process.env.APP_URL?.startsWith("http://"),
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  void db
    .delete(schema.sessions)
    .where(lt(schema.sessions.expiresAt, new Date()))
    .catch(() => {});
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(schema.sessions).where(eq(schema.sessions.id, sha256(token)));
  jar.delete(SESSION_COOKIE);
}

export async function destroyAllSessions(userId: number) {
  await db.delete(schema.sessions).where(eq(schema.sessions.userId, userId));
}

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  try {
    const [row] = await db
      .select({
        id: schema.users.id,
        email: schema.users.email,
        role: schema.users.role,
        firstName: schema.users.firstName,
        lastName: schema.users.lastName,
      })
      .from(schema.sessions)
      .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
      .where(and(eq(schema.sessions.id, sha256(token)), gt(schema.sessions.expiresAt, new Date())));
    return row ?? null;
  } catch {
    return null;
  }
});

export async function requireUser(next = "/account"): Promise<SessionUser> {
  const u = await getCurrentUser();
  if (!u) redirect(await lhref(`/account/inloggen?next=${encodeURIComponent(next)}`));
  return u;
}

export function isStaff(u: SessionUser | null): boolean {
  return !!u && (u.role === "admin" || u.role === "staff");
}

/** Call at the top of every admin page and admin server action. */
export async function requireAdmin(opts: { adminOnly?: boolean } = {}): Promise<SessionUser> {
  const u = await getCurrentUser();
  if (!u || !isStaff(u)) redirect(await lhref("/admin/login"));
  if (opts.adminOnly && u.role !== "admin") redirect(await lhref("/admin?error=forbidden"));
  return u;
}

/** For route handlers: returns null instead of redirecting. */
export async function getAdminOrNull(): Promise<SessionUser | null> {
  const u = await getCurrentUser();
  return isStaff(u) ? u : null;
}
