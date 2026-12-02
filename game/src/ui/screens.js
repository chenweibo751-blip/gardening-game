// game/src/ui/screens.js — Menu, Almanac (soil report + seed codex),
// Market (sell / preserves / compost / shop) and the Festival end screen.
// All full-screen parchment system screens.
import { seasonOf, SEASON_COLORS } from '../state.js';
import { CROPS, cropById } from '../crops/catalog.js';
import { goalStatus, finalScore } from '../market/festival.js';
import { jarPriceFor } from '../market/economy.js';
import { parchment, SERIF } from './hud.js';
import { roundRect, bar } from '../render/scene.js';
import { drawPlant } from '../render/plants.js';

export function drawMenu(ctx, w, h, t) {
  // Painted cover: deep dusk sky, willow silhouette, the garden below.
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#2a3a5a');
  g.addColorStop(0.55, '#7a6a8a');
  g.addColorStop(1, '#c88a5a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.beginPath();
  ctx.arc(w * 0.78, 150, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#f2e0b8';
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.ellipse(300, 130, 90, 18, 0, 0, Math.PI * 2);
  ctx.ellipse(380, 145, 70, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  // Garden rows at the bottom.
  for (let r = 0; r < 3; r++) {
    ctx.fillStyle = r % 2 ? '#5a3d28' : '#6b4527';
    roundRect(ctx, 120, 560 + r * 62, w - 240, 48, 10);
    ctx.fill();
  }
  const demo = ['lettuce', 'carrot', 'tomato', 'pea', 'pumpkin', 'bean'];
  demo.forEach((id, i) => {
    drawPlant(ctx, id, 3, 220 + i * 170, 600 + (i % 3) * 62, 1.4, t);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4e8c8';
  ctx.font = 'bold 64px ' + SERIF;
  ctx.fillText('WILLOWMERE', w / 2, 300);
  ctx.font = 'italic 26px ' + SERIF;
  ctx.fillStyle = '#e8dcc0';
  ctx.fillText('— the living soil —', w / 2, 344);
  ctx.font = '17px ' + SERIF;
  ctx.fillStyle = '#f4e8c8';
  ctx.fillText('A 28-day gardening year. Every bed remembers what grew in it.', w / 2, 400);
  ctx.fillText('Water is scarce. Rotate your crops. Keep the soil alive.', w / 2, 428);
  ctx.fillStyle = '#e8b820';
  roundRect(ctx, w / 2 - 130, 470, 260, 54, 10);
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.font = 'bold 20px ' + SERIF;
  ctx.fillText('BEGIN THE YEAR', w / 2, 504);
  ctx.textAlign = 'left';
}

export function drawAlmanac(ctx, state, w, h) {
  ctx.fillStyle = 'rgba(20,14,8,0.55)';
  ctx.fillRect(0, 0, w, h);
  parchment(ctx, 60, 40, w - 120, h - 80);
  ctx.fillStyle = '#5a4630';
  ctx.font = 'bold 26px ' + SERIF;
  ctx.fillText('ALMANAC — SOIL REPORT & SEED CODEX', 90, 84);
  ctx.font = 'italic 14px ' + SERIF;
  ctx.fillStyle = '#8a6a3a';
  ctx.fillText('Esc to return  ·  every bed remembers what grew in it', 90, 106);
  // Soil report table.
  ctx.fillStyle = '#5a4630';
  ctx.font = 'bold 16px ' + SERIF;
  ctx.fillText('SOIL REPORT — 16 BEDS', 90, 140);
  ctx.font = '13px ' + SERIF;
  const avg = Math.round(state.beds.reduce((s, b) => s + b.n, 0) / 16);
  ctx.fillText('Average N: ' + avg + ' / 100    (festival goal: 60+)', 90, 162);
  const headers = ['BED', 'CROP', 'N', 'W', 'TILTH', 'LAST FAMILY', 'STATUS'];
  const xs = [90, 150, 260, 340, 420, 500, 620];
  ctx.fillStyle = '#8a6a3a';
  headers.forEach((hh, i) => ctx.fillText(hh, xs[i], 186));
  state.beds.forEach((bed, i) => {
    const y = 208 + i * 24;
    ctx.fillStyle = '#4a3826';
    ctx.fillText('#' + String(i + 1).padStart(2, '0'), xs[0], y);
    ctx.fillText(bed.crop ? cropById(bed.crop).name : '—', xs[1], y);
    bar(ctx, xs[2], y - 9, 60, 8, bed.n / 100, '#9ed07a');
    bar(ctx, xs[3], y - 9, 60, 8, bed.w / 100, '#7fb8e0');
    bar(ctx, xs[4], y - 9, 60, 8, bed.t / 100, '#d8a86a');
    ctx.fillText(String(Math.round(bed.n)), xs[2] + 66, y);
    ctx.fillText(bed.lastFamily || '—', xs[5], y);
    ctx.fillStyle = bed.aphids ? '#a03020' : bed.mulched ? '#8a6a3a' : '#4a7a2e';
    ctx.fillText(bed.aphids ? 'APHIDS' : bed.mulched ? 'MULCHED' : '', xs[6], y);
  });
  // Seed codex.
  ctx.fillStyle = '#5a4630';
  ctx.font = 'bold 16px ' + SERIF;
  ctx.fillText('SEED CODEX — 12 CROPS, 4 FAMILIES', 760, 140);
  ctx.font = '13px ' + SERIF;
  ctx.fillText('Leaf eats 10 N · Root 15 N · Fruit 25 N · Legume GIVES 10 N', 760, 162);
  ctx.fillText('Rotation: different ×1.25 · same ×0.5 + blight risk', 760, 182);
  let y = 208;
  for (const crop of CROPS) {
    ctx.fillStyle = '#4a3826';
    ctx.fillText(crop.name + ' ' + crop.family.toLowerCase() + ' · ' + crop.days + 'd · ' + crop.seed + 'c · y' + crop.yield + ' · ' + crop.sell + 'c · ' + crop.season + ' ×2' + (crop.hardy ? ' · HARDY' : ''), 760, y);
    drawPlant(ctx, crop.id, 2, 1180, y + 4, 0.45, 0);
    y += 24;
  }
  ctx.fillStyle = '#8a6a3a';
  ctx.font = '13px ' + SERIF;
  ctx.fillText('WATER: 1 well unit = water a bed, or compost tea (+15 N),', 760, y + 16);
  ctx.fillText('or preserves (3 units → 1 jar, 12c, 24c in Festival week).', 760, y + 36);
  ctx.fillText('COMPOST: 3 units → +30 N on any bed. FALLOW: +5 N / night.', 760, y + 56);
}

export function drawMarket(ctx, state, w, h) {
  ctx.fillStyle = 'rgba(20,14,8,0.55)';
  ctx.fillRect(0, 0, w, h);
  parchment(ctx, 60, 40, w - 120, h - 80);
  ctx.fillStyle = '#5a4630';
  ctx.font = 'bold 26px ' + SERIF;
  ctx.fillText('MARKET — SELL, PRESERVE & SHOP', 90, 84);
  ctx.font = 'italic 14px ' + SERIF;
  ctx.fillStyle = '#8a6a3a';
  ctx.fillText('Esc to return  ·  ' + state.coins + ' coins  ·  ' + state.jars + ' jars (sell ' + jarPriceFor(state.day) + 'c each)', 90, 106);
  // Harvest to sell.
  ctx.fillStyle = '#5a4630';
  ctx.font = 'bold 16px ' + SERIF;
  ctx.fillText('HARVEST — click to sell one', 90, 150);
  ctx.font = '14px ' + SERIF;
  let y = 178;
  const ids = Object.keys(state.harvest).filter((id) => state.harvest[id] > 0);
  if (!ids.length) {
    ctx.fillStyle = '#8a6a3a';
    ctx.font = 'italic 13px ' + SERIF;
    ctx.fillText('Nothing harvested yet.', 90, y);
  }
  for (const id of ids) {
    const crop = cropById(id);
    const fest = crop.family === { Spring: 'Leaf', Summer: 'Fruit', Autumn: 'Root', Winter: 'Legume' }[seasonOf(state.day)];
    ctx.fillStyle = '#4a3826';
    ctx.fillText(crop.name + ' ×' + state.harvest[id] + '  —  ' + (fest ? crop.sell * 2 : crop.sell) + 'c each' + (fest ? '  (festival ×2)' : ''), 90, y);
    y += 26;
  }
  // Preserves.
  y += 16;
  ctx.fillStyle = '#5a4630';
  ctx.font = 'bold 16px ' + SERIF;
  ctx.fillText('PRESERVES — 3 units → 1 jar', 90, y);
  ctx.font = '14px ' + SERIF;
  ctx.fillStyle = '#4a3826';
  ctx.fillText('Jars brewed: ' + state.goals.jarsBrewed + ' / 5  (festival goal)', 90, y + 26);
  ctx.fillText('Press P to brew a jar from 3 harvested units.', 90, y + 50);
  // Shop.
  y += 110;
  ctx.fillStyle = '#5a4630';
  ctx.font = 'bold 16px ' + SERIF;
  ctx.fillText('SHOP — seeds, ladybugs, mulch', 90, y);
  ctx.font = '14px ' + SERIF;
  y += 26;
  ctx.fillStyle = '#4a3826';
  ctx.fillText('Seeds: buy with coins (price on the seed shelf).', 90, y);
  ctx.fillText('Ladybug 15c — clears aphids on the selected bed.', 90, y + 24);
  ctx.fillText('Straw mulch 5c — shields the selected bed from frost.', 90, y + 48);
  // A shelf of preserve jars, drawn by hand.
  ctx.fillStyle = '#5a4630';
  ctx.font = 'bold 16px ' + SERIF;
  ctx.fillText('THE PRESERVE SHELF', 90, 540);
  const jarColors = ['#c46a3a', '#d89a3a', '#a05a7a', '#7fae62', '#e08030'];
  for (let i = 0; i < 5; i++) {
    const jx = 110 + i * 96;
    const jy = 648;
    const g = ctx.createLinearGradient(jx, jy - 62, jx, jy);
    g.addColorStop(0, jarColors[i]);
    g.addColorStop(1, '#6a3a1a');
    ctx.fillStyle = g;
    roundRect(ctx, jx, jy - 62, 52, 62, 10);
    ctx.fill();
    ctx.fillStyle = '#d8c49a';
    ctx.fillRect(jx + 4, jy - 72, 44, 12);
    ctx.fillStyle = '#f4e8c8';
    ctx.fillRect(jx + 4, jy - 44, 44, 22);
    ctx.fillStyle = '#5a4630';
    ctx.font = 'bold 9px ' + SERIF;
    ctx.textAlign = 'center';
    ctx.fillText(['TOMATO', 'PEACH', 'BEET', 'PEA', 'PUMPKIN'][i], jx + 26, jy - 28);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(jx + 14, jy - 48, 5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#8a6a3a';
  ctx.font = 'italic 13px ' + SERIF;
  ctx.fillText('Jars keep all winter — brew in summer, sell in winter for double.', 90, 690);
  // Festival goals.
  ctx.fillStyle = '#5a4630';
  ctx.font = 'bold 16px ' + SERIF;
  ctx.fillText('FESTIVAL GOALS — +500 each', 760, 150);
  ctx.font = '14px ' + SERIF;
  let gy = 178;
  for (const goal of goalStatus(state)) {
    ctx.fillStyle = goal.done ? '#4a7a2e' : '#4a3826';
    ctx.fillText((goal.done ? '✓ ' : '○ ') + goal.text + '  —  ' + goal.progress, 760, gy);
    gy += 26;
  }
  ctx.fillStyle = '#8a6a3a';
  ctx.font = 'italic 13px ' + SERIF;
  ctx.fillText('Final score on day 28 = coins + jars × 12', 760, gy + 20);
  ctx.fillText('+ average soil N × 5 + goals × 500.', 760, gy + 42);
}

export function drawFestival(ctx, state, w, h, t) {
  const score = finalScore(state);
  ctx.fillStyle = 'rgba(20,14,8,0.6)';
  ctx.fillRect(0, 0, w, h);
  parchment(ctx, 240, 90, w - 480, h - 180);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5a4630';
  ctx.font = 'bold 30px ' + SERIF;
  ctx.fillText('THE HARVEST FESTIVAL', w / 2, 150);
  ctx.font = 'italic 15px ' + SERIF;
  ctx.fillStyle = '#8a6a3a';
  ctx.fillText('28 days of soil, water and weather — the year is done.', w / 2, 178);
  ctx.textAlign = 'left';
  ctx.font = '17px ' + SERIF;
  const rows = [
    ['Coins in hand', score.coins + 'c'],
    ['Jars × 12', score.jars + ' jars  →  +' + score.jarBonus],
    ['Average soil N × 5', score.avgN + ' N  →  +' + score.soilBonus],
    ['Festival goals × 500', score.goals + ' / 3  →  +' + score.goalBonus],
  ];
  let y = 230;
  for (const [label, val] of rows) {
    ctx.fillStyle = '#4a3826';
    ctx.fillText(label, 320, y);
    ctx.textAlign = 'right';
    ctx.fillText(val, 960, y);
    ctx.textAlign = 'left';
    y += 36;
  }
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(320, y);
  ctx.lineTo(960, y);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5a4630';
  ctx.font = 'bold 30px ' + SERIF;
  ctx.fillText('FINAL SCORE  ' + score.total, w / 2, y + 48);
  ctx.font = 'italic 15px ' + SERIF;
  ctx.fillStyle = '#8a6a3a';
  const verdict = score.total >= 2000 ? 'A legendary year — the soil remembers you kindly.'
    : score.total >= 1200 ? 'A fine harvest. The garden will miss you.'
    : 'A lean year. The soil is patient — try again.';
  ctx.fillText(verdict, w / 2, y + 78);
  ctx.fillStyle = '#e8b820';
  roundRect(ctx, w / 2 - 110, y + 100, 220, 50, 10);
  ctx.fill();
  ctx.fillStyle = '#3a2412';
  ctx.font = 'bold 18px ' + SERIF;
  ctx.fillText('PLAY AGAIN  (R)', w / 2, y + 132);
  ctx.textAlign = 'left';
}
