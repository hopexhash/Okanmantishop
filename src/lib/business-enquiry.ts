import { z } from "zod";
import type { TFn } from "@/i18n/config";

import { BUSINESS_COUNTRIES, BUSINESS_TYPES } from "./business-enquiry-options";

export * from "./business-enquiry-options";

/** Business / wholesale enquiry (/zakelijk). Shared by the server action and unit tests. */
const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));

export const makeBusinessEnquirySchema = (t: TFn) =>
  z.object({
    companyName: z.string({ error: t("business.errCompany") }).trim().min(2, t("business.errCompany")).max(160, t("business.errTooLong")),
    contactName: z.string({ error: t("business.errContact") }).trim().min(2, t("business.errContact")).max(160, t("business.errTooLong")),
    email: z.string({ error: t("business.errEmail") }).trim().toLowerCase().max(320, t("business.errEmail")).email(t("business.errEmail")),
    phone: z
      .string()
      .trim()
      .max(40, t("business.errPhone"))
      .regex(/^[+()\d\s./-]*$/, t("business.errPhone"))
      .optional()
      .or(z.literal("")),
    businessType: z.enum(BUSINESS_TYPES, { error: t("business.errBusinessType") }),
    country: z.enum(BUSINESS_COUNTRIES, { error: t("business.errCountry") }),
    city: optionalText(120),
    message: z.string({ error: t("business.errMessage") }).trim().min(10, t("business.errMessage")).max(5000, t("business.errTooLong")),
    privacy: z.literal("on", { error: t("business.errPrivacy") }),
  });

export type BusinessEnquiry = z.infer<ReturnType<typeof makeBusinessEnquirySchema>>;
