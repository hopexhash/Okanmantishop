import { desc, ne } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { promoteByEmail, setUserRole } from "@/app/admin/_actions/sales";
import { ActionButton, AdminForm, Submit } from "@/components/admin/form";
import { Card, PageHeader, Pill, Select, TextField } from "@/components/admin/ui";

export const metadata = { title: "Beheerders" };

export default async function UsersPage() {
  const me = await requireAdmin({ adminOnly: true });
  const staff = await db.select().from(schema.users).where(ne(schema.users.role, "customer")).orderBy(desc(schema.users.createdAt));
  return (
    <>
      <PageHeader title="Beheerders" description="Medewerkers kunnen bestellingen, producten en content beheren; alleen beheerders hebben toegang tot verzending, instellingen, terugbetalingen en verwijderen." />
      <Card>
        <table className="admin-table -mx-6 w-[calc(100%+3rem)]">
          <thead><tr><th>E-mail</th><th>Rol</th><th>Laatst ingelogd</th><th /></tr></thead>
          <tbody>
            {staff.map((u) => (
              <tr key={u.id}>
                <td>{u.email}{u.id === me.id && <span className="ml-2 text-xs text-stone">(jij)</span>}</td>
                <td><Pill tone={u.role === "admin" ? "good" : "neutral"}>{u.role === "admin" ? "Beheerder" : "Medewerker"}</Pill></td>
                <td>{u.lastLoginAt?.toLocaleString("nl-NL", { dateStyle: "short", timeStyle: "short" }) ?? "—"}</td>
                <td className="space-x-4 text-right">
                  {u.id !== me.id && (
                    <>
                      <ActionButton action={setUserRole} fields={{ id: u.id, role: u.role === "admin" ? "staff" : "admin" }}>{u.role === "admin" ? "Maak medewerker" : "Maak beheerder"}</ActionButton>
                      <ActionButton action={setUserRole} fields={{ id: u.id, role: "customer" }} className="text-sm font-semibold text-red link-underline" confirm="Beheerrechten intrekken?">Rechten intrekken</ActionButton>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Card title="Toegang geven" description="De persoon moet eerst zelf een account aanmaken via de webshop (eigen wachtwoord)." className="mt-6">
        <AdminForm action={promoteByEmail} resetOnSuccess className="flex flex-wrap items-end gap-4">
          <TextField label="E-mailadres" name="email" type="email" className="w-72" />
          <Select label="Rol" name="role" options={[{ value: "staff", label: "Medewerker" }, { value: "admin", label: "Beheerder" }]} />
          <Submit>Toegang geven</Submit>
        </AdminForm>
      </Card>
    </>
  );
}
