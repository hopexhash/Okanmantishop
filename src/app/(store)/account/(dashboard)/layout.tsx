import { requireUser } from "@/lib/auth";
import { logout } from "@/app/actions/account";
import { AccountNav } from "./account-nav";
import { getT } from "@/i18n/server";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/account");
  const t = await getT();
  return (
    <div className="container-x container-tight pb-10 pt-10">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-8">
        <div>
          <p className="eyebrow">{t("account.myAccount")}</p>
          <h1 className="display-md mt-2">{user.firstName ? t("account.helloName", { name: user.firstName }) : t("account.hello")}</h1>
        </div>
        <form action={logout}>
          <button type="submit" className="btn btn-outline btn-sm">{t("account.logout")}</button>
        </form>
      </div>
      <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
        <AccountNav />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
