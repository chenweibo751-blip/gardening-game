// game/src/ui/hud.js — Parchment and wood HUD: a framed top bar, the 28-day
// season calendar, the seed and harvest shelves, the selected-bed panel
// and the toolbelt with a drawn watering can. Serif type throughout.
import { seasonOf, dayInSeason, SEASON_COLORS, FESTIVAL_FAMILY } from '../state.js';
import { cropById, CROPS } from '../crops/catalog.js';
import { roundRect, bar } from '../render/scene.js';

export const SERIF = 'Georgia, "Times New Roman", serif';

export function parchment(ctx, x, y, w, h, r = 10) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#f4e8c8');
  g.addColorStop(1, '#e6d5a8');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(138,106,58,0.35)';
  ctx.lineWidth = 1;
  roundRect(ctx, x + 4, y + 4, w - 8, h - 8, r - 3);
  ctx.stroke();
}

export function woodBar(ctx, x, y, w, h) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#6b4a2c');
  g.addColorStop(0.5, '#54371f');
  g.addColorStop(1, '#452a16');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#2e1c0c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h - 1);
  ctx.lineTo(x + w, y + h - 1);
  ctx.stroke();
  // Wood grain.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const gy = y + 8 + i * 12;
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.bezierCurveTo(x + w * 0.3, gy + 3, x + w * 0.6, gy - 3, x + w, gy + 1);
    ctx.stroke();
  }
}

export function drawTopBar(ctx, state, w) {
  woodBar(ctx, 0, 0, w, 58);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f4e8c8';
  ctx.font = 'bold 24px ' + SERIF;
  ctx.fillText('WILLOWMERE', 16, 26);
  ctx.font = 'italic 12px ' + SERIF;
  ctx.fillStyle = '#d8c49a';
  ctx.fillText('the living soil', 16, 44);
  ctx.font = 'bold 17px ' + SERIF;
  ctx.fillStyle = '#ffe9a8';
  const season = seasonOf(state.day);
  ctx.fillText('DAY ' + state.day + ' / 28  —  ' + season.toUpperCase(), 250, 26);
  ctx.font = '13px ' + SERIF;
  ctx.fillStyle = '#e8dcc0';
  ctx.fillText('Festival crop: ' + FESTIVAL_FAMILY[season] + ' ×2', 250, 45);
  // Coins, well, jars, goals.
  ctx.textAlign = 'right';
  ctx.font = 'bold 17px ' + SERIF;
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(state.coins + ' coins', 700, 26);
  ctx.fillStyle = '#a8d8f0';
  ctx.fillText('well ' + state.well + ' / ' + state.wellMax, 830, 26);
  ctx.fillStyle = '#e8c88a';
  ctx.fillText('jars ' + state.jars, 940, 26);
  ctx.fillStyle = '#f4e8c8';
  const goalsDone = (state.goals.festivalHarvest >= 10 ? 1 : 0)
    + (state.beds.reduce((s, b) => s + b.n, 0) / 16 >= 60 ? 1 : 0)
    + (state.goals.jarsBrewed >= 5 ? 1 : 0);
  ctx.fillText('Festival goals ' + goalsDone + ' / 3', 1240, 26);
  ctx.font = '12px ' + SERIF;
  ctx.fillStyle = '#d8c49a';
  const warns = [];
  if (state.day <= state.aphidDay) warns.push('aphids land day 3');
  if (state.frostStartDay - state.day > 0 && state.frostStartDay - state.day <= 3) warns.push('frost in ' + (state.frostStartDay - state.day) + ' days');
  if (season === 'Summer') warns.push('DROUGHT — well halved');
  if (season === 'Winter') warns.push('winter — only hardy crops grow');
  ctx.fillText(warns.join('   ·   '), 1240, 45);
  ctx.textAlign = 'left';
}

export function drawCalendar(ctx, state, w) {
  const x0 = 8, y0 = 62, cw = (w - 16) / 28, ch = 26;
  for (let d = 1; d <= 28; d++) {
    const s = seasonOf(d);
    const x = x0 + (d - 1) * cw;
    ctx.fillStyle = SEASON_COLORS[s];
    ctx.globalAlpha = d === state.day ? 1 : 0.55;
    roundRect(ctx, x + 1, y0, cw - 2, ch, 4);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (d === state.day) {
      ctx.strokeStyle = '#ffe9a8';
      ctx.lineWidth = 2;
      roundRect(ctx, x + 1, y0, cw - 2, ch, 4);
      ctx.stroke();
    }
    // Threat marks: aphids day 3, frost from day 17.
    if (d === state.aphidDay || d === state.frostStartDay) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px ' + SERIF;
      ctx.textAlign = 'center';
      ctx.fillText(d === state.aphidDay ? '!' : '❄', x + cw / 2, y0 + 17);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = '10px ' + SERIF;
    ctx.textAlign = 'center';
    if (d !== state.aphidDay && d !== state.frostStartDay) ctx.fillText(String(d), x + cw / 2, y0 + 17);
  }
  ctx.textAlign = 'left';
  // Season names live in the top bar; the strip's colours show the seasons.
}

export function drawShelves(ctx, state) {
  parchment(ctx, 8, 108, 168, 556);
  ctx.fillStyle = '#5a4630';
  ctx.font = 'bold 15px ' + SERIF;
  ctx.fillText('SEEDS', 22, 132);
  ctx.font = '13px ' + SERIF;
  let y = 152;
  for (const crop of CROPS) {
    const n = state.seeds[crop.id] || 0;
    ctx.fillStyle = state.selectedCrop === crop.id ? '#8a2a1a' : '#4a3826';
    ctx.font = (state.selectedCrop === crop.id ? 'bold ' : '') + '13px ' + SERIF;
    ctx.fillText(crop.name + ' ×' + n, 22, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#8a6a3a';
    ctx.fillText(crop.seed + 'c', 162, y);
    ctx.textAlign = 'left';
    y += 19;
  }
  ctx.fillStyle = '#5a4630';
  ctx.font = 'bold 15px ' + SERIF;
  ctx.fillText('HARVEST', 22, y + 12);
  ctx.font = '13px ' + SERIF;
  y += 32;
  const ids = Object.keys(state.harvest).filter((id) => state.harvest[id] > 0);
  if (!ids.length) {
    ctx.fillStyle = '#8a6a3a';
    ctx.font = 'italic 12px ' + SERIF;
    ctx.fillText('Nothing yet —', 22, y);
    ctx.fillText('plant, water, wait.', 22, y + 16);
  }
  for (const id of ids) {
    const crop = cropById(id);
    ctx.fillStyle = '#4a3826';
    ctx.fillText(crop.name + ' ×' + state.harvest[id], 22, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#8a6a3a';
    ctx.fillText('sell ' + crop.sell + 'c', 162, y);
    ctx.textAlign = 'left';
    y += 19;
  }
  ctx.fillStyle = '#8a6a3a';
  ctx.font = 'italic 12px ' + SERIF;
  ctx.fillText('Water is 1 well unit —', 22, 612);
  ctx.fillText('spend it on growing,', 22, 628);
  ctx.fillText('compost tea, or preserves.', 22, 644);
}

export function drawBedPanel(ctx, state) {
  const bed = state.beds[state.selectedBed];
  parchment(ctx, 1016, 108, 256, 556);
  ctx.fillStyle = '#5a4630';
  ctx.font = 'bold 16px ' + SERIF;
  ctx.fillText('BED ' + (state.selectedBed + 1), 1032, 134);
  ctx.font = '13px ' + SERIF;
  const rows = [
    ['Nutrients', bed.n, '#9ed07a'],
    ['Moisture', bed.w, '#7fb8e0'],
    ['Tilth', bed.t, '#d8a86a'],
  ];
  let y = 158;
  for (const [label, v, color] of rows) {
    ctx.fillStyle = '#4a3826';
    ctx.fillText(label, 1032, y);
    bar(ctx, 1110, y - 9, 120, 9, v / 100, color);
    ctx.textAlign = 'right';
    ctx.fillText(String(Math.round(v)), 1256, y);
    ctx.textAlign = 'left';
    y += 24;
  }
  ctx.fillStyle = '#4a3826';
  ctx.font = '13px ' + SERIF;
  const crop = bed.crop ? cropById(bed.crop) : null;
  ctx.fillText('Last crop: ' + (bed.lastFamily || '—'), 1032, y + 6);
  ctx.fillText(crop ? crop.name + ' — grows ' + crop.days + 'd' : 'Empty bed', 1032, y + 26);
  if (crop) {
    const rot = bed.lastFamily === crop.family ? '×0.5 same family' : bed.lastFamily ? '×1.25 rotation' : 'first crop';
    ctx.fillStyle = bed.lastFamily === crop.family ? '#a03020' : '#4a7a2e';
    ctx.fillText('Rotation ' + rot + ' at harvest', 1032, y + 46);
  }
  if (bed.mulched) {
    ctx.fillStyle = '#8a6a3a';
    ctx.fillText('MULCHED — frost-proof', 1032, y + 66);
  }
  if (bed.aphids) {
    ctx.fillStyle = '#a03020';
    ctx.fillText('APHIDS — growth stopped', 1032, y + 86);
  }
  ctx.fillStyle = '#8a6a3a';
  ctx.font = 'italic 12px ' + SERIF;
  ctx.fillText('Every bed remembers', 1032, 600);
  ctx.fillText('what grew in it.', 1032, 616);
  ctx.fillText('Rotate families to', 1032, 632);
  ctx.fillText('keep the soil alive.', 1032, 648);
}

// The watering can, drawn by hand, following the cursor when water is picked.
export function drawWateringCan(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#7a8a92';
  ctx.strokeStyle = '#4a5a62';
  ctx.lineWidth = 2;
  // Body.
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.quadraticCurveTo(-20, 10, -10, 14);
  ctx.lineTo(12, 14);
  ctx.quadraticCurveTo(20, 6, 16, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Spout.
  ctx.beginPath();
  ctx.moveTo(14, -2);
  ctx.quadraticCurveTo(30, -8, 34, -16);
  ctx.lineTo(30, -20);
  ctx.quadraticCurveTo(24, -12, 12, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Rose head.
  ctx.beginPath();
  ctx.arc(33, -19, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#5a6a72';
  ctx.fill();
  // Handle.
  ctx.beginPath();
  ctx.arc(-6, -8, 10, Math.PI * 0.9, Math.PI * 1.9);
  ctx.strokeStyle = '#4a5a62';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Water drops.
  ctx.fillStyle = '#7fb8e0';
  ctx.beginPath();
  ctx.arc(36, -8, 2.2, 0, Math.PI * 2);
  ctx.arc(31, -2, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export const TOOLS = [
  { id: 'seed', key: '1', label: 'SEED' },
  { id: 'water', key: '2', label: 'WATER' },
  { id: 'harvest', key: '3', label: 'HARVEST' },
  { id: 'compost', key: '4', label: 'COMPOST' },
  { id: 'mulch', key: '5', label: 'MULCH' },
  { id: 'ladybug', key: '6', label: 'LADYBUG' },
];

export function drawToolbelt(ctx, state, w) {
  woodBar(ctx, 0, 700, w, 100);
  let x = 16;
  for (const tool of TOOLS) {
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? '#f4e8c8' : '#3a2412';
    roundRect(ctx, x, 714, 118, 56, 8);
    ctx.fill();
    ctx.strokeStyle = active ? '#8a6a3a' : '#6b4a2c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = active ? '#4a3826' : '#e8dcc0';
    ctx.font = 'bold 14px ' + SERIF;
    ctx.textAlign = 'center';
    ctx.fillText(tool.key + '  ' + tool.label, x + 59, 748);
    if (tool.id === 'water') drawWateringCan(ctx, x + 100, 736, 0.55);
    x += 126;
  }
  // End Day.
  ctx.fillStyle = '#e8b820';
  roundRect(ctx, 780, 714, 150, 56, 8);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#3a2412';
  ctx.font = 'bold 16px ' + SERIF;
  ctx.textAlign = 'center';
  ctx.fillText('END DAY  ⏎', 855, 748);
  // Almanac / Market.
  for (const [i, label] of ['ALMANAC', 'MARKET'].entries()) {
    const bx = 946 + i * 158;
    ctx.fillStyle = '#f4e8c8';
    roundRect(ctx, bx, 714, 146, 56, 8);
    ctx.fill();
    ctx.strokeStyle = '#8a6a3a';
    ctx.stroke();
    ctx.fillStyle = '#4a3826';
    ctx.font = 'bold 15px ' + SERIF;
    ctx.fillText(label, bx + 73, 748);
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = '#d8c49a';
  ctx.font = '12px ' + SERIF;
  ctx.fillText('Click a bed, then a tool.   Space ends the day.   A almanac.   M market.   Esc close.', 16, 790);
}
