import { describe, expect, it } from "vitest";
import { formatPrice, parsePriceToCents, centsToInput, vatFromGross } from "@/lib/money";
import { foldText, slugify } from "@/lib/text";
import { renderMarkdown } from "@/lib/markdown";
import { safeNext } from "@/lib/url";

describe("money", () => {
  it("parses Dutch and English decimals", () => {
    expect(parsePriceToCents("12,50")).toBe(1250);
    expect(parsePriceToCents("12.5")).toBe(1250);
    expect(parsePriceToCents("€ 7")).toBe(700);
    expect(parsePriceToCents("")).toBeNull();
  });
  it("round-trips input format", () => expect(centsToInput(1250)).toBe("12,50"));
  it("formats euros", () => expect(formatPrice(1250).replace(/\s/g, " ")).toMatch(/12,50/));
  it("computes VAT from gross", () => expect(vatFromGross(1090, 9)).toBe(90));
});

describe("text", () => {
  it("folds Turkish characters for search", () => expect(foldText("Mantısı Çiğ Börek")).toBe("mantisi cig borek"));
  it("slugifies Turkish names", () => expect(slugify("Kayseri Mantısı")).toBe("kayseri-mantisi"));
});

describe("markdown", () => {
  it("escapes HTML", () => {
    const html = renderMarkdown("<script>alert(1)</script> **vet**");
    expect(html).not.toContain("<script>");
    expect(html).toContain("<strong>vet</strong>");
  });
  it("blocks javascript links", () => expect(renderMarkdown("[x](javascript:alert(1))")).not.toContain("javascript:"));
});

describe("safeNext", () => {
  it("allows relative paths", () => expect(safeNext("/account/adressen")).toBe("/account/adressen"));
  it("blocks open redirects", () => {
    expect(safeNext("//evil.com")).toBe("/account");
    expect(safeNext("https://evil.com")).toBe("/account");
    expect(safeNext("/\\evil.com")).toBe("/account");
  });
});
