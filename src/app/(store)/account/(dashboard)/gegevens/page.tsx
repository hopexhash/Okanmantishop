import type { Metadata } from "next";
import { noindexRobots } from "@/lib/seo-meta";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { DeleteAccountForm, PasswordForm, ProfileForm } from "@/components/store/account-forms";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("account.myDetails"), robots: await noindexRobots() };
}

export default async function ProfilePage() {
  const user = await requireUser("/account/gegevens");
  const t = await getT();
  const [[u], [cart], settings] = await Promise.all([
    db.select().from(schema.users).where(eq(schema.users.id, user.id)),
    db.select({ reminderConsent: schema.carts.reminderConsent }).from(schema.carts).where(eq(schema.carts.userId, user.id)),
    getSettings(),
  ]);
  return (
    <div className="max-w-2xl space-y-14">
      <section>
        <h2 className="mb-6 font-display text-2xl">{t("account.personalDetails")}</h2>
        <ProfileForm
          user={{ firstName: u.firstName ?? "", lastName: u.lastName ?? "", email: u.email, phone: u.phone ?? "", marketing: u.marketingConsent, reminders: !!cart?.reminderConsent }}
          remindersEnabled={settings.commerce.abandonedCartReminders}
          consentText={settings.newsletter.consentText}
        />
      </section>
      <section>
        <h2 className="mb-6 font-display text-2xl">{t("account.changePassword")}</h2>
        <PasswordForm />
      </section>
      <section className="border-t border-line pt-10">
        <h2 className="mb-3 font-display text-2xl">{t("account.privacy")}</h2>
        <p className="mb-5 text-sm text-stone">
          {t("account.privacyText", { email: settings.business.email })}
        </p>
        <DeleteAccountForm />
      </section>
    </div>
  );
}
