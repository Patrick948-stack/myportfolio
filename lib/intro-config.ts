export type SymbolStyle = "rings" | "binary";

/** Every number that shapes the loading intro. Times are in seconds. */
export const INTRO = {
  symbols: "binary" as SymbolStyle,
  background: "#0D0D0D",
  loading: {
    minDisplay: 1.2,
    maxWait: 4,
    /** Once the wait runs out, how long the count takes to reach 100. */
    catchUp: 0.3,
    /** Share of the percentage each thing is worth. They add up to 1. */
    weights: { code: 0.3, image: 0.5, fonts: 0.2 },
  },
  /** [start, end], counted from the moment loading reaches 100%. */
  after: {
    percentOut: [0.2, 0.5],
    logoOut: [0.2, 0.7],
    symbolsIn: [0.4, 0.9],
    taglineMove: [0.4, 0.9],
    navIn: 0.9,
    settle: [0.4, 1.7],
    reveal: [1.7, 2.3],
    /** Headline letters start here; the buttons follow in globals.css. */
    restIn: 2,
    end: 2.9,
  },
  letters: { stagger: 0.03, duration: 0.5 },
  /** How long the fade takes when someone skips. */
  skipFade: 0.25,
  /** The photo eases from this scale to 1 while the symbols hold. */
  startScale: 1.04,
  maxPixelRatio: 1.5,
  cell: { rings: 6, binary: 8 } satisfies Record<SymbolStyle, number>,
  /** The photo is much smaller on phones, so it needs smaller symbols. */
  phoneCell: { rings: 4.5, binary: 6.5 } satisfies Record<SymbolStyle, number>,
  /** How strongly features stand out from the skin around them. */
  detail: 1.3,
  /** Below 1 lifts the shadows, so the darker side of a face still shows. */
  shadows: 0.6,
  digitSwitch: { every: 0.15, share: 0.02 },
  /** Below this width the tagline sits under the logo instead of beside it. */
  narrow: 1100,
};

export const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** How far through [start, end] we are, from 0 to 1, easing in and out. */
export function phase(time: number, [start, end]: readonly number[]) {
  const t = clamp01((time - start) / (end - start));
  return t * t * (3 - 2 * t);
}

/**
 * The next percentage to show (0 to 1). It only moves forward, never passes
 * what has loaded, and needs at least `minDisplay` to go from 0 to 1.
 */
export function nextProgress(shown: number, loaded: number, elapsed: number, delta: number) {
  const { minDisplay, maxWait, catchUp } = INTRO.loading;
  const outOfTime = elapsed >= maxWait - catchUp;
  const target = outOfTime ? 1 : loaded;
  return Math.max(shown, Math.min(target, shown + delta / (outOfTime ? catchUp : minDisplay)));
}

/**
 * Picks the brightness that counts as black and as white for one photo, so a
 * dark portrait still uses the full range of symbols. `lums` runs 0 to 1.
 */
export function photoLevels(lums: ArrayLike<number>) {
  const sorted = Float32Array.from(lums).sort();
  if (!sorted.length) return { black: 0, white: 1 };
  const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
  const white = at(0.995);
  // The backdrop is whatever most of the photo is; start just above it.
  const black = Math.min(at(0.5) + (white - at(0.5)) * 0.06, white - 0.05);
  return { black: Math.max(0, black), white: Math.max(0.05, white) };
}
