/** Options of the business enquiry form (no zod here, so the client bundle stays small). */
export const BUSINESS_TYPES = ["retail", "horeca", "wholesale", "other"] as const;
export const BUSINESS_COUNTRIES = ["NL", "BE", "DE", "other"] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number];
export type BusinessCountry = (typeof BUSINESS_COUNTRIES)[number];

/** Dutch labels for the admin list and the notification email. */
export const BUSINESS_TYPE_LABELS: Record<BusinessType, string> = {
  retail: "Supermarkt / winkel",
  horeca: "Restaurant / catering",
  wholesale: "Groothandel / distributie",
  other: "Anders",
};
export const BUSINESS_COUNTRY_LABELS: Record<BusinessCountry, string> = { NL: "Nederland", BE: "België", DE: "Duitsland", other: "Ander land" };

