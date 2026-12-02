// Market + Festival screens. The market is where every harvested unit
// becomes a decision: sell now, preserve for the Festival, or compost
// back into the soil. The Festival screen is the year's score breakdown.
import { CROPS, CROP_BY_ID, FAMILIES } from '../crops/catalog.js';
import { sellPrice, sellHarvest, brewPreserve, sellJar, buySeed } from '../market/economy.js';
import { goalProgress, finalScore } from '../market/festival.js';

const CREAM = '#f4ecd8';

// Button rects, exported for input hit-testing.
export const MARKET_ROWS = [];
export function marketRowRects() {
  return MARKET_ROWS;
}

export function drawMarket(ctx, state) {
  ctx.fillStyle = '#1d2b1f';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 26px monospace';
  ctx.fillText(`MARKET — DAY ${state.day} · ${state.coins} COINS · ${state.jars} JARS`, 40, 48);
  ctx.font = '13px monospace';
  ctx.fillStyle = '#c9d6b8';
  ctx.fillText('Esc to return · click SELL / BREW / BUY · every harvest is a choice: sell, preserve, or compost', 40, 72);
  MARKET_ROWS.length = 0;

  // ---- Sell / brew (left) ----
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 16px monospace';
  ctx.fillText('YOUR HARVEST', 40, 110);
  let y = 140;
  ctx.font = '13px monospace';
  let any = false;
  for (const crop of CROPS) {
    const n = state.harvest[crop.id] || 0;
    if (!n) continue;
    any = true;
    ctx.fillStyle = CREAM;
    ctx.fillText(`${crop.name} ×${n} — sell ${sellPrice(state, crop.id)}c each`, 40, y);
    const sellR = { x: 330, y: y - 16, w: 90, h: 22, action: { kind: 'sell', crop: crop.id } };
    const brewR = { x: 430, y: y - 16, w: 110, h: 22, action: { kind: 'brew', crop: crop.id } };
    ctx.fillStyle = '#e8c53a';
    ctx.fillRect(sellR.x, sellR.y, sellR.w, sellR.h);
    ctx.fillRect(brewR.x, brewR.y, brewR.w, brewR.h);
    ctx.fillStyle = '#2e3d2a';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('SELL ALL', sellR.x + 12, sellR.y + 15);
    ctx.fillText('BREW JAR (3)', brewR.x + 8, brewR.y + 15);
    ctx.font = '13px monospace';
    MARKET_ROWS.push(sellR, brewR);
    y += 32;
  }
  if (!any) {
    ctx.fillStyle = '#7a8a72';
    ctx.fillText('Nothing harvested yet — go plant something.', 40, y);
    y += 32;
  }
  y += 10;
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`PRESERVES — ${state.jars} jars`, 40, y);
  y += 28;
  ctx.font = '13px monospace';
  ctx.fillStyle = '#c9d6b8';
  ctx.fillText(`A jar sells for ${state.day >= 22 ? 24 : 12}c (${state.day >= 22 ? 'Festival week — double!' : '24c in Festival week, days 22–28'}).`, 40, y);
  y += 26;
  const jarR = { x: 40, y: y - 16, w: 130, h: 24, action: { kind: 'sellJar' } };
  if (state.jars > 0) {
    ctx.fillStyle = '#e8c53a';
    ctx.fillRect(jarR.x, jarR.y, jarR.w, jarR.h);
    ctx.fillStyle = '#2e3d2a';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('SELL 1 JAR', jarR.x + 16, jarR.y + 16);
    MARKET_ROWS.push(jarR);
  } else {
    ctx.fillStyle = '#7a8a72';
    ctx.fillText('No jars yet — brew 3 units of one crop.', 40, y);
  }

  // ---- Shop (right) ----
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 16px monospace';
  ctx.fillText('SEED SHOP', 700, 110);
  let sy = 140;
  ctx.font = '13px monospace';
  for (const crop of CROPS) {
    ctx.fillStyle = CREAM;
    ctx.fillText(`${crop.name} — ${crop.seed}c  (own ${state.seeds[crop.id] || 0})`, 700, sy);
    const buyR = { x: 1060, y: sy - 16, w: 70, h: 22, action: { kind: 'buy', crop: crop.id } };
    ctx.fillStyle = state.coins >= crop.seed ? '#7dc383' : '#555f52';
    ctx.fillRect(buyR.x, buyR.y, buyR.w, buyR.h);
    ctx.fillStyle = '#2e3d2a';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('BUY', buyR.x + 18, buyR.y + 15);
    ctx.font = '13px monospace';
    MARKET_ROWS.push(buyR);
    sy += 30;
  }
  sy += 12;
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 16px monospace';
  ctx.fillText('FESTIVAL GOALS — +500 EACH', 700, sy);
  sy += 28;
  ctx.font = '13px monospace';
  for (const g of state.goals) {
    ctx.fillStyle = g.done ? '#7dc383' : CREAM;
    ctx.fillText(`${g.done ? '✓' : '○'} ${g.text} — ${goalProgress(state, g)}`, 700, sy);
    sy += 26;
  }
}

export function marketClick(state, x, y) {
  for (const r of MARKET_ROWS) {
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
      const a = r.action;
      if (a.kind === 'sell') return { ok: sellHarvest(state, a.crop, 999) > 0, msg: 'sold' };
      if (a.kind === 'brew') return { ok: brewPreserve(state, a.crop), msg: 'brewed' };
      if (a.kind === 'sellJar') return { ok: sellJar(state) > 0, msg: 'sold jar' };
      if (a.kind === 'buy') return { ok: buySeed(state, a.crop), msg: 'bought' };
    }
  }
  return null;
}

export function drawFestival(ctx, state) {
  const score = finalScore(state);
  ctx.fillStyle = '#1d2b1f';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#e8c53a';
  ctx.font = 'bold 34px monospace';
  ctx.fillText('🎉 HARVEST FESTIVAL — DAY 28', 300, 120);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 22px monospace';
  ctx.fillText('The year is done. The soil remembers everything.', 330, 160);
  let y = 240;
  ctx.font = '18px monospace';
  for (const p of score.parts) {
    ctx.fillStyle = CREAM;
    ctx.fillText(p.label.padEnd(24, ' '), 420, y);
    ctx.fillText(String(p.value), 780, y);
    y += 40;
  }
  y += 10;
  ctx.fillStyle = '#e8c53a';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('TOTAL SCORE', 420, y);
  ctx.fillText(String(score.total), 780, y);
  y += 60;
  ctx.fillStyle = '#c9d6b8';
  ctx.font = '15px monospace';
  ctx.fillText(`Harvested ${state.stats.harvested} units · earned ${state.stats.earned} coins · brewed ${state.stats.jarsBrewed} jars · festival harvests ${state.stats.festivalHarvests}`, 300, y);
  y += 30;
  ctx.fillText(`Goals done: ${score.goalsDone}/3 · average soil N at the end: ${score.avgN}`, 300, y);
  y += 60;
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 18px monospace';
  ctx.fillText('Press R to plant another year', 470, y);
}
