// Where each card sits on the turning cylinder in My Work. Positions are counted
// in cards: at position 2.5 the front is halfway between the third and fourth card.

/** Space from one card to the next, compared with the width of a card. */
export const SPACING = 1.1;

export interface Ring {
  count: number;
  /** Enough cards to go around without showing where the ends meet. */
  loop: boolean;
  /** Degrees between neighbors. */
  step: number;
  /** Compared with the width of a card. */
  radius: number;
}

export function makeRing(count: number): Ring {
  const step = Math.min(24, 360 / Math.max(count, 1));
  return { count, loop: count >= 7, step, radius: SPACING / 2 / Math.tan((step * Math.PI) / 360) };
}

const wrap = (value: number, size: number) => ((value % size) + size) % size;

/** How many cards away from the front a card is, the short way around. */
export function offsetFrom(ring: Ring, card: number, position: number) {
  const away = card - position;
  return ring.loop ? wrap(away + ring.count / 2, ring.count) - ring.count / 2 : away;
}

/** Which card is at the front. */
export function frontCard(ring: Ring, position: number) {
  const nearest = Math.round(position);
  return ring.loop ? wrap(nearest, ring.count) : Math.min(Math.max(nearest, 0), ring.count - 1);
}

/** Angle in degrees, and how brightly to show a card there. */
export function poseAt(ring: Ring, card: number, position: number) {
  const angle = offsetFrom(ring, card, position) * ring.step;
  const facing = Math.max(0, (Math.cos((angle * Math.PI) / 180) - 0.1) / 0.9);
  // A full circle of cards shows faintly at the back. Otherwise the sides fade out.
  const full = ring.loop && ring.count * ring.step >= 359;
  return { angle, fade: Math.max(facing ** 1.2, full ? 0.1 : 0) };
}
