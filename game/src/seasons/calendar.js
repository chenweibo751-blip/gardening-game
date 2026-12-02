// game/src/seasons/calendar.js — Day advance: growth, drought, frost,
// aphids, winter stall, well refill. Everything the calendar telegraphs.
import { seasonOf, TOTAL_DAYS } from '../state.js';
import { cropById } from '../crops/catalog.js';
import { fallowTick, clamp } from '../soil/nutrients.js';
import { refillWell } from '../soil/water.js';
import { spreadAphids, landAphids } from './pests.js';
import { applyFrost } from './frost.js';

// Growth: a crop advances one stage per day if watered (W >= 30) and not
// infested; summer heat gives a watered crop an extra stage; winter stalls
// every crop that is not hardy.
export function growBed(state, bed, rng = Math.random) {
  if (!bed.crop) { fallowTick(bed); return; }
  const crop = cropById(bed.crop);
  if (bed.aphids) return; // infested beds stop growing
  if (seasonOf(state.day) === 'Winter' && !crop.hardy) return; // winter stall
  if (bed.w < 30) return; // thirsty soil does not grow
  bed.age += 1;
  if (seasonOf(state.day) === 'Summer') bed.age += 1; // summer heat: extra stage
  bed.w = clamp(bed.w - 20, 0, 100);
  const stages = Math.min(3, Math.ceil((bed.age / crop.days) * 4));
  bed.stage = Math.max(bed.stage, stages);
  if (bed.age >= crop.days) bed.stage = 3;
}

export function endDay(state, rng = Math.random) {
  if (state.over) return { ok: false };
  const events = [];
  state.beds.forEach((bed) => growBed(state, bed, rng));
  // Aphids: land on day 3, then spread one bed per day.
  if (state.day === state.aphidDay) {
    const bed = landAphids(state, rng);
    events.push({ type: 'aphids', bed });
  } else if (state.day > state.aphidDay) {
    spreadAphids(state, rng);
  }
  // Frost front.
  const killed = applyFrost(state);
  if (killed.length) events.push({ type: 'frost', beds: killed });
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.day = TOTAL_DAYS;
    state.over = true;
    return { ok: true, over: true, events };
  }
  refillWell(state);
  return { ok: true, events };
}

export function daysLeft(state) {
  return TOTAL_DAYS - state.day;
}

export function threatWarnings(state) {
  const warns = [];
  if (state.day <= state.aphidDay) warns.push('APHIDS LAND DAY ' + state.aphidDay);
  const frostIn = state.frostStartDay - state.day;
  if (frostIn > 0 && frostIn <= 3) warns.push('FROST IN ' + frostIn + ' DAYS');
  if (seasonOf(state.day) === 'Summer') warns.push('DROUGHT — WELL HALVED');
  if (seasonOf(state.day) === 'Winter') warns.push('WINTER — ONLY HARDY CROPS GROW');
  return warns;
}
