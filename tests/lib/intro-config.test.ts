import { describe, expect, it } from "vitest";
import { nextProgress, phase, photoLevels } from "@/lib/intro-config";

/** Plays the count at 60 frames a second; returns when it reached 1. */
function play(loadedAt: (time: number) => number) {
  let shown = 0;
  const seen: number[] = [];
  for (let time = 0; time < 10; time += 1 / 60) {
    shown = nextProgress(shown, loadedAt(time), time, 1 / 60);
    seen.push(shown);
    if (shown >= 1) return { time, seen };
  }
  return { time: Infinity, seen };
}

describe("nextProgress", () => {
  it("takes at least 1.2 seconds when everything is already loaded", () => {
    expect(play(() => 1).time).toBeGreaterThan(1.15);
  });
  it("waits for what is loading and never goes backwards", () => {
    const { time, seen } = play((t) => (t < 2 ? 0.3 : 1));
    expect(Math.max(...seen.slice(0, 118))).toBeLessThanOrEqual(0.3);
    expect(time).toBeGreaterThan(2);
    expect(seen.every((n, i) => i === 0 || n >= seen[i - 1])).toBe(true);
  });
  it("finishes by 4 seconds even if nothing loads", () => {
    expect(play(() => 0).time).toBeLessThan(4.05);
  });
});

it("phase runs from 0 to 1 and stays there", () => {
  expect([phase(0, [1, 2]), phase(1.5, [1, 2]), phase(9, [1, 2])]).toEqual([0, 0.5, 1]);
});

it("photoLevels adapts to a dark photo and a bright one", () => {
  const dark = photoLevels(Array.from({ length: 100 }, (_, i) => (i < 70 ? 0.02 : 0.4)));
  const bright = photoLevels(Array.from({ length: 100 }, (_, i) => (i < 70 ? 0.4 : 0.95)));
  expect(dark.white).toBeCloseTo(0.4);
  expect(bright.black).toBeGreaterThan(dark.white);
  const flat = photoLevels([0.5, 0.5]);
  expect(flat.white).toBeGreaterThan(flat.black);
});
