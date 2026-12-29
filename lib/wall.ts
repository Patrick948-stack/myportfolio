// How the projects in Coming Next are laid out on a round wall of three rows.

export const ROWS = 3;
/** Space from one column to the next, compared with the width of a card. */
export const COLUMN_SPACING = 1.07;
/** With fewer columns than this, the wall would look like a box. */
const LEAST_COLUMNS = 14;

export interface Brick {
  /** Which project is here. */
  project: number;
  row: number;
  column: number;
  /** The same project is already somewhere else on the wall. */
  copy: boolean;
}

export interface Wall {
  columns: number;
  bricks: Brick[];
  /** Degrees between columns. */
  step: number;
  /** From the middle of the wall to its face, compared with the width of a card. */
  radius: number;
}

/**
 * Fills the wall column by column. The projects repeat until it is full, so the
 * second half of 21 projects is a copy of the first, on the far side.
 */
export function makeWall(count: number): Wall {
  let columns = Math.max(LEAST_COLUMNS, Math.ceil(count / ROWS));
  // A few more columns can make the projects come out even, with no cut in the
  // middle of the list where the ends of the wall meet.
  for (let more = columns; more <= columns * 1.6; more++) {
    if ((more * ROWS) % count === 0) {
      columns = more;
      break;
    }
  }
  const step = 360 / columns;
  return {
    columns,
    step,
    radius: COLUMN_SPACING / 2 / Math.tan((step * Math.PI) / 360),
    bricks: Array.from({ length: columns * ROWS }, (_, i) => ({
      project: i % count,
      row: i % ROWS,
      column: Math.floor(i / ROWS),
      copy: i >= count,
    })),
  };
}

/** Degrees a column is turned away from you, from -180 to 180. */
export function facing(wall: Wall, column: number, turned: number) {
  const angle = (((column * wall.step + turned) % 360) + 360) % 360;
  return angle > 180 ? angle - 360 : angle;
}

/** How brightly to show a column. The back of the wall shows faintly. */
export function brightness(angle: number) {
  return Math.max(0.05, Math.min(1, Math.max(0, Math.cos((angle * Math.PI) / 180)) ** 1.1 + 0.05));
}
