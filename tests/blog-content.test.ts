import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";
import { ARTICLES, articlePaths, getArticle } from "@/content/blog";
import { localizePath } from "@/i18n/routing";
import { LOCALES } from "@/i18n/config";
import blogDict from "@/i18n/dict/blog";

const PRODUCTS = ["kayseri-mantisi", "patatesli-hingel"];
const STATIC = ["/producten", "/categorie/manti", "/blog"];

/** Every public path an article may link to, per language. */
function validTargets(locale: (typeof LOCALES)[number]) {
  const set = new Set<string>();
  for (const p of [...STATIC, ...PRODUCTS.map((s) => `/product/${s}`)]) set.add(localizePath(p, locale));
  for (const a of ARTICLES) {
    const p = articlePaths(a)[locale];
    if (p) set.add(p);
  }
  return set;
}

describe("blog content", () => {
  it("has unique ids and unique slugs per language", () => {
    expect(new Set(ARTICLES.map((a) => a.id)).size).toBe(ARTICLES.length);
    for (const l of LOCALES) {
      const slugs = ARTICLES.flatMap((a) => (a.locales[l] ? [a.locales[l]!.slug] : []));
      expect(new Set(slugs).size).toBe(slugs.length);
      for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it("finds each article by its own slug in its own language only", () => {
    for (const a of ARTICLES)
      for (const l of LOCALES) {
        const c = a.locales[l];
        if (c) expect(getArticle(c.slug, l)?.article.id).toBe(a.id);
      }
  });

  for (const a of ARTICLES) {
    for (const l of LOCALES) {
      const c = a.locales[l];
      if (!c) continue;
      it(`${a.id} [${l}] meets the SEO and structure rules`, () => {
        expect(c.seoTitle.length).toBeLessThanOrEqual(60);
        expect(c.description.length).toBeGreaterThanOrEqual(120);
        expect(c.description.length).toBeLessThanOrEqual(160);
        expect(c.body.trimStart().startsWith("## ")).toBe(true);
        expect(c.body).not.toMatch(/^# /m);
        const h2 = c.body.match(/^## /gm)?.length ?? 0;
        expect(h2).toBeGreaterThanOrEqual(4);
        expect(h2).toBeLessThanOrEqual(7);
        expect(c.faqs.length).toBeGreaterThanOrEqual(3);
        expect(c.faqs.length).toBeLessThanOrEqual(5);
        expect(c.imageAlt.length).toBeGreaterThan(10);
      });
      it(`${a.id} [${l}] only links to existing pages in its own language`, () => {
        const targets = validTargets(l);
        const links = [...[c.body, ...c.faqs.map((f) => f.a)].join("\n").matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);
        expect(links.length).toBeGreaterThanOrEqual(2);
        for (const href of links) expect(targets, `${href} in ${a.id}/${l}`).toContain(href);
      });
    }
    it(`${a.id} uses an existing image and existing products`, () => {
      expect(existsSync(path.join(import.meta.dirname, "..", "public", a.image))).toBe(true);
      for (const s of a.relatedProducts) expect(PRODUCTS).toContain(s);
      expect(Number.isNaN(Date.parse(a.datePublished))).toBe(false);
    });
  }

  it("has the same UI string keys in every language", () => {
    const keys = Object.keys(blogDict.nl).sort();
    expect(Object.keys(blogDict.en).sort()).toEqual(keys);
    expect(Object.keys(blogDict.tr).sort()).toEqual(keys);
  });
});
