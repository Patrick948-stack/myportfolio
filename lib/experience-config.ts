/** Every tunable number for the Experience section. Lengths in px, times in ms. */
export const EXPERIENCE = {
  // How long the pointer must rest on a row before it opens.
  hoverDelay: 60,
  // Panel wipes. They overlap: each panel runs on its own clock.
  openWipe: 560,
  openFade: 360,
  closeWipe: 350,
  easing: "cubic-bezier(.32, 0, .17, 1)",
  // Panels allowed to be wiping away at once. Older ones vanish immediately.
  maxClosing: 3,
  // Must match the "wide" variant in globals.css.
  wide: "(min-width: 820px) and (hover: hover)",

  // Empty strip kept above each panel for the ribbon.
  ribbonHeight: 66,
  // Distance between dots along the thread and the ribbon.
  dotGap: 2.25,

  // The dot beside the open row. "drop" is how far below the row's top it sits.
  anchor: { radius: 1.2, left: 13, drop: 26, opacity: 0.8 },
  thread: { radius: 0.5, opacity: 0.3, ripple: 1 },
  ribbon: {
    rows: 15,
    radius: { min: 0.45, max: 0.6 },
    opacity: { top: 0.2, bottom: 0.6 },
    // The three parts of each dot's height: a slow bend shared by all rows,
    // a fold, and the row's own place in the band.
    bend: 11,
    fold: 12,
    band: 14,
    // How far the fold shifts from the top row to the bottom one, in radians.
    // This is what makes it look like cloth. At 0 the rows move as flat stripes.
    rowShift: 2.2,
    // Half-waves along the ribbon: this many, plus 0 to 3 depending on the row.
    halfWaves: 2,
  },
  // Share of ribbon dots in red. "flat" is how much of that share is left away
  // from the folds: 1 spreads the red evenly, 0 keeps it in the folds.
  red: { share: 0.15, flat: 0.4 },

  // One front draws everything, from the row to the far end of the ribbon.
  front: { open: 720, close: 520, dotFade: 170, unfold: 340 },
  // Drift while open, in radians per second.
  drift: { bend: 0.35, fold: 0.6 },

  // The faint sheet of dots behind the whole section.
  field: {
    large: { columns: 320, rows: 32 },
    small: { columns: 160, rows: 20 },
    // Sheet height: a share of the section, up to a limit.
    height: { share: 0.32, max: 380 },
    radius: { min: 0.5, max: 1 },
    // Brightest a dot can be. The next few numbers only ever dim it.
    opacity: 0.3,
    // Behind the list and the open panel, as a share of full brightness. Text
    // contrast drops below 4.5:1 if this goes much higher.
    behindText: 0.15,
    // Distance over which the dots dim as they near text.
    quietEdge: 60,
    // Brightness at the section's center line, as a share of full.
    center: 0.35,
    // Share of the width over which the left and right ends fade out.
    endFade: 0.12,
    // Size of the edge waves and the middle fold, as shares of the sheet height.
    wave: 0.24,
    fold: 0.13,
    secondsPerWave: 14,
    // Lets the pointer push nearby dots aside. Off by default.
    pointer: { on: false, radius: 110, push: 8 },
  },

  // Frames per second once nothing is opening or closing.
  idleFps: 30,

  maxPixelRatio: 2,
  // The simpler version, for browsers without WebGL2, keeps one dot in this many.
  fallbackSkip: 3,
};
