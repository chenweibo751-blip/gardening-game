// Water: one well, one daily budget, three competing uses. Water is the
// resource the whole game fights over.
import { seasonFor } from '../seasons/calendar.js';

export const W_START = 50;
export const W_MAX = 100;
export const W_GROW_MIN = 40; // a crop only grows when moisture is at least this
export const W_LEACH_AT = 90; // watering above this leaches nutrients

// Daily well budget by season. Summer drought is the squeeze.
export function wellBudget(day) {
  const s = seasonFor(day).id;
  if (s === 'spring') return 14;
  if (s === 'summer') return 7;
  if (s === 'autumn') return 10;
  return 8; // winter
}

// Moisture lost overnight. Summer heat drinks double; spring rain softens it.
export function moistureDecay(day) {
  const s = seasonFor(day).id;
  if (s === 'summer') return 40;
  if (s === 'spring') return 15;
  return 25;
}

// Spring rain: free moisture for every bed each morning.
export function springRain(day) {
  return seasonFor(day).id === 'spring' ? 20 : 0;
}

// Water one bed. Returns { ok, leached }.
export function waterBed(state, bed) {
  if (state.well <= 0) return { ok: false, leached: false };
  const leached = bed.w >= W_LEACH_AT;
  if (leached) bed.n = Math.max(0, bed.n - 10);
  bed.w = Math.min(W_MAX, bed.w + 40);
  state.well -= 1;
  return { ok: true, leached };
}

// Compost tea: 1 well unit for +15 N on a bed.
export function compostTea(state, bed) {
  if (state.well <= 0) return false;
  state.well -= 1;
  bed.n = Math.min(100, bed.n + 15);
  return true;
}
