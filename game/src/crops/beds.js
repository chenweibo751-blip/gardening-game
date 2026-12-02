// Beds: the 4×4 garden. Plant / water / harvest / fallow, and the
// overnight step that grows crops, dries soil and ages threats.
import { CROP_BY_ID, growthStage } from './catalog.js';
import { N_START, plantNutrientCost, harvestYield, fallowBed } from '../soil/nutrients.js';
import { W_START, moistureDecay, springRain, W_GROW_MIN } from '../soil/water.js';
import { seasonFor } from '../seasons/calendar.js';

export const BED_COLS = 4;
export const BED_ROWS = 4;
export const BED_COUNT = 16;

export function createBeds() {
  return Array.from({ length: BED_COUNT }, () => ({
    crop: null, // { id, plantedDay } or null
    grown: 0, // days of growth banked
    n: N_START,
    w: W_START,
    t: 50,
    lastFamily: null,
    infested: false,
    mulched: false,
    frosted: false,
  }));
}

// Plant a seed. Returns an error string, or null on success.
export function plantBed(state, bedIdx, cropId) {
  const bed = state.beds[bedIdx];
  const crop = CROP_BY_ID[cropId];
  if (bed.crop) return 'Bed is already planted';
  if ((state.seeds[cropId] || 0) <= 0) return 'No ' + crop.name + ' seeds';
  const cost = plantNutrientCost(cropId);
  if (cost > 0 && bed.n < cost) return 'Soil too poor (needs ' + cost + ' N)';
  state.seeds[cropId] -= 1;
  bed.n = Math.max(0, bed.n + -cost); // legumes cost -10: they GIVE
  bed.crop = { id: cropId, plantedDay: state.day };
  bed.grown = 0;
  return null;
}

// Harvest a mature crop. Returns units harvested (0 if not ready).
export function harvestBed(state, bedIdx) {
  const bed = state.beds[bedIdx];
  if (!bed.crop) return 0;
  const crop = CROP_BY_ID[bed.crop.id];
  if (growthStage(crop, bed.grown) < 2) return 0;
  const units = harvestYield(crop, bed);
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + units;
  state.stats.harvested += units;
  if (crop.family === state.festivalFamily) state.stats.festivalHarvests += units;
  if (crop.tilth) bed.t = Math.min(100, bed.t + crop.tilth);
  bed.lastFamily = crop.family;
  bed.crop = null;
  bed.grown = 0;
  bed.infested = false;
  return units;
}

export function isMature(bed) {
  if (!bed.crop) return false;
  return growthStage(CROP_BY_ID[bed.crop.id], bed.grown) >= 2;
}

// Overnight step: moisture dries, crops grow if wet enough, empty beds
// rest and regain nutrients, spring rain falls.
export function overnightBeds(state) {
  const season = seasonFor(state.day).id;
  for (const bed of state.beds) {
    bed.w = Math.max(0, bed.w - moistureDecay(state.day) + springRain(state.day));
    if (bed.w > 100) bed.w = 100;
    if (bed.crop) {
      const crop = CROP_BY_ID[bed.crop.id];
      const hardyOk = season !== 'winter' || crop.hardy;
      const wetEnough = bed.w >= W_GROW_MIN;
      const pestOk = !bed.infested;
      if (hardyOk && wetEnough && pestOk) {
        bed.grown += 1;
        if (season === 'summer' && bed.w >= W_GROW_MIN) bed.grown += 1; // heat surge
      }
    } else {
      fallowBed(bed);
    }
  }
}
