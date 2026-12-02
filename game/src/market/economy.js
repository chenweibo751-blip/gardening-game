// game/src/market/economy.js — Coins, seeds, harvest, jars, the shop.
// Festival-family crops harvested in their season pay double.
import { cropById } from '../crops/catalog.js';
import { festivalFamilyFor, seasonOf, isFestivalWeek, FESTIVAL_JAR_PRICE, FESTIVAL_JAR_PRICE_WEEK } from '../state.js';

export function jarPriceFor(day) {
  return isFestivalWeek(day) ? FESTIVAL_JAR_PRICE_WEEK : FESTIVAL_JAR_PRICE;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return { ok: false };
  if (state.coins < crop.seed) return { ok: false, why: 'need ' + crop.seed + ' coins' };
  state.coins -= crop.seed;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  return { ok: true };
}

// Sell harvested units. A festival-family crop sold in its season pays x2.
export function sellHarvest(state, cropId, n = 1) {
  const crop = cropById(cropId);
  if (!crop) return { ok: false };
  const have = state.harvest[cropId] || 0;
  if (have < n) return { ok: false, why: 'not enough harvested' };
  let price = crop.sell;
  if (crop.family === festivalFamilyFor(state.day)) price *= 2;
  state.harvest[cropId] -= n;
  state.coins += price * n;
  if (crop.family === festivalFamilyFor(state.day)) {
    state.goals.festivalHarvest += n;
  }
  return { ok: true, earned: price * n, festival: crop.family === festivalFamilyFor(state.day) };
}

export function sellJar(state) {
  if (state.jars < 1) return { ok: false, why: 'no jars' };
  const price = jarPriceFor(state.day);
  state.jars -= 1;
  state.coins += price;
  return { ok: true, earned: price };
}

export function totalHarvest(state) {
  return Object.values(state.harvest).reduce((s, v) => s + v, 0);
}
