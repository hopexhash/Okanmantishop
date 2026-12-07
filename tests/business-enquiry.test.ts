import { describe, expect, it } from "vitest";
import { makeBusinessEnquirySchema } from "@/lib/business-enquiry";
import { makeT } from "@/i18n/config";
import { messages } from "@/i18n/messages";

const t = makeT(messages.nl, messages.nl);
const schema = makeBusinessEnquirySchema(t);
const valid = {
  companyName: "Supermarkt De Hoek",
  contactName: "Jan Jansen",
  email: "Jan@Example.com ",
  phone: "+32 470 12 34 56",
  businessType: "retail",
  country: "BE",
  city: "Antwerpen",
  message: "Wij willen graag uw mantı in ons assortiment opnemen.",
  privacy: "on",
};
const errorsOf = (input: Record<string, unknown>) => {
  const r = schema.safeParse(input);
  if (r.success) return {};
  return Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message]));
};

describe("business enquiry schema", () => {
  it("accepts a valid enquiry and normalises the email", () => {
    const r = schema.safeParse(valid);
    expect(r.success).toBe(true);
    expect(r.data?.email).toBe("jan@example.com");
  });

  it("allows empty optional fields (phone, city)", () => {
    expect(schema.safeParse({ ...valid, phone: "", city: "" }).success).toBe(true);
  });

  it("returns translated errors for missing required fields", () => {
    const e = errorsOf({ phone: "" });
    expect(e.companyName).toBe(messages.nl["business.errCompany"]);
    expect(e.contactName).toBe(messages.nl["business.errContact"]);
    expect(e.email).toBe(messages.nl["business.errEmail"]);
    expect(e.businessType).toBe(messages.nl["business.errBusinessType"]);
    expect(e.country).toBe(messages.nl["business.errCountry"]);
    expect(e.message).toBe(messages.nl["business.errMessage"]);
    expect(e.privacy).toBe(messages.nl["business.errPrivacy"]);
  });

  it("rejects invalid values", () => {
    expect(errorsOf({ ...valid, email: "geen-email" }).email).toBe(messages.nl["business.errEmail"]);
    expect(errorsOf({ ...valid, businessType: "bank" }).businessType).toBe(messages.nl["business.errBusinessType"]);
    expect(errorsOf({ ...valid, country: "FR" }).country).toBe(messages.nl["business.errCountry"]);
    expect(errorsOf({ ...valid, phone: "bel me" }).phone).toBe(messages.nl["business.errPhone"]);
    expect(errorsOf({ ...valid, message: "kort" }).message).toBe(messages.nl["business.errMessage"]);
    expect(errorsOf({ ...valid, privacy: undefined }).privacy).toBe(messages.nl["business.errPrivacy"]);
  });

  it("has identical keys in nl, en and tr for the business namespace", () => {
    const keys = (l: "nl" | "en" | "tr") => Object.keys(messages[l]).filter((k) => k.startsWith("business.")).sort();
    expect(keys("en")).toEqual(keys("nl"));
    expect(keys("tr")).toEqual(keys("nl"));
  });
});
