// The frost front: from day 17 it advances one row per day from the
// north edge of the garden. Unprotected crops in a frosted row die.
// Straw mulch shields one bed for the season. The front is drawn on the
// garden and warned about days ahead.
export const FROST_START_DAY = 17;

// Which row the frost has reached on a given day (-1 = not started).
export function frostRowFor(day) {
  if (day < FROST_START_DAY) return -1;
  return Math.min(3, day - FROST_START_DAY);
}

// Days until the frost reaches a given row (Infinity if it never will
// before the year ends, or it already passed).
export function frostEta(day, row) {
  const start = FROST_START_DAY + row;
  if (day > start) return -1; // already frosted
  return start - day;
}

export function applyFrost(state) {
  const row = frostRowFor(state.day);
  if (row < 0) return [];
  const killed = [];
  for (let c = 0; c < 4; c++) {
    const bed = state.beds[row * 4 + c];
    bed.frosted = true;
    if (bed.crop && !bed.mulched) {
      killed.push({ bed: row * 4 + c, crop: bed.crop.id });
      bed.crop = null;
      bed.grown = 0;
    }
  }
  return killed;
}
