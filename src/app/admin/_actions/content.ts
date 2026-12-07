"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "@/lib/data-cache";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { getBaseSettings, getSettingsFor, saveSetting, saveSettingTranslation, type SettingsKey } from "@/lib/settings";
import { CONTENT_SECTIONS, SETTINGS_SECTIONS, normalizeSettingField, validateSettingField } from "@/lib/settings-fields";
import { saveImage } from "@/lib/uploads";
import { bool, fail, opt, str, translationsFrom, type AdminState } from "./util";

export async function saveSettingsSection(_prev: AdminState, fd: FormData): Promise<AdminState> {
  const key = str(fd, "_section") as SettingsKey;
  const spec = [...CONTENT_SECTIONS, ...SETTINGS_SECTIONS].find((s) => s.key === key);
  if (!spec) return fail("Onbekende sectie.");
  await requireAdmin({ adminOnly: SETTINGS_SECTIONS.includes(spec) });
  const lang = str(fd, "_lang");
  const translating = lang === "en" || lang === "tr";
  const current = (translating ? (await getSettingsFor(lang))[key] : (await getBaseSettings())[key]) as Record<string, unknown>;
  const value: Record<string, unknown> = translating ? {} : { ...current };
  const errors: Record<string, string> = {};
  for (const f of spec.fields) {
    // Translations only cover text; toggles, links, images and numbers stay shared with Dutch.
    if (translating && !["text", "textarea", "list", "pairs"].includes(f.type)) continue;
    const raw = str(fd, f.key, f.max ?? 5000);
    switch (f.type) {
      case "bool":
        value[f.key] = bool(fd, f.key);
        break;
      case "number": {
        const n = Number(raw.replace(",", "."));
        if (!raw || !Number.isFinite(n) || n < 0 || n > 100) errors[f.key] = "Ongeldig getal.";
        else value[f.key] = n;
        break;
      }
      case "list":
        value[f.key] = raw.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, f.max ?? 20);
        break;
      case "countries": {
        const c = raw.split(/[,\s]+/).map((x) => x.trim().toUpperCase()).filter(Boolean);
        if (!c.length || c.some((x) => !/^[A-Z]{2}$/.test(x))) errors[f.key] = "Gebruik ISO-landcodes, bijv. NL, BE.";
        else value[f.key] = [...new Set(c)];
        break;
      }
      case "pairs": {
        const rows = raw.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, f.max ?? 12);
        const keys = key === "business" ? ["label", "hours"] : ["title", "text"];
        value[f.key] = rows.map((r) => {
          const [a, ...b] = r.split("|");
          return { [keys[0]]: a.trim(), [keys[1]]: b.join("|").trim() };
        });
        break;
      }
      case "url":
        if (raw && !/^(https:\/\/|\/)/.test(raw)) errors[f.key] = "Begin met / (interne link) of https://";
        else value[f.key] = raw;
        break;
      case "image": {
        const file = fd.get(`${f.key}__file`);
        if (file instanceof File && file.size > 0) {
          try {
            value[f.key] = (await saveImage(file, "content")).url;
          } catch (e) {
            errors[f.key] = (e as Error).message;
          }
        } else if (raw && !/^\/(images|media|brand)\//.test(raw)) errors[f.key] = "Kies een afbeelding uit /images, /media of upload er een.";
        else value[f.key] = raw;
        break;
      }
      default: {
        const v = normalizeSettingField(key, f.key, raw);
        const formatError = validateSettingField(key, f.key, v);
        if (f.key === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errors[f.key] = "Ongeldig e-mailadres.";
        else if (formatError) errors[f.key] = formatError;
        else value[f.key] = v;
      }
    }
  }
  if (Object.keys(errors).length) return fail("Controleer de gemarkeerde velden.", errors);
  if (translating) {
    // Empty translations fall back to the Dutch text.
    for (const [k, v] of Object.entries(value)) if (v === "" || (Array.isArray(v) && !v.length)) delete value[k];
    await saveSettingTranslation(lang, key, value);
    revalidatePath("/", "layout");
    return { ok: true, message: `${spec.title} (${lang.toUpperCase()}) opgeslagen.` };
  }
  await saveSetting(key, value as never);
  revalidatePath("/", "layout");
  return { ok: true, message: `${spec.title} opgeslagen.` };
}

export async function saveContentPage(_prev: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const title = str(fd, "title", 200);
  if (!title) return fail("Vul een titel in.", { title: "Vul een titel in." });
  const [p] = await db
    .update(schema.contentPages)
    .set({ title, intro: opt(fd, "intro", 2000), body: str(fd, "body", 100000), isDraft: bool(fd, "isDraft"), seoTitle: opt(fd, "seoTitle", 200), seoDescription: opt(fd, "seoDescription", 320), translations: translationsFrom(fd, ["title", "intro", "body", "seoTitle", "seoDescription"]) })
    .where(eq(schema.contentPages.id, id))
    .returning({ slug: schema.contentPages.slug });
  if (!p) return fail("Pagina niet gevonden.");
  revalidatePath(`/${p.slug}`);
  return { ok: true, message: "Pagina opgeslagen." };
}
