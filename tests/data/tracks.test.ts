import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { featuredWriting } from "@/data/featured-writing";
import { forTrack, projectTracks } from "@/data/project-tracks";
import { seed } from "@/scripts/seed-site-content.mjs";

describe("forTrack", () => {
  const items = [
    { id: "m", track: "mechanical" as const },
    { id: "s", track: "software" as const },
    { id: "b", track: "both" as const },
    { id: "none" },
  ];

  it("keeps a track's own items plus shared ones, in order", () => {
    expect(forTrack(items, "mechanical").map((i) => i.id)).toEqual(["m", "b", "none"]);
    expect(forTrack(items, "software").map((i) => i.id)).toEqual(["s", "b", "none"]);
  });

  it("uses the fallback for items with no track", () => {
    expect(forTrack(items, "mechanical", "software").map((i) => i.id)).toEqual(["m", "b"]);
  });
});

describe("site content", () => {
  it("gives every project a unique id and an image that exists", () => {
    const ids = seed.portfolio.items.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of seed.portfolio.items) {
      if ("image" in item && item.image) expect(existsSync(`public${item.image}`), item.image).toBe(true);
    }
  });

  it("has a résumé file for each track", () => {
    for (const { resume } of Object.values(projectTracks)) expect(existsSync(`public${resume}`)).toBe(true);
  });

  it("links every featured article to its own whitman.edu page", () => {
    const hrefs = featuredWriting.map((article) => article.href);
    expect(hrefs).toHaveLength(14);
    expect(new Set(hrefs).size).toBe(14);
    for (const href of hrefs) expect(new URL(href).hostname).toBe("www.whitman.edu");
  });
});
