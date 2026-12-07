import { requireAdmin } from "@/lib/auth";
import { getBaseSettings } from "@/lib/settings";
import { SETTINGS_SECTIONS } from "@/lib/settings-fields";
import { isEmailConfigured } from "@/lib/email";
import { isMollieConfigured, mollieMode } from "@/lib/mollie";
import { appUrl } from "@/lib/url";
import { Card, PageHeader, Pill } from "@/components/admin/ui";
import { SettingsSectionForm } from "@/components/admin/settings-form";

export const metadata = { title: "Instellingen" };

export default async function SettingsPage() {
  await requireAdmin({ adminOnly: true });
  const s = await getBaseSettings();
  const mollie = isMollieConfigured();
  const webhook = process.env.MOLLIE_WEBHOOK_URL || `${appUrl()}/api/webhooks/mollie`;
  return (
    <>
      <PageHeader title="Instellingen" description="Geheime sleutels (Mollie, SMTP) worden om veiligheidsredenen alleen als omgevingsvariabelen op de server ingesteld, nooit in de database of browser." />
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card title="Betalingen (Mollie)">
          <span id="betalingen" className="sr-only" />
          <p className="text-sm">Status: {mollie ? <Pill tone="good">Gekoppeld · {mollieMode() === "live" ? "live" : "testmodus"}</Pill> : <Pill tone="bad">Niet gekoppeld</Pill>}</p>
          <ul className="mt-4 space-y-1 text-sm text-stone">
            <li>Variabele: <code>MOLLIE_API_KEY</code> (live_… of test_…)</li>
            <li>Webhook-URL: <code className="break-all">{webhook}</code></li>
            <li>Betaalmethoden (iDEAL, kaart, Bancontact …) activeer je in je Mollie-dashboard.</li>
          </ul>
          {mollie && mollieMode() === "test" && <p className="mt-3 text-sm text-red">Testmodus: er worden geen echte betalingen verwerkt.</p>}
          {!appUrl().startsWith("https://") && !process.env.MOLLIE_WEBHOOK_URL && <p className="mt-3 text-sm text-red">APP_URL is geen publieke https-URL: Mollie kan de webhook niet bereiken. Betaalstatussen worden dan alleen bijgewerkt als de klant terugkeert naar de webshop.</p>}
        </Card>
        <Card title="E-mail (SMTP)">
          <span id="email" className="sr-only" />
          <p className="text-sm">Status: {isEmailConfigured() ? <Pill tone="good">Ingesteld</Pill> : <Pill tone="bad">Niet ingesteld</Pill>}</p>
          <ul className="mt-4 space-y-1 text-sm text-stone">
            <li>Variabelen: <code>SMTP_HOST</code>, <code>SMTP_PORT</code>, <code>SMTP_USER</code>, <code>SMTP_PASSWORD</code>, <code>SMTP_FROM</code></li>
            <li>Afzender: <code>{process.env.SMTP_FROM || "—"}</code></li>
            <li>Meldingen naar: <code>{process.env.ADMIN_NOTIFICATION_EMAIL || s.commerce.orderNotificationEmail || "—"}</code></li>
          </ul>
        </Card>
      </div>
      <div className="space-y-6">
        {SETTINGS_SECTIONS.map((spec) => <SettingsSectionForm key={spec.key} spec={spec} value={s[spec.key] as unknown as Record<string, unknown>} />)}
      </div>
    </>
  );
}
