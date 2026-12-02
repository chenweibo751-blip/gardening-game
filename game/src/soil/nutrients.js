// Soil nutrients: the memory of the garden. A bed remembers the last
// family that grew in it, and rotation is the core economic choice.
import { CROP_BY_ID, FAMILIES } from '../crops/catalog.js';

export const N_START = 70;
export const N_MAX = 100;

// Nutrient cost of planting a crop: legumes GIVE nutrients back.
export function plantNutrientCost(cropId) {
  return FAMILIES[CROP_BY_ID[cropId].family].nutrientCost;
}

// Rotation multiplier: a different family from the bed's last crop pays
// +25%; the same family again pays half and risks blight.
export function rotationMultiplier(bed, cropId) {
  if (!bed.lastFamily) return 1.25; // first planting in fresh soil
  return bed.lastFamily === CROP_BY_ID[cropId].family ? 0.5 : 1.25;
}

export function rotationLabel(bed, cropId) {
  if (!bed.lastFamily) return 'FRESH SOIL ×1.25';
  return bed.lastFamily === CROP_BY_ID[cropId].family
    ? 'SAME FAMILY ×0.5 — BLIGHT RISK'
    : 'ROTATED ×1.25';
}

// Yield in units: base × soil quality × rotation × pest pressure.
export function harvestYield(crop, bed) {
  const soil = 0.5 + bed.n / 100;
  const rot = rotationMultiplier(bed, crop.id);
  const pest = bed.infested ? 0.5 : 1;
  return Math.max(1, Math.round(crop.yield * soil * rot * pest));
}

// Compost: 3 harvested units rebuild a bed by +30 N.
export function compostBed(bed) {
  bed.n = Math.min(N_MAX, bed.n + 30);
}

// Fallow: an empty bed left alone for a day regains +5 N.
export function fallowBed(bed) {
  bed.n = Math.min(N_MAX, bed.n + 5);
}

export function averageNutrients(beds) {
  return Math.round(beds.reduce((s, b) => s + b.n, 0) / beds.length);
}
