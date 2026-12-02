// game/src/main.js — Boot, game loop, input and screen routing.
// Willowmere Garden v3: the living soil, painted.
import { newGame, seasonOf } from './state.js';
import { cropById, CROPS } from './crops/catalog.js';
import { plant, harvest, water, compost, brewTea } from './soil/nutrients.js';
import { spendWell, makePreserves } from './soil/water.js';
import { endDay } from './seasons/calendar.js';
import { clearAphids } from './seasons/pests.js';
import { mulch } from './seasons/frost.js';
import { buySeed, sellHarvest, sellJar } from './market/economy.js';
import { drawSky, drawTreeline, drawWillowFringe, drawLake, drawBed, bedRect, drawVignette } from './render/scene.js';
import { makeParticles, drawParticles, weatherKind } from './render/particles.js';
import { drawTopBar, drawCalendar, drawShelves, drawBedPanel, drawToolbelt, drawWateringCan, TOOLS } from './ui/hud.js';
import { drawMenu, drawAlmanac, drawMarket, drawFestival } from './ui/screens.js';

const W = 1280, H = 800;
const BED_AREA = { x: 184, y: 132, bw: 200, bh: 118, gap: 8 };
const LIGHTS = ['morning', 'noon', 'golden', 'dusk'];

let state = newGame();
let screen = 'menu'; // menu | play | almanac | market | festival
let lightIndex = 1; // noon
let mouse = { x: -1, y: -1 };
let floats = []; // floating +numbers
let toast = '';
let toastUntil = 0;
let particles = makeParticles(20261202, 46, W, H);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function say(msg) {
  toast = msg;
  toastUntil = performance.now() + 2400;
}
function floatText(x, y, text, color) {
  floats.push({ x, y, text, color, born: performance.now() });
}

function bedAt(mx, my) {
  for (let i = 0; i < 16; i++) {
    const r = bedRect(i, BED_AREA);
    if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) return i;
  }
  return -1;
}

function useToolOnBed(i) {
  const bed = state.beds[i];
  const r = bedRect(i, BED_AREA);
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  if (state.tool === 'seed') {
    const crop = cropById(state.selectedCrop);
    const res = plant(state, bed, crop);
    if (res.ok) { floatText(cx, cy, crop.name + ' planted', '#cfe8a0'); }
    else say(res.why || 'cannot plant');
  } else if (state.tool === 'water') {
    if (!spendWell(state)) { say('the well is dry — end the day'); return; }
    const res = water(bed);
    floatText(cx, cy, res.leached ? '−10 N leached!' : '+40 W', res.leached ? '#e08060' : '#a8d8f0');
  } else if (state.tool === 'harvest') {
    const res = harvest(state, bed);
    if (res.ok) floatText(cx, cy, '+' + res.amount + ' ' + res.crop.name, '#ffe9a8');
    else say(res.why || 'cannot harvest');
  } else if (state.tool === 'compost') {
    const res = compost(state, bed);
    if (res.ok) floatText(cx, cy, '+30 N compost', '#9ed07a');
    else say(res.why || 'need 3 harvested units');
  } else if (state.tool === 'mulch') {
    const res = mulch(state, i);
    if (res.ok) floatText(cx, cy, 'mulched', '#e8c88a');
    else say(res.why || 'need 5 coins or 2 units');
  } else if (state.tool === 'ladybug') {
    const res = clearAphids(state, i);
    if (res.ok) floatText(cx, cy, 'aphids cleared', '#ff9a80');
    else say(res.why || 'no aphids here');
  }
}

function doEndDay() {
  const res = endDay(state);
  lightIndex = (lightIndex + 1) % LIGHTS.length;
  if (res.over) { screen = 'festival'; return; }
  for (const ev of res.events || []) {
    if (ev.type === 'aphids') say('APHIDS landed on bed ' + (ev.bed + 1) + ' — spreads tomorrow');
    if (ev.type === 'frost') say('FROST killed ' + ev.beds.length + ' unprotected crop(s)');
  }
}

function onClick(mx, my) {
  if (screen === 'menu') { screen = 'play'; return; }
  if (screen === 'festival') { state = newGame(); screen = 'play'; return; }
  if (screen === 'almanac' || screen === 'market') {
    if (screen === 'market') {
      // Click a harvest row to sell one unit.
      const ids = Object.keys(state.harvest).filter((id) => state.harvest[id] > 0);
      let y = 178;
      for (const id of ids) {
        if (my >= y - 14 && my <= y + 6 && mx >= 90 && mx <= 700) {
          const res = sellHarvest(state, id, 1);
          if (res.ok) say('sold 1 ' + cropById(id).name + ' for ' + res.earned + 'c');
          return;
        }
        y += 26;
      }
    }
    screen = 'play';
    return;
  }
  // Play screen.
  const bed = bedAt(mx, my);
  if (bed >= 0) { state.selectedBed = bed; useToolOnBed(bed); return; }
  // Toolbelt.
  let x = 16;
  for (const tool of TOOLS) {
    if (mx >= x && mx <= x + 118 && my >= 714 && my <= 770) { state.tool = tool.id; return; }
    x += 126;
  }
  if (mx >= 780 && mx <= 930 && my >= 714 && my <= 770) { doEndDay(); return; }
  if (mx >= 946 && mx <= 1092 && my >= 714 && my <= 770) { screen = 'almanac'; return; }
  if (mx >= 1104 && mx <= 1250 && my >= 714 && my <= 770) { screen = 'market'; return; }
  // Seed shelf: click a seed to select it.
  if (mx >= 8 && mx <= 176 && my >= 140 && my <= 152 + CROPS.length * 19) {
    const idx = Math.floor((my - 152) / 19);
    if (idx >= 0 && idx < CROPS.length) {
      state.selectedCrop = CROPS[idx].id;
      state.tool = 'seed';
    }
  }
}

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  onClick((e.clientX - rect.left) * (W / rect.width), (e.clientY - rect.top) * (H / rect.height));
});
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - rect.left) * (W / rect.width);
  mouse.y = (e.clientY - rect.top) * (H / rect.height);
});

document.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'escape') { if (screen !== 'play' && screen !== 'menu') screen = 'play'; return; }
  if (screen === 'menu' && (k === 'enter' || k === ' ')) { screen = 'play'; return; }
  if (screen === 'festival' && k === 'r') { state = newGame(); screen = 'play'; return; }
  if (screen !== 'play') return;
  if (k === ' ') { e.preventDefault(); doEndDay(); return; }
  if (k === 'a') { screen = 'almanac'; return; }
  if (k === 'm') { screen = 'market'; return; }
  if (k === 'p') {
    if (!spendWell(state)) { say('the well is dry — end the day'); return; }
    const res = makePreserves(state);
    if (res.ok) say('brewed 1 jar of preserves');
    else { state.well += 1; say(res.why || 'need 3 harvested units'); }
    return;
  }
  const tool = TOOLS.find((t) => t.key === k);
  if (tool) state.tool = tool.id;
});

function draw(now) {
  const season = seasonOf(state.day);
  const light = LIGHTS[lightIndex];
  if (screen === 'menu') { drawMenu(ctx, W, H, now); drawVignette(ctx, W, H); return; }
  // Painted world behind everything.
  drawSky(ctx, season, light, now, W, 700);
  drawTreeline(ctx, season, W, 132);
  drawLake(ctx, season, now, 184, 636, 830, 60);
  // Beds.
  for (let i = 0; i < 16; i++) {
    drawBed(ctx, state, i, bedRect(i, BED_AREA), now, i === state.selectedBed);
  }
  // Willow foliage hanging over the top of the garden.
  drawWillowFringe(ctx, now, 660, 56);
  // Atmosphere.
  const kind = weatherKind(season, light);
  drawParticles(ctx, kind, particles, now, W, H);
  // Light tint + vignette.
  const tint = { morning: 'rgba(255,236,180,0.08)', noon: 'rgba(0,0,0,0)', golden: 'rgba(255,170,90,0.12)', dusk: 'rgba(40,50,110,0.30)' }[light];
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, W, 700);
  drawVignette(ctx, W, H);
  // HUD.
  drawTopBar(ctx, state, W);
  drawCalendar(ctx, state, W);
  drawShelves(ctx, state);
  drawBedPanel(ctx, state);
  drawToolbelt(ctx, state, W);
  // Watering can follows the cursor.
  if (state.tool === 'water' && mouse.x >= 0) {
    drawWateringCan(ctx, mouse.x, mouse.y - 6, 0.9);
  }
  // Floating numbers.
  floats = floats.filter((f) => now - f.born < 1400);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  for (const f of floats) {
    ctx.globalAlpha = 1 - (now - f.born) / 1400;
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - (now - f.born) * 0.03);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  // Toast.
  if (now < toastUntil) {
    ctx.fillStyle = 'rgba(30,20,10,0.85)';
    const tw = ctx.measureText(toast).width + 28;
    ctx.beginPath();
    ctx.roundRect((W - tw) / 2, 664, tw, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(toast, W / 2, 684);
    ctx.textAlign = 'left';
  }
  if (screen === 'almanac') drawAlmanac(ctx, state, W, H);
  if (screen === 'market') drawMarket(ctx, state, W, H);
  if (screen === 'festival') drawFestival(ctx, state, W, H, now);
}

function loop(now) {
  draw(now);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// ---- Debug hooks for tests / screenshots (not part of play) ----
window.__garden = {
  get state() { return state; },
  set state(s) { state = s; },
  get screen() { return screen; },
  set screen(s) { screen = s; },
  setLight(i) { lightIndex = i; },
  newGame,
  plantDemo() {
    // A lively mid-summer garden for the cover shot: beds at all stages.
    state = newGame();
    state.day = 10;
    state.coins = 124;
    state.jars = 2;
    state.well = 3; state.wellMax = 7;
    state.goals.festivalHarvest = 4;
    const demo = [
      ['lettuce', 3], ['tomato', 2], ['carrot', 3], ['pumpkin', 2],
      ['pea', 2], ['cabbage', 3], ['pepper', 2], ['bean', 1],
      ['beet', 3], ['kale', 3], ['lentil', 2], ['turnip', 3],
      ['tomato', 3], ['lettuce', 1], ['carrot', 2], ['pumpkin', 1],
    ];
    demo.forEach(([id, stage], i) => {
      const bed = state.beds[i];
      bed.crop = id; bed.stage = stage; bed.age = cropById(id).days * stage / 3;
      bed.lastFamily = ['Leaf', 'Root', 'Fruit', 'Legume'][i % 4];
    });
    state.beds[1].aphids = true;
    state.beds[5].mulched = true;
    state.beds[5].aphids = false;
    state.harvest = { lettuce: 4, carrot: 6, tomato: 3 };
    screen = 'play';
    lightIndex = 2; // golden hour
  },
  plantEndgame() {
    // A finished winter year for the festival shot.
    state = newGame();
    state.day = 28;
    state.coins = 486;
    state.jars = 6;
    state.well = 8; state.wellMax = 8;
    state.goals.festivalHarvest = 12;
    state.goals.jarsBrewed = 6;
    state.beds.forEach((b, i) => { b.n = 55 + (i * 3) % 30; b.w = 30 + (i * 7) % 40; });
    state.over = true;
    screen = 'festival';
    lightIndex = 3; // dusk
  },
};
