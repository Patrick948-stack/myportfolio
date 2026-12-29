/** Every tunable number for the orbiting projects. Scene lengths are in world units. */
export const ORBIT = {
  camera: { fov: 34, z: 6.8 },
  maxPixelRatio: 1.5,

  // Moves the whole scene up or down on the stage.
  sceneY: 0.1,

  ring: { radius: 2, tiltX: -0.1, tiltZ: -0.17 },
  // Radians per second: one turn takes about 75 seconds.
  speed: 0.084,

  card: { width: 0.68, height: 0.42, corner: 0.04 },
  rows: [0.33, -0.33],
  slotsPerRow: 8,
  // On stages narrower than this many px there are fewer cards, and the ring
  // shrinks until it fits with this much room on each side.
  small: { below: 768, slotsPerRow: 5, margin: 0.2 },
  opacity: { back: 0.3, front: 0.7 },
  // How much dimmer and more see-through pure white gets: 0 is not at all.
  softenWhite: 0.45,

  portrait: {
    height: 2.9,
    aspect: 1536 / 1024,
    // Center of the head in the image, as shares from its left and top edges.
    head: { x: 0.592, y: 0.31 },
    // Shares of the image height, from the bottom, over which it fades out.
    fade: { from: 0.02, to: 0.3 },
  },

  parallax: {
    // How far near points slide, as a share of the portrait's width. Above 0.03
    // the face starts to look rubbery.
    strength: 0.02,
    // Depth value of the shoulders, which hold still.
    pivot: 0.3,
    // Higher follows the mouse more tightly.
    follow: 4,
    // Most the ring leans with the mouse, in radians (about 3 degrees).
    ringLean: 0.052,
    // Touch screens have no mouse, so the view sways slowly by itself.
    sway: { x: 0.7, y: 0.35, seconds: 14 },
  },

  hover: { scale: 1.06, ease: 9 },
  // How quickly the ring stops and starts again. Higher is quicker.
  brake: 4,

  // Soft patches of the picture that briefly break into small squares.
  pixels: {
    on: true,
    cell: 6,
    patch: { large: 110, small: 65 },
    // Lower breaks up more of the picture. 0.725 is about 12% of it.
    threshold: 0.725,
    // How quickly patches come and go.
    speed: 0.16,
    // The eyes, as x, y pairs from the bottom left. Patches stay clear of them.
    eyes: [0.553, 0.696, 0.656, 0.648],
    eyeRadius: 0.075,
  },
};
