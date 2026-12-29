import { existsSync } from "fs";
import { describe, expect, it } from "vitest";
import { dossiers, drafts } from "@/scripts/project-dossiers.mjs";
import { fillProjects } from "@/scripts/fill-project-dossiers.mjs";
import { seed } from "@/scripts/seed-site-content.mjs";

type Fields = Record<string, unknown>;

describe("project dossiers", () => {
  it("has a draft for every seeded project", () => {
    const items = seed.portfolio.items as Fields[];
    expect(Object.keys(drafts).sort()).toEqual(items.map((item) => item.id).sort());
  });

  it("has every picture it names, a still for every clip, and words for both", () => {
    const pictures = Object.values(dossiers as Record<string, { gallery?: { src: string; alt: string; caption: string }[] }>).flatMap((d) => d.gallery ?? []);
    expect(pictures.length).toBeGreaterThan(20);
    for (const { src, alt, caption } of pictures) {
      expect(existsSync(`public${src}`), src).toBe(true);
      expect(existsSync(`public${src.replace(/\.mp4$/, ".webp")}`), src).toBe(true);
      expect(alt && caption, src).toBeTruthy();
    }
  });

  it("never passes on a field that still needs confirming", () => {
    for (const [id, draft] of Object.entries(drafts as Record<string, Fields>)) {
      for (const name of (draft.unconfirmed as string[]) ?? []) {
        expect(draft).toHaveProperty(name); // catches a misspelled name
        expect(dossiers[id]).not.toHaveProperty(name);
      }
      expect(dossiers[id]).not.toHaveProperty("unconfirmed");
    }
  });

  it("fills blank fields only, and keeps every project, its order, and its text", () => {
    const items = [
      { id: "b", role: "Mine", years: "", stack: [], extra: 1 },
      { id: "unknown", title: "Added in the admin" },
      { id: "a" },
    ];
    const before = structuredClone(items);
    const source = { a: { role: "New" }, b: { role: "Theirs", years: "2026", stack: ["C++"] }, gone: { role: "x" } };
    const result = fillProjects(items, source);
    expect(result.items).toEqual([
      { id: "b", role: "Mine", years: "2026", stack: ["C++"], extra: 1 },
      { id: "unknown", title: "Added in the admin" },
      { id: "a", role: "New" },
    ]);
    expect(result.changes).toHaveLength(3);
    expect(items).toEqual(before);
    expect(fillProjects(result.items, source).changes).toEqual([]);
  });
});
