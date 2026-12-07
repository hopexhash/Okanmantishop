import type { SiteSettings } from "./settings";

type DeepPartial<T> = { [K in keyof T]?: T[K] extends (infer U)[] ? DeepPartial<U>[] : T[K] extends object ? DeepPartial<T[K]> : T[K] };
export type SettingsOverlay = DeepPartial<SiteSettings>;

/**
 * Default English and Turkish versions of the text settings (Dutch is the base in DEFAULT_SETTINGS).
 * Admin edits per language are stored in the "i18n" settings row and override these.
 */
export const DEFAULT_I18N: Record<"en" | "tr", SettingsOverlay> = {
  en: {},
  tr: {},
};
