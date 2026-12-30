import { describe, expect, it } from "vitest";
import { makeDigits, poseDigit, SEAM } from "@/lib/seam";

const digits = makeDigits(80, 3);
const steps = Array.from({ length: 41 }, (_, i) => i / 40);

describe("seam", () => {
  it("draws the same digits every time for the same seed", () => {
    expect(makeDigits(80, 3)).toEqual(digits);
    expect(digits).toHaveLength(80 * SEAM.perColumn);
  });

  it("lines up in the middle of the screen, with the spare digits gone", () => {
    for (const digit of digits) {
      const { y, alpha } = poseDigit(digit, 0.53);
      expect(y).toBeCloseTo(0, 5);
      if (!digit.onLine) expect(alpha).toBeCloseTo(0, 5);
    }
  });

  it("is scattered at the bottom and at the top", () => {
    const spread = (at: number) => Math.max(...digits.map((digit) => Math.abs(poseDigit(digit, at).y)));
    expect(spread(0)).toBeGreaterThan(0.6);
    expect(spread(1)).toBeGreaterThan(0.6);
  });

  it("stays inside its band, where it can't cover any text", () => {
    for (const at of steps) for (const digit of digits) {
      const { y, alpha } = poseDigit(digit, at);
      expect(Math.abs(y)).toBeLessThanOrEqual(1);
      expect(alpha).toBeLessThanOrEqual(1);
    }
  });
});
