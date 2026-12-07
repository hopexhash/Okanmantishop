"use client";

import { createContext, useContext, useMemo } from "react";
import { DEFAULT_LOCALE, INTL_LOCALE, makeT, type Dict, type Locale } from "./config";

const Ctx = createContext<{ locale: Locale; dict: Dict }>({ locale: DEFAULT_LOCALE, dict: {} });

export function I18nProvider({ locale, dict, children }: { locale: Locale; dict: Dict; children: React.ReactNode }) {
  const value = useMemo(() => ({ locale, dict }), [locale, dict]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Translator for client components: const t = useT(); t("ns.key", { var }). */
export function useT() {
  const { dict } = useContext(Ctx);
  return useMemo(() => makeT(dict, {}), [dict]);
}
export function useLocale(): Locale {
  return useContext(Ctx).locale;
}
export function useIntlLocale() {
  return INTL_LOCALE[useContext(Ctx).locale];
}
