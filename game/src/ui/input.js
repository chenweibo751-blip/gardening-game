// Input: mouse clicks and keyboard, routed by screen. Every action
// answers at once with a floating number and a blip.
import { CROPS, CROP_BY_ID } from '../crops/catalog.js';
import { plantBed, harvestBed, isMature } from '../crops/beds.js';
import { waterBed } from '../soil/water.js';
import { compostFromHarvest, buyMulch } from '../market/economy.js';
import { clearAphids } from '../seasons/pests.js';
import { marketClick } from './market.js';
import { blip } from '../audio/synth.js';
import * as L from '../render/layout.js';

export function seedRowAt(x, y) {
  if (x < L.SEED_LIST.x || x >= L.SEED_LIST.x + L.SEED_LIST.w) return -1;
  const idx = Math.floor((y - L.SEED_LIST.y) / L.SEED_LIST.h);
  if (idx < 0 || idx >= CROPS.length) return -1;
  return idx;
}

function applyTool(state, ui, bedIdx, addFloat) {
  const bed = state.beds[bedIdx];
  const r = L.bedRect(bedIdx);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  if (ui.tool === 'seed') {
    const err = plantBed(state, bedIdx, ui.seedId);
    if (err) {
      addFloat(cx, cy, err.toUpperCase(), '#ff8a7a');
      blip('error');
    } else {
      addFloat(cx, cy, 'PLANTED ' + CROP_BY_ID[ui.seedId].name.toUpperCase(), '#7dc383');
      blip('plant');
    }
    return;
  }
  if (ui.tool === 'water') {
    const res = waterBed(state, bed);
    if (!res.ok) {
      addFloat(cx, cy, 'WELL EMPTY', '#ff8a7a');
      blip('error');
    } else if (res.leached) {
      addFloat(cx, cy, 'WATERED −10 N LEACHED', '#e8c53a');
      blip('water');
    } else {
      addFloat(cx, cy, 'WATERED +40', '#6fb2e8');
      blip('water');
    }
    return;
  }
  if (ui.tool === 'harvest') {
    if (!bed.crop) return;
    if (!isMature(bed)) {
      addFloat(cx, cy, 'NOT READY YET', '#ff8a7a');
      blip('error');
      return;
    }
    const cropName = CROP_BY_ID[bed.crop.id].name;
    const n = harvestBed(state, bedIdx);
    addFloat(cx, cy, `+${n} ${cropName.toUpperCase()}`, '#fff8c9');
    blip('harvest');
    return;
  }
  if (ui.tool === 'compost') {
    // Compost from the most-stocked harvested crop.
    let best = null;
    for (const crop of CROPS) {
      const n = state.harvest[crop.id] || 0;
      if (n >= 3 && (!best || n > (state.harvest[best] || 0))) best = crop.id;
    }
    if (!best) {
      addFloat(cx, cy, 'NEED 3 HARVEST', '#ff8a7a');
      blip('error');
      return;
    }
    if (compostFromHarvest(state, best, bedIdx)) {
      addFloat(cx, cy, `COMPOST +30 N (${CROP_BY_ID[best].name})`, '#7dc383');
      blip('plant');
    }
    return;
  }
  if (ui.tool === 'mulch') {
    if (buyMulch(state, bedIdx)) {
      addFloat(cx, cy, 'MULCHED — FROST-PROOF', '#e8c53a');
      blip('plant');
    } else {
      addFloat(cx, cy, 'NEED 5c OR 2 HARVEST', '#ff8a7a');
      blip('error');
    }
    return;
  }
  if (ui.tool === 'ladybug') {
    if (clearAphids(state, bedIdx)) {
      addFloat(cx, cy, 'LADYBUGS ATE THE APHIDS', '#7dc383');
      blip('plant');
    } else {
      addFloat(cx, cy, 'NO APHIDS / NEED 15c', '#ff8a7a');
      blip('error');
    }
    return;
  }
}

export function attachInput(canvas, state, ui, actions) {
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    ui.mouse = {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    handleClick(state, ui, actions, x, y);
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (ui.screen === 'festival' && k === 'r') {
      actions.restart();
      return;
    }
    if (k === 'escape') {
      if (ui.screen !== 'play') ui.screen = 'play';
      return;
    }
    if (ui.screen === 'menu' && (k === 'enter' || k === ' ')) {
      ui.screen = 'play';
      return;
    }
    if (ui.screen !== 'play') return;
    if (k >= '1' && k <= '6') {
      ui.tool = L.TOOLS[Number(k) - 1];
      if (ui.tool === 'seed' && !ui.seedId) ui.seedId = 'lettuce';
      return;
    }
    if (k === ' ' || k === 'enter') {
      e.preventDefault();
      actions.endDay();
      return;
    }
    if (k === 'a') ui.screen = 'almanac';
    if (k === 'm') ui.screen = 'market';
    if (k === '0') actions.toggleMute();
  });
}

export function handleClick(state, ui, actions, x, y) {
  if (ui.screen === 'menu') {
    ui.screen = 'play';
    return;
  }
  if (ui.screen === 'almanac') {
    ui.screen = 'play';
    return;
  }
  if (ui.screen === 'market') {
    const hit = marketClick(state, x, y);
    if (hit && hit.ok) blip('coin');
    else if (hit) blip('error');
    else ui.screen = 'play';
    return;
  }
  if (ui.screen === 'festival') return;
  // play screen
  for (let k = 0; k < L.TOOLS.length; k++) {
    if (L.inRect(x, y, L.toolRect(k))) {
      ui.tool = L.TOOLS[k];
      return;
    }
  }
  if (L.inRect(x, y, L.END_DAY)) {
    actions.endDay();
    return;
  }
  if (L.inRect(x, y, L.BTN_ALMANAC)) {
    ui.screen = 'almanac';
    return;
  }
  if (L.inRect(x, y, L.BTN_MARKET)) {
    ui.screen = 'market';
    return;
  }
  const seedIdx = seedRowAt(x, y);
  if (seedIdx >= 0) {
    ui.seedId = CROPS[seedIdx].id;
    ui.tool = 'seed';
    return;
  }
  const bed = L.bedAt(x, y);
  if (bed >= 0) {
    ui.selectedBed = bed;
    applyTool(state, ui, bed, actions.addFloat);
  }
}
