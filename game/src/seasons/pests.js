// game/src/seasons/pests.js — Aphids: they land on day 3 and spread to one
// adjacent bed per day. Infested beds stop growing and yield half.
// A ladybug (15 coins) clears a bed.
import { rowOf, colOf } from '../state.js';

export const LADYBUG_PRICE = 15;

export function landAphids(state, rng = Math.random) {
  const empty = state.beds.map((b, i) => i).filter((i) => state.beds[i].crop && !state.beds[i].aphids);
  const pool = empty.length ? empty : state.beds.map((b, i) => i);
  const pick = pool[Math.floor(rng() * pool.length)];
  state.beds[pick].aphids = true;
  return pick;
}

export function spreadAphids(state, rng = Math.random) {
  const infested = state.beds.map((b, i) => i).filter((i) => state.beds[i].aphids);
  for (const i of infested) {
    const r = rowOf(i), c = colOf(i);
    const neighbours = [];
    if (r > 0) neighbours.push(i - 4);
    if (r < 3) neighbours.push(i + 4);
    if (c > 0) neighbours.push(i - 1);
    if (c < 3) neighbours.push(i + 1);
    const open = neighbours.filter((j) => !state.beds[j].aphids);
    if (open.length) {
      const pick = open[Math.floor(rng() * open.length)];
      state.beds[pick].aphids = true;
    }
  }
}

export function clearAphids(state, bedIndex) {
  if (!state.beds[bedIndex].aphids) return { ok: false, why: 'no aphids here' };
  if (state.coins < LADYBUG_PRICE) return { ok: false, why: 'need 15 coins' };
  state.coins -= LADYBUG_PRICE;
  state.beds[bedIndex].aphids = false;
  return { ok: true };
}

export function aphidCount(state) {
  return state.beds.filter((b) => b.aphids).length;
}
