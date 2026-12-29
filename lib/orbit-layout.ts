/**
 * Picks a project for every slot, repeating them as needed.
 *
 * Slots are numbered in a zigzag around the ring: top, bottom, top, bottom. The
 * second row sits half a slot along, so the cards touching slot 6 are exactly
 * slots 4, 5, 7 and 8. "No identical neighbors" is then one rule: never repeat a
 * project within two steps, counting around the loop. Five projects always
 * manage it; with fewer, some neighbors may match.
 */
export function fillSlots(projectCount: number, slotCount: number): number[] {
  const slots: number[] = [];
  if (projectCount < 1) return slots;
  const used = new Array<number>(projectCount).fill(0);

  for (let slot = 0; slot < slotCount; slot++) {
    const nearby = [-2, -1, 1, 2].map((step) => slots[(slot + step + slotCount) % slotCount]);
    const order = used.map((_, project) => project).sort((a, b) => used[a] - used[b] || a - b);
    const pick = order.find((project) => !nearby.includes(project)) ?? order[0];
    slots.push(pick);
    used[pick]++;
  }
  return slots;
}
