// Canvas rendering of the garden: beds, crops at every stage, threats,
// HUD, calendar, inventories and the bottom toolbar. The beds are the
// hero; everything else is tidy and out of their way.
import { CROP_BY_ID, FAMILIES, growthStage } from '../crops/catalog.js';
import { seasonFor, SEASONS, festivalFamily } from '../seasons/calendar.js';
import { rotationMultiplier } from '../soil/nutrients.js';
import { frostRowFor, frostEta } from '../seasons/frost.js';
import { goalProgress } from '../market/festival.js';
import { sellPrice } from '../market/economy.js';
import * as L from './layout.js';

const CREAM = '#f4ecd8';
const INK = '#2e3d2a';
const SOIL_DARK = '#5a3d28';
const SOIL_PALE = '#a98a68';

function soilColor(n) {
  const t = n / 100;
  const dark = [90, 61, 40];
  const pale = [169, 138, 104];
  const c = dark.map((d, i) => Math.round(d + (pale[i] - d) * (1 - t)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function bar(ctx, x, y, w, h, frac, color, label) {
  ctx.fillStyle = '#00000033';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.fillStyle = '#f4ecd8';
  ctx.font = '11px monospace';
  ctx.fillText(label, x + w + 6, y + h - 2);
}

function drawCrop(ctx, crop, stage, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  // stem
  ctx.strokeStyle = '#4e7a45';
  ctx.lineWidth = 3;
  if (stage === 0) {
    // sprout: two small leaves
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-6, -4, 7, 4, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6, -4, 7, 4, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }
  const size = stage === 1 ? s * 0.6 : s;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -size * 0.7); ctx.stroke();
  // leaves
  ctx.fillStyle = crop.leaf;
  for (const [dx, dy, rot] of [[-size * 0.45, -size * 0.35, -0.7], [size * 0.45, -size * 0.35, 0.7], [0, -size * 0.55, 0]]) {
    ctx.beginPath();
    ctx.ellipse(dx, dy, size * 0.32, size * 0.18, rot, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 2) {
    // fruit / harvest, shape by crop
    ctx.fillStyle = crop.fruit;
    if (crop.shape === 'round') {
      ctx.beginPath(); ctx.arc(0, -size * 0.25, size * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-size * 0.3, -size * 0.1, size * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(size * 0.3, -size * 0.1, size * 0.2, 0, Math.PI * 2); ctx.fill();
    } else if (crop.shape === 'tall') {
      for (const [dx, dy] of [[-size * 0.2, -size * 0.6], [size * 0.2, -size * 0.75], [0, -size * 0.45]]) {
        ctx.beginPath(); ctx.arc(dx, dy, size * 0.16, 0, Math.PI * 2); ctx.fill();
      }
    } else if (crop.shape === 'vine') {
      ctx.strokeStyle = crop.leaf; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-size * 0.5, -size * 0.5, -size * 0.2, -size * 0.9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(size * 0.5, -size * 0.5, size * 0.2, -size * 0.9); ctx.stroke();
      for (const [dx, dy] of [[-size * 0.2, -size * 0.85], [size * 0.2, -size * 0.85], [0, -size * 0.6]]) {
        ctx.beginPath(); ctx.arc(dx, dy, size * 0.14, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      ctx.beginPath(); ctx.ellipse(0, -size * 0.2, size * 0.55, size * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    }
    // sparkle: ready to harvest
    ctx.fillStyle = '#fff8c9';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('✦', size * 0.42, -size * 0.75);
  }
  ctx.restore();
}

function drawBed(ctx, state, i, ui) {
  const bed = state.beds[i];
  const r = L.bedRect(i);
  const selected = ui.selectedBed === i;
  ctx.fillStyle = soilColor(bed.n);
  ctx.fillRect(r.x, r.y, r.w, r.h);
  // tilled rows
  ctx.strokeStyle = '#00000022';
  ctx.lineWidth = 2;
  for (let k = 1; k < 4; k++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + (r.h / 4) * k);
    ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * k);
    ctx.stroke();
  }
  // moisture strip (bottom of bed)
  ctx.fillStyle = '#2f6fb2';
  ctx.fillRect(r.x, r.y + r.h - 6, r.w * (bed.w / 100), 6);
  // frost overlay
  if (bed.frosted) {
    ctx.fillStyle = '#9fc3e866';
    ctx.fillRect(r.x, r.y, r.w, r.h);
  }
  // mulch border
  if (bed.mulched) {
    ctx.strokeStyle = '#e8c53a';
    ctx.lineWidth = 4;
    ctx.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
  }
  if (selected) {
    ctx.strokeStyle = '#fff8c9';
    ctx.lineWidth = 3;
    ctx.strokeRect(r.x - 2, r.y - 2, r.w + 4, r.h + 4);
  }
  // crop
  if (bed.crop) {
    const crop = CROP_BY_ID[bed.crop.id];
    const stage = growthStage(crop, bed.grown);
    drawCrop(ctx, crop, stage, r.x + r.w / 2, r.y + r.h - 26, 34);
    ctx.fillStyle = '#fff8c9';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(crop.name.toUpperCase(), r.x + 8, r.y + 16);
    ctx.font = '11px monospace';
    ctx.fillStyle = '#f4ecd8';
    ctx.fillText(stage === 2 ? 'READY ✓' : `grows ${bed.grown}/${crop.days}d`, r.x + 8, r.y + 30);
    if (bed.infested) {
      ctx.fillStyle = '#ff5a4e';
      ctx.font = 'bold 12px monospace';
      ctx.fillText('● APHIDS', r.x + r.w - 74, r.y + 16);
    }
  } else {
    ctx.fillStyle = '#f4ecd8aa';
    ctx.font = '12px monospace';
    ctx.fillText(bed.lastFamily ? `last: ${FAMILIES[bed.lastFamily].name}` : 'fresh soil', r.x + 8, r.y + 16);
    ctx.fillText('empty — fallow +5 N', r.x + 8, r.y + 32);
  }
  // N / W mini readout
  ctx.fillStyle = '#f4ecd8';
  ctx.font = '11px monospace';
  ctx.fillText(`N ${bed.n}  W ${Math.round(bed.w)}`, r.x + 8, r.y + r.h - 12);
}

function drawHud(ctx, state) {
  const season = seasonFor(state.day);
  ctx.fillStyle = '#24351f';
  ctx.fillRect(L.HUD.x, L.HUD.y, L.HUD.w, L.HUD.h);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 22px monospace';
  ctx.fillText('WILLOWMERE', 14, 28);
  ctx.font = '12px monospace';
  ctx.fillStyle = '#c9d6b8';
  ctx.fillText('THE LIVING SOIL', 14, 46);
  ctx.font = 'bold 18px monospace';
  ctx.fillStyle = CREAM;
  ctx.fillText(`DAY ${state.day} / 28 — ${season.name.toUpperCase()}`, 250, 30);
  ctx.font = '13px monospace';
  ctx.fillStyle = season.color;
  ctx.fillText(`Festival crop: ${FAMILIES[season.festival].name} ×2`, 250, 50);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`◉ ${state.coins} coins`, 560, 30);
  ctx.fillText(`💧 well ${state.well}/${state.wellMax}`, 700, 30);
  ctx.fillText(`🫙 jars ${state.jars}`, 880, 30);
  ctx.font = '12px monospace';
  ctx.fillStyle = '#c9d6b8';
  const done = state.goals.filter((g) => g.done).length;
  ctx.fillText(`Festival goals ${done}/3`, 1010, 30);
  // threat warnings
  const warns = [];
  if (state.day === 3) warns.push('APHIDS LAND TODAY');
  if (state.day >= 15 && state.day < 17) warns.push(`FROST IN ${17 - state.day} DAYS`);
  if (season.id === 'summer') warns.push('DROUGHT — WELL 7');
  if (warns.length) {
    ctx.fillStyle = '#ff8a7a';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('⚠ ' + warns.join('  ·  '), 560, 50);
  }
}

function drawCalendar(ctx, state) {
  ctx.fillStyle = '#2e3d2a';
  ctx.fillRect(L.CAL.x, L.CAL.y, L.CAL.w, L.CAL.h);
  const cw = 1280 / 28;
  for (let d = 1; d <= 28; d++) {
    const s = seasonFor(d);
    ctx.fillStyle = s.color;
    ctx.globalAlpha = d === state.day ? 1 : 0.45;
    ctx.fillRect((d - 1) * cw + 1, L.CAL.y + 3, cw - 2, L.CAL.h - 6);
    ctx.globalAlpha = 1;
    if (d === 3 || d === 17) {
      ctx.fillStyle = '#ff5a4e';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(d === 3 ? 'A' : 'F', (d - 1) * cw + cw / 2 - 3, L.CAL.y + 19);
    }
    if (d === state.day) {
      ctx.strokeStyle = '#fff8c9';
      ctx.lineWidth = 2;
      ctx.strokeRect((d - 1) * cw + 1, L.CAL.y + 3, cw - 2, L.CAL.h - 6);
    }
  }
}

function drawLeft(ctx, state, ui) {
  ctx.fillStyle = '#24351f';
  ctx.fillRect(L.LEFT.x, L.LEFT.y, L.LEFT.w, L.LEFT.h);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 13px monospace';
  ctx.fillText('SEEDS', 12, L.LEFT.y + 20);
  let y = L.SEED_LIST.y;
  ctx.font = '12px monospace';
  for (const crop of Object.values(CROP_BY_ID)) {
    const n = state.seeds[crop.id] || 0;
    const chosen = ui.tool === 'seed' && ui.seedId === crop.id;
    if (chosen) {
      ctx.fillStyle = '#fff8c9';
      ctx.fillRect(8, y - 13, L.LEFT.w - 16, 17);
      ctx.fillStyle = INK;
    } else {
      ctx.fillStyle = n > 0 ? CREAM : '#7a8a72';
    }
    ctx.fillText(`${crop.name} ×${n}  (${crop.seed}c)`, 12, y);
    y += 19;
  }
  y += 8;
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 13px monospace';
  ctx.fillText('HARVEST', 12, y);
  y += 20;
  ctx.font = '12px monospace';
  let any = false;
  for (const crop of Object.values(CROP_BY_ID)) {
    const n = state.harvest[crop.id] || 0;
    if (!n) continue;
    any = true;
    ctx.fillStyle = CREAM;
    ctx.fillText(`${crop.name} ×${n}  sell ${sellPrice(state, crop.id)}c`, 12, y);
    y += 19;
  }
  if (!any) {
    ctx.fillStyle = '#7a8a72';
    ctx.fillText('nothing yet —', 12, y);
    ctx.fillText('plant something!', 12, y + 19);
  }
}

function drawRight(ctx, state, ui) {
  ctx.fillStyle = '#24351f';
  ctx.fillRect(L.RIGHT.x, L.RIGHT.y, L.RIGHT.w, L.RIGHT.h);
  const i = ui.selectedBed;
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 13px monospace';
  ctx.fillText(i >= 0 ? `BED ${i + 1}` : 'SELECT A BED', L.RIGHT.x + 12, L.RIGHT.y + 20);
  if (i < 0) {
    ctx.fillStyle = '#c9d6b8';
    ctx.font = '12px monospace';
    ctx.fillText('Click a bed to see', L.RIGHT.x + 12, L.RIGHT.y + 48);
    ctx.fillText('its soil, water and', L.RIGHT.x + 12, L.RIGHT.y + 66);
    ctx.fillText('rotation story.', L.RIGHT.x + 12, L.RIGHT.y + 84);
    ctx.fillText('Keys: 1–6 tools,', L.RIGHT.x + 12, L.RIGHT.y + 120);
    ctx.fillText('Space end day,', L.RIGHT.x + 12, L.RIGHT.y + 138);
    ctx.fillText('A almanac, M market.', L.RIGHT.x + 12, L.RIGHT.y + 156);
    return;
  }
  const bed = state.beds[i];
  let y = L.RIGHT.y + 48;
  bar(ctx, L.RIGHT.x + 12, y, 130, 12, bed.n / 100, '#7dc383', `N ${bed.n}`);
  y += 30;
  bar(ctx, L.RIGHT.x + 12, y, 130, 12, bed.w / 100, '#2f6fb2', `W ${Math.round(bed.w)}`);
  y += 30;
  bar(ctx, L.RIGHT.x + 12, y, 130, 12, bed.t / 100, '#d9a066', `Tilth ${bed.t}`);
  y += 34;
  ctx.fillStyle = CREAM;
  ctx.font = '12px monospace';
  ctx.fillText(bed.lastFamily ? `Last crop: ${FAMILIES[bed.lastFamily].name}` : 'Last crop: none (fresh)', L.RIGHT.x + 12, y);
  y += 20;
  if (bed.crop) {
    const crop = CROP_BY_ID[bed.crop.id];
    const stage = growthStage(crop, bed.grown);
    ctx.fillText(`${crop.name} — ${stage === 2 ? 'MATURE ✓' : `grows ${bed.grown}/${crop.days}d`}`, L.RIGHT.x + 12, y);
    y += 20;
    ctx.fillStyle = '#fff8c9';
    const rot = rotationMultiplier(bed, crop.id);
    ctx.fillText(`Rotation ×${rot} at harvest`, L.RIGHT.x + 12, y);
    y += 20;
    if (bed.infested) {
      ctx.fillStyle = '#ff8a7a';
      ctx.fillText('APHIDS: no growth, yield ×0.5', L.RIGHT.x + 12, y);
      y += 20;
      ctx.fillText('Ladybug (6) clears it — 15c', L.RIGHT.x + 12, y);
      y += 20;
    }
    if (bed.frosted) {
      ctx.fillStyle = '#9fc3e8';
      ctx.fillText('FROSTED ROW', L.RIGHT.x + 12, y);
      y += 20;
    }
  } else {
    ctx.fillText('Empty — fallow +5 N / night', L.RIGHT.x + 12, y);
    y += 20;
  }
  if (bed.mulched) {
    ctx.fillStyle = '#e8c53a';
    ctx.fillText('MULCHED — frost-proof', L.RIGHT.x + 12, y);
    y += 20;
  }
  const eta = frostEta(state.day, Math.floor(i / 4));
  if (eta >= 0 && eta <= 3) {
    ctx.fillStyle = '#9fc3e8';
    ctx.fillText(eta === 0 ? 'FROST HITS THIS ROW TODAY' : `Frost reaches this row in ${eta}d`, L.RIGHT.x + 12, y);
  }
}

function drawBar(ctx, state, ui) {
  ctx.fillStyle = '#24351f';
  ctx.fillRect(L.BAR.x, L.BAR.y, L.BAR.w, L.BAR.h);
  L.TOOLS.forEach((t, k) => {
    const r = L.toolRect(k);
    const active = ui.tool === t;
    ctx.fillStyle = active ? '#fff8c9' : '#3a4d33';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = active ? INK : CREAM;
    ctx.font = 'bold 12px monospace';
    ctx.fillText(L.TOOL_LABELS[t], r.x + 8, r.y + 22);
  });
  // End Day
  ctx.fillStyle = '#e8c53a';
  ctx.fillRect(L.END_DAY.x, L.END_DAY.y, L.END_DAY.w, L.END_DAY.h);
  ctx.fillStyle = INK;
  ctx.font = 'bold 14px monospace';
  ctx.fillText('END DAY ⏎', L.END_DAY.x + 22, L.END_DAY.y + 27);
  ctx.fillStyle = '#3a4d33';
  ctx.fillRect(L.BTN_ALMANAC.x, L.BTN_ALMANAC.y, L.BTN_ALMANAC.w, L.BTN_ALMANAC.h);
  ctx.fillRect(L.BTN_MARKET.x, L.BTN_MARKET.y, L.BTN_MARKET.w, L.BTN_MARKET.h);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 12px monospace';
  ctx.fillText('ALMANAC', L.BTN_ALMANAC.x + 8, L.BTN_ALMANAC.y + 26);
  ctx.fillText('MARKET', L.BTN_MARKET.x + 10, L.BTN_MARKET.y + 26);
  ctx.fillStyle = '#c9d6b8';
  ctx.font = '12px monospace';
  ctx.fillText('Click a bed, then a tool. Water is 1 well unit — spend it on growing, compost tea, or preserves.', 200, L.BAR.y + 66);
}

export function drawPlay(ctx, state, ui) {
  // background
  ctx.fillStyle = '#31472e';
  ctx.fillRect(0, 0, 1280, 800);
  drawHud(ctx, state);
  drawCalendar(ctx, state);
  drawLeft(ctx, state, ui);
  drawRight(ctx, state, ui);
  // frost front line across the garden
  const fr = frostRowFor(state.day);
  if (fr >= 0) {
    const y = L.GARDEN.y + fr * (L.BED_H + L.BED_GAP_Y) + L.BED_H / 2;
    ctx.strokeStyle = '#9fc3e8';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.moveTo(L.GARDEN.x - 8, y);
    ctx.lineTo(L.GARDEN.x + L.GARDEN.w + 8, y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#9fc3e8';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('❄ FROST FRONT — row ' + (fr + 1), L.GARDEN.x, y - 8);
  }
  for (let i = 0; i < 16; i++) drawBed(ctx, state, i, ui);
  // watering-can cursor
  if (ui.tool === 'water' && ui.mouse) {
    ctx.font = '26px monospace';
    ctx.fillText('💧', ui.mouse.x - 12, ui.mouse.y + 8);
  }
  drawBar(ctx, state, ui);
  // floating numbers
  const now = performance.now();
  for (const f of state.floats) {
    const age = (now - f.born) / 900;
    if (age >= 1) continue;
    ctx.globalAlpha = 1 - age;
    ctx.fillStyle = f.color;
    ctx.font = 'bold 15px monospace';
    ctx.fillText(f.text, f.x, f.y - age * 34);
  }
  ctx.globalAlpha = 1;
}
