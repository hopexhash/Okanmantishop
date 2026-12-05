import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { LoginForm } from "@/components/store/account-forms";
import { Logo } from "@/components/logo";

export const metadata: Metadata = { title: "Beheer – inloggen", robots: { index: false, follow: false } };

export default async function AdminLogin() {
  const user = await getCurrentUser();
  if (isStaff(user)) redirect("/admin");
  return (
    <main className="flex min-h-screen items-center justify-center bg-ivory px-5">
      <div className="w-full max-w-sm rounded-sm bg-white p-8 shadow-sm">
        <Logo className="mx-auto mb-8 h-12 w-auto" />
        <h1 className="mb-1 text-center font-display text-2xl">Beheeromgeving</h1>
        <p className="mb-8 text-center text-sm text-stone">Log in met een beheerdersaccount.</p>
        {user && <p className="mb-5 rounded-sm bg-red/5 p-3 text-sm text-red">Je bent ingelogd als {user.email}, maar dit account heeft geen beheerrechten.</p>}
        <LoginForm area="admin" next="/admin" />
      </div>
    </main>
  );
}
