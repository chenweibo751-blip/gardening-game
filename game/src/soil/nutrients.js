// game/src/soil/nutrients.js — Soil Memory: the signature mechanism.
// Every bed keeps Nutrients (N), Moisture (W) and Tilth (T) across days.
// Rotation is the core choice: a different family from the bed's last crop
// pays x1.25, the same family again pays x0.5 and risks blight.
import { cropById, PLANT_COST_N } from '../crops/catalog.js';

export const ROTATION_BONUS = 1.25;
export const ROTATION_PENALTY = 0.5;
export const BLIGHT_CHANCE = 0.35;

export function rotationMultiplier(bed, crop) {
  if (!bed.lastFamily) return 1;
  return bed.lastFamily === crop.family ? ROTATION_PENALTY : ROTATION_BONUS;
}

export function yieldFor(bed, crop) {
  // base x (0.5 + N/100) x rotation; aphids halve it further (caller applies).
  const raw = crop.yield * (0.5 + bed.n / 100) * rotationMultiplier(bed, crop);
  return Math.max(1, Math.round(raw));
}

export function canPlant(state, bed, crop) {
  if (bed.crop) return { ok: false, why: 'bed is occupied' };
  if ((state.seeds[crop.id] || 0) < 1) return { ok: false, why: 'no seed' };
  const cost = PLANT_COST_N[crop.family];
  if (cost > 0 && bed.n < cost) return { ok: false, why: 'soil too poor (needs ' + cost + ' N)' };
  return { ok: true };
}

// Plant: spends a seed and nutrients (legumes give nutrients instead).
export function plant(state, bed, crop, rng = Math.random) {
  const check = canPlant(state, bed, crop);
  if (!check.ok) return check;
  state.seeds[crop.id] -= 1;
  bed.crop = crop.id;
  bed.stage = 0;
  bed.age = 0;
  bed.n = clamp(bed.n - PLANT_COST_N[crop.family], 0, 100);
  bed.w = clamp(bed.w - 5, 0, 100);
  return { ok: true };
}

// Harvest: pays yield units, legumes rebuild the soil, roots break it.
export function harvest(state, bed, rng = Math.random) {
  if (!bed.crop) return { ok: false, why: 'nothing to harvest' };
  if (bed.stage < 3) return { ok: false, why: 'not ripe yet' };
  const crop = cropById(bed.crop);
  let amount = yieldFor(bed, crop);
  if (bed.aphids) amount = Math.max(1, Math.round(amount * 0.5));
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + amount;
  if (crop.family === 'Legume') bed.n = clamp(bed.n + 5, 0, 100);
  if (crop.tilth) bed.t = clamp(bed.t + 10, 0, 100);
  bed.lastFamily = crop.family;
  bed.crop = null;
  bed.stage = 0;
  bed.age = 0;
  bed.aphids = false;
  return { ok: true, amount, crop };
}

// Watering a bed that is already soaked (W >= 90) leaches nutrients.
export function water(bed) {
  if (bed.w >= 90) {
    bed.n = clamp(bed.n - 10, 0, 100);
    bed.w = 100;
    return { leached: true };
  }
  bed.w = clamp(bed.w + 40, 0, 100);
  return { leached: false };
}

export function brewTea(bed) {
  bed.n = clamp(bed.n + 15, 0, 100);
  return { ok: true };
}

// Compost: 3 harvested units of any crop -> +30 N on a bed.
export function compost(state, bed) {
  const ids = Object.keys(state.harvest).filter((id) => state.harvest[id] > 0);
  if (ids.length === 0) return { ok: false, why: 'nothing harvested to compost' };
  let need = 3;
  for (const id of ids) {
    const take = Math.min(state.harvest[id], need);
    state.harvest[id] -= take;
    need -= take;
    if (need === 0) break;
  }
  if (need > 0) return { ok: false, why: 'need 3 harvested units' };
  bed.n = clamp(bed.n + 30, 0, 100);
  return { ok: true };
}

// A fallow bed (empty for a day) recovers +5 N.
export function fallowTick(bed) {
  if (!bed.crop) {
    bed.n = clamp(bed.n + 5, 0, 100);
    bed.fallow += 1;
  }
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
