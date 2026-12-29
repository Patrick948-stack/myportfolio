import { describe, expect, it } from "vitest";
import { fillSlots } from "@/lib/orbit-layout";

describe("fillSlots", () => {
  it.each([5, 6, 7, 8, 11, 20])("never puts a project next to itself with %i projects", (count) => {
    const slots = fillSlots(count, 16);
    expect(slots).toHaveLength(16);
    slots.forEach((project, slot) => {
      expect(project).not.toBe(slots[(slot + 1) % 16]);
      expect(project).not.toBe(slots[(slot + 2) % 16]);
    });
  });

  it("shows every project when they fit, and the first ones when they don't", () => {
    expect(new Set(fillSlots(7, 16)).size).toBe(7);
    expect(fillSlots(20, 16)).toEqual([...Array(16).keys()]);
  });

  it("copes with very few projects", () => {
    expect(fillSlots(0, 16)).toEqual([]);
    expect(fillSlots(1, 16)).toEqual(Array(16).fill(0));
  });
});
