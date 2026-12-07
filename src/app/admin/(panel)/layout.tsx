import type { Metadata } from "next";
import { count, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin/shell";

export const metadata: Metadata = { title: { default: "Beheer", template: "%s · Beheer Okan Foods" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const [[paid], [reviews], [messages]] = await Promise.all([
    db.select({ n: count() }).from(schema.orders).where(eq(schema.orders.status, "paid")),
    db.select({ n: count() }).from(schema.reviews).where(eq(schema.reviews.status, "pending")),
    db.select({ n: count() }).from(schema.contactMessages).where(eq(schema.contactMessages.isRead, false)),
  ]);
  return (
    <AdminShell user={{ email: user.email, name: [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email, role: user.role }} badges={{ orders: paid.n, reviews: reviews.n, messages: messages.n }}>
      {children}
    </AdminShell>
  );
}
