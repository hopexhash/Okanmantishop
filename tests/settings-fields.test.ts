import { describe, expect, it } from "vitest";
import { normalizeSettingField, validateSettingField } from "@/lib/settings-fields";

describe("analytics settings validation", () => {
  it("accepts empty values and the documented formats", () => {
    for (const k of ["gaMeasurementId", "gtmContainerId", "googleAdsId", "googleAdsConversionLabel", "searchConsoleVerification", "bingVerification"])
      expect(validateSettingField("analytics", k, "")).toBeNull();
    expect(validateSettingField("analytics", "gaMeasurementId", "G-ABC123XYZ9")).toBeNull();
    expect(validateSettingField("analytics", "gtmContainerId", "GTM-ABCD12")).toBeNull();
    expect(validateSettingField("analytics", "googleAdsId", "AW-123456789")).toBeNull();
    expect(validateSettingField("analytics", "googleAdsConversionLabel", "AbC-dEf_123")).toBeNull();
    expect(validateSettingField("analytics", "bingVerification", "0123456789ABCDEF0123456789ABCDEF")).toBeNull();
  });
  it("rejects wrong formats", () => {
    expect(validateSettingField("analytics", "gaMeasurementId", "UA-1234-1")).toMatch(/G-/);
    expect(validateSettingField("analytics", "gtmContainerId", "G-ABC123")).toMatch(/GTM-/);
    expect(validateSettingField("analytics", "googleAdsId", "AW-abc")).toMatch(/AW-/);
    expect(validateSettingField("analytics", "googleAdsConversionLabel", "AW-1/abc")).not.toBeNull();
  });
  it("normalises pasted meta tags and lower-case IDs", () => {
    expect(normalizeSettingField("analytics", "searchConsoleVerification", '<meta name="google-site-verification" content="abcDEF123_-xyz" />')).toBe("abcDEF123_-xyz");
    expect(normalizeSettingField("analytics", "gaMeasurementId", " g-abc123 ")).toBe("G-ABC123");
    expect(normalizeSettingField("business", "name", " x ")).toBe(" x ");
  });
});
