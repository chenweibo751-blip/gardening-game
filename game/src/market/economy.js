// The market: coins buy seeds, ladybugs and mulch; harvest sells, or
// becomes preserves (3× value, paid at the Festival), or becomes compost
// (soil, not money). Every harvested unit is a three-way choice.
import { CROP_BY_ID, FAMILIES } from '../crops/catalog.js';
import { festivalFamily } from '../seasons/calendar.js';
import { compostBed } from '../soil/nutrients.js';

export const JAR_PRICE = 12;
export const JAR_FESTIVAL_PRICE = 24;
export const MULCH_COST_COINS = 5;
export const MULCH_COST_CROPS = 2;
export const PRESERVE_NEED = 3;
export const COMPOST_NEED = 3;

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (state.coins < crop.seed) return false;
  state.coins -= crop.seed;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  return true;
}

// Sell harvested units. Festival-family crops pay double in their season.
export function sellPrice(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  const base = FAMILIES[crop.family].sell;
  return crop.family === festivalFamily(state.day) ? base * 2 : base;
}

export function sellHarvest(state, cropId, units) {
  const have = state.harvest[cropId] || 0;
  const n = Math.min(have, units);
  if (n <= 0) return 0;
  const earned = n * sellPrice(state, cropId);
  state.harvest[cropId] -= n;
  state.coins += earned;
  state.stats.earned += earned;
  return earned;
}

// 3 units of one crop → 1 jar. Jars sell for 12, or 24 in Festival week.
export function brewPreserve(state, cropId) {
  const have = state.harvest[cropId] || 0;
  if (have < PRESERVE_NEED) return false;
  state.harvest[cropId] -= PRESERVE_NEED;
  state.jars += 1;
  state.stats.jarsBrewed += 1;
  return true;
}

export function sellJar(state) {
  if (state.jars <= 0) return 0;
  const price = state.day >= 22 ? JAR_FESTIVAL_PRICE : JAR_PRICE;
  state.jars -= 1;
  state.coins += price;
  state.stats.earned += price;
  return price;
}

// Mulch a bed against frost: 5 coins, or 2 harvested units of any crop.
export function buyMulch(state, bedIdx) {
  const bed = state.beds[bedIdx];
  if (bed.mulched) return false;
  if (state.coins >= MULCH_COST_COINS) {
    state.coins -= MULCH_COST_COINS;
    bed.mulched = true;
    return true;
  }
  for (const id of Object.keys(state.harvest)) {
    if ((state.harvest[id] || 0) >= MULCH_COST_CROPS) {
      state.harvest[id] -= MULCH_COST_CROPS;
      bed.mulched = true;
      return true;
    }
  }
  return false;
}

// Compost: 3 harvested units of one crop → +30 N on a bed.
export function compostFromHarvest(state, cropId, bedIdx) {
  const have = state.harvest[cropId] || 0;
  if (have < COMPOST_NEED) return false;
  state.harvest[cropId] -= COMPOST_NEED;
  compostBed(state.beds[bedIdx]);
  return true;
}
