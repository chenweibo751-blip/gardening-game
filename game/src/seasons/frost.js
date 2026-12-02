// game/src/seasons/frost.js — The frost front: from day 17 it starts at row 0
// and advances one row per day. Unprotected crops in a frosted row die.
// Straw mulch (5 coins, or 2 harvested units) shields one bed for the season.
import { rowOf } from '../state.js';

export const MULCH_PRICE = 5;
export const MULCH_UNITS = 2;

export function frostRowFor(day, frostStartDay = 17) {
  if (day < frostStartDay) return -1;
  return Math.min(3, day - frostStartDay);
}

export function applyFrost(state) {
  const row = frostRowFor(state.day, state.frostStartDay);
  state.frostRow = row;
  if (row < 0) return [];
  const killed = [];
  state.beds.forEach((bed, i) => {
    if (rowOf(i) <= row && bed.crop && !bed.mulched) {
      bed.crop = null;
      bed.stage = 0;
      bed.age = 0;
      killed.push(i);
    }
  });
  return killed;
}

export function mulch(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (bed.mulched) return { ok: false, why: 'already mulched' };
  if (state.coins >= MULCH_PRICE) {
    state.coins -= MULCH_PRICE;
    bed.mulched = true;
    return { ok: true, paid: 'coins' };
  }
  const ids = Object.keys(state.harvest).filter((id) => state.harvest[id] > 0);
  let total = ids.reduce((s, id) => s + state.harvest[id], 0);
  if (total < MULCH_UNITS) return { ok: false, why: 'need 5 coins or 2 harvested units' };
  let need = MULCH_UNITS;
  for (const id of ids) {
    const take = Math.min(state.harvest[id], need);
    state.harvest[id] -= take;
    need -= take;
    if (need === 0) break;
  }
  bed.mulched = true;
  return { ok: true, paid: 'harvest' };
}
