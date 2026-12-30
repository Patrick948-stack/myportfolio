// The row of ones and zeros between two sections. It scatters in from below,
// lines up while it crosses the middle of the screen, and scatters again above.
import { ramp, seededRandom } from "./dots";

export const SEAM = {
  /** Px between columns, and the size of a digit. */
  gap: { desktop: 15, phone: 12 },
  size: 11,
  /** Half the height of the band, in px. It has to fit in the sections' own padding. */
  reach: 58,
  /** Digits per column. The first ends up on the line, the others fade out on the way. */
  perColumn: 3,
  /** Where on the way up the screen (0 = bottom, 1 = top) it gathers and lets go. */
  gather: [0.04, 0.42],
  release: [0.64, 0.98],
  /** How long the digits take to catch up with the scroll, in ms. */
  lag: 110,
};

export interface Digit {
  /** 0–1 across the band. */
  x: number;
  /** Direction and distance it scatters, from -1 to 1. */
  drift: number;
  onLine: boolean;
  seed: number;
}

export function makeDigits(columns: number, seed: number): Digit[] {
  const random = seededRandom(seed);
  return Array.from({ length: columns * SEAM.perColumn }, (_, i) => ({
    x: (Math.floor(i / SEAM.perColumn) + 0.5) / columns,
    drift: random() * 2 - 1,
    onLine: i % SEAM.perColumn === 0,
    seed: random(),
  }));
}

/** Where a digit is and how it looks when the band is `progress` of the way up the screen. */
export function poseDigit({ x, drift, onLine, seed }: Digit, progress: number) {
  // The middle of the line forms first and lets go last.
  const late = Math.abs(x - 0.5) * 0.24;
  const gathered = ramp(progress, SEAM.gather[0] + late * 0.5, SEAM.gather[1] - 0.12 + late);
  const released = ramp(progress, SEAM.release[0] + 0.12 - late, SEAM.release[1] - late * 0.5);
  const loose = 1 - gathered + released;

  const wave = Math.sin(x * 11 + progress * 10 + seed) * 0.3;
  const y = (drift * 0.7 + wave) * loose;

  // One red pulse runs along the line as you scroll.
  const pulse = Math.exp(-(((x - (progress * 1.7 - 0.35)) / 0.09) ** 2)) * (1 - loose);
  const edge = Math.min(1, x * 7, (1 - x) * 7);
  return {
    y,
    alpha: edge * (onLine ? 0.34 + pulse * 0.66 - loose * 0.12 : loose * (1 - loose) * 1.5),
    pulse,
    one: Math.floor(seed * 97 + progress * (6 + seed * 14)) % 2 === 1,
  };
}
