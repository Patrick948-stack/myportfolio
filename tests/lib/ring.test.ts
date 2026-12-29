import { describe, expect, it } from "vitest";
import { frontCard, makeRing, offsetFrom, poseAt } from "@/lib/ring";

describe("card ring", () => {
  it("goes around only with seven cards or more", () => {
    expect(makeRing(6).loop).toBe(false);
    expect(makeRing(7).loop).toBe(true);
    expect(frontCard(makeRing(6), 9)).toBe(5);
    expect(frontCard(makeRing(7), 9)).toBe(2);
    expect(frontCard(makeRing(7), -1)).toBe(6);
  });

  it("takes the short way around", () => {
    const ring = makeRing(20);
    expect(offsetFrom(ring, 19, 0)).toBe(-1);
    expect(offsetFrom(ring, 0, 19)).toBe(1);
    expect(offsetFrom(ring, 0, 39)).toBe(1);
  });

  it("closes the circle with many cards, and never spreads a few too far apart", () => {
    expect(makeRing(20).step * 20).toBe(360);
    expect(makeRing(3).step).toBe(24);
    expect(makeRing(1).step).toBeGreaterThan(0);
  });

  it("shows the front card fully and dims the rest on both sides alike", () => {
    const ring = makeRing(20);
    expect(poseAt(ring, 0, 0)).toEqual({ angle: 0, fade: 1 });
    expect(poseAt(ring, 1, 0).fade).toBeLessThan(1);
    expect(poseAt(ring, 1, 0).fade).toBeCloseTo(poseAt(ring, 19, 0).fade);
    expect(poseAt(ring, 10, 0).fade).toBe(0.1);
  });
});
