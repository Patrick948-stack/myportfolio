import { describe, expect, it } from "vitest";
import { dictionaries } from "@/dictionaries";
import { inLang, splitPath } from "@/lib/language";
import { menuFor } from "@/lib/menu";
import { inLanguage } from "@/lib/translate";
import { fillFrench } from "@/scripts/fill-french.mjs";
import { french } from "@/scripts/french-content.mjs";

describe("addresses", () => {
  it.each([
    ["/", "/fr"],
    ["/#about", "/fr#about"],
    ["/projects/software?project=quill#portfolio", "/fr/projects/software?project=quill#portfolio"],
    ["/blog", "/fr/blog"],
  ])("puts %s under /fr and back", (english, expected) => {
    expect(inLang("fr", english)).toBe(expected);
    expect(inLang("fr", expected)).toBe(expected);
    expect(inLang("en", english)).toBe(english);
    expect(splitPath(expected.split(/[?#]/)[0])).toEqual({ lang: "fr", path: english.split(/[?#]/)[0] });
  });

  it.each(["#contact", "https://example.com/blog", "//example.com", "mailto:a@example.com", "/my-cv.pdf", "/admin", "/images/a.webp"])(
    "leaves %s alone",
    (href) => expect(inLang("fr", href)).toBe(href)
  );

  it("doesn't mistake other pages for French", () => {
    expect(splitPath("/friends")).toEqual({ lang: "en", path: "/friends" });
  });

  it("keeps every menu link in French", () => {
    for (const path of ["/fr", "/fr/blog", "/fr/projects/software", "/fr/projects/software/quill", "/fr/nowhere"]) {
      for (const { href } of menuFor(path).items) expect(href).toMatch(/^(#|\/fr(\/|#|$))/);
    }
    expect(menuFor("/fr/projects/software/quill").current).toBe(3);
    expect(menuFor("/fr").current).toBe(0);
  });
});

describe("inLanguage", () => {
  const content = {
    image: "/a.webp",
    title: "Title",
    text: "Text",
    list: ["a"],
    items: [{ id: "x", name: "Name", fr: { name: "Nom" } }, { id: "y", name: "Other" }],
    fr: { title: "Titre", text: "  ", list: [] },
  };

  it("uses the French, and English for anything missing or blank", () => {
    expect(inLanguage(content, "fr")).toEqual({
      image: "/a.webp",
      title: "Titre",
      text: "Text",
      list: ["a"],
      items: [{ id: "x", name: "Nom" }, { id: "y", name: "Other" }],
    });
  });

  it("never sends the French to an English page", () => {
    expect(JSON.stringify(inLanguage(content, "en"))).not.toMatch(/"fr"|Titre|Nom/);
  });
});

describe("the French", () => {
  /** Every string in a dictionary, by its path. */
  function words(value: unknown, at = ""): [string, string][] {
    if (typeof value === "string") return [[at, value]];
    if (typeof value === "function") return [[at, value("3", "4")]];
    return Object.entries(value as object).flatMap(([key, inner]) => words(inner, `${at}.${key}`));
  }
  const pairs = [...words(dictionaries.fr), ...Object.entries(french)] as [string, string][];

  it("has something for every English entry", () => {
    const fr = new Map(words(dictionaries.fr));
    for (const [at, text] of words(dictionaries.en)) if (text) expect(fr.get(at), at).toBeTruthy();
  });

  it("keeps punctuation on the same line as its word, and has no em dashes in sentences", () => {
    for (const [at, text] of pairs) {
      expect(text, at).not.toMatch(/ [:;?!%»]|« /);
      if (!/title/i.test(at)) expect(text, at).not.toContain("—");
    }
  });

  it("keeps every number from the English", () => {
    // 25.4 is written 25,4 in French.
    const numbers = (text: string) => (text.match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) => n.replace(",", ".")).sort();
    for (const [english, text] of Object.entries(french) as [string, string][]) {
      const inFrench = numbers(text);
      for (const n of numbers(english)) expect(inFrench, english).toContain(n);
    }
  });

  it("fills only what is empty, and leaves the English alone", () => {
    const source = { Hello: "Bonjour", Bye: "Au revoir" };
    const data = { items: [{ id: "a", description: "Hello", fr: { description: "Salut" } }, { id: "b", description: "Hello", role: "Bye", status: "Changed" }] };
    const { data: filled, changes, untranslated } = fillFrench("portfolio", data, source);
    expect(filled.items[0]).toEqual(data.items[0]);
    expect(filled.items[1]).toEqual({ ...data.items[1], fr: { description: "Bonjour", role: "Au revoir" } });
    expect(changes).toHaveLength(2);
    expect(untranslated.map(({ text }: { text: string }) => text)).toEqual(["Changed"]);
    expect(fillFrench("portfolio", filled, source).changes).toEqual([]);
  });
});
