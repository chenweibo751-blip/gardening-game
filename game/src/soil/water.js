// game/src/soil/water.js — The Season Ledger: one well, one daily budget,
// three competing uses for every unit of water.
import { wellBudgetFor } from '../state.js';

export const WATER_PER_BED = 40;   // +40 moisture per water unit
export const TEA_N = 15;           // compost tea: +15 N
export const PRESERVE_UNITS = 3;   // 3 crop units -> 1 jar

export function refillWell(state) {
  state.wellMax = wellBudgetFor(state.day);
  state.well = state.wellMax;
}

export function spendWell(state, n = 1) {
  if (state.well < n) return false;
  state.well -= n;
  return true;
}

// Preserves: 3 harvested units -> 1 jar (sells 12c, 24c in festival week).
export function makePreserves(state) {
  const ids = Object.keys(state.harvest).filter((id) => state.harvest[id] > 0);
  let total = ids.reduce((s, id) => s + state.harvest[id], 0);
  if (total < PRESERVE_UNITS) return { ok: false, why: 'need 3 harvested units' };
  let need = PRESERVE_UNITS;
  for (const id of ids) {
    const take = Math.min(state.harvest[id], need);
    state.harvest[id] -= take;
    need -= take;
    if (need === 0) break;
  }
  state.jars += 1;
  state.goals.jarsBrewed += 1;
  return { ok: true };
}
