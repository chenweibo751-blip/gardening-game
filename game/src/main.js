// Willowmere Garden v2 — boot, game loop, day advance and the debug API
// the screenshot script drives (window.__garden).
import { CROP_BY_ID } from './crops/catalog.js';
import { createBeds, overnightBeds } from './crops/beds.js';
import { wellBudget } from './soil/water.js';
import { festivalFamily, seasonFor, YEAR_DAYS } from './seasons/calendar.js';
import { applyFrost } from './seasons/frost.js';
import { spawnAphids, spreadAphids, APHID_START_DAY } from './seasons/pests.js';
import { makeGoals, checkGoals } from './market/festival.js';
import { makeRng } from './util/rng.js';
import { drawPlay } from './render/garden.js';
import { drawAlmanac } from './ui/almanac.js';
import { drawMarket, drawFestival } from './ui/market.js';
import { attachInput } from './ui/input.js';
import { blip, toggleMute } from './audio/synth.js';

export function createState(seed = 20261202) {
  const rng = makeRng(seed);
  const state = {
    day: 1,
    coins: 40,
    jars: 0,
    well: wellBudget(1),
    wellMax: wellBudget(1),
    seeds: { lettuce: 3, carrot: 2, pea: 2, tomato: 1 },
    harvest: {},
    beds: createBeds(),
    goals: makeGoals(),
    festivalFamily: festivalFamily(1),
    stats: { harvested: 0, festivalHarvests: 0, jarsBrewed: 0, earned: 0 },
    floats: [],
    log: [],
    rng,
    over: false,
  };
  return state;
}

function addFloat(state, x, y, text, color) {
  state.floats.push({ x, y, text, color: color || '#fff8c9', born: performance.now() });
  if (state.floats.length > 24) state.floats.shift();
}

function say(state, msg) {
  state.log.push(msg);
  if (state.log.length > 5) state.log.shift();
}

// Advance one day: the overnight step, then the new day's threats.
export function endDay(state) {
  if (state.over) return;
  state.day += 1;
  if (state.day > YEAR_DAYS) {
    state.over = true;
    checkGoals(state);
    blip('day');
    return;
  }
  state.wellMax = wellBudget(state.day);
  state.well = state.wellMax;
  state.festivalFamily = festivalFamily(state.day);
  overnightBeds(state);
  // Aphids land on day 3, then spread one bed a day.
  if (state.day === APHID_START_DAY) {
    const idx = spawnAphids(state, state.rng);
    say(state, `Aphids landed on bed ${idx + 1} — they spread tomorrow`);
  } else if (state.day > APHID_START_DAY) {
    const hit = spreadAphids(state, state.rng);
    if (hit.length) say(state, `Aphids spread to bed ${hit[0] + 1}`);
  }
  // Frost kills unprotected crops in the frosted row.
  const killed = applyFrost(state);
  for (const k of killed) {
    const r = Math.floor(k.bed / 4);
    const c = k.bed % 4;
    addFloat(state, 200 + c * 210 + 95, 104 + r * 148 + 66, `FROST KILLED ${CROP_BY_ID[k.crop].name.toUpperCase()}`, '#9fc3e8');
    say(state, `Frost killed the ${CROP_BY_ID[k.crop].name} in bed ${k.bed + 1}`);
  }
  checkGoals(state);
  blip('day');
}

// ---- menu screen ----
function drawMenu(ctx) {
  ctx.fillStyle = '#1d2b1f';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#e8c53a';
  ctx.font = 'bold 52px monospace';
  ctx.fillText('WILLOWMERE GARDEN', 300, 220);
  ctx.fillStyle = '#f4ecd8';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('— THE LIVING SOIL —', 480, 270);
  ctx.font = '17px monospace';
  ctx.fillStyle = '#c9d6b8';
  const lines = [
    '28 days. 4 seasons. 16 beds that remember everything.',
    'Soil has memory: rotate families or yields collapse.',
    'One well a day: water, compost tea, or preserves — choose.',
    'Aphids spread. Frost advances. The Festival pays the patient.',
    '',
    'Click to plant · 1–6 tools · Space ends the day · A almanac · M market',
  ];
  lines.forEach((l, i) => ctx.fillText(l, 330, 340 + i * 32));
  ctx.fillStyle = '#fff8c9';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('CLICK TO START', 540, 600);
}

// ---- screenshot scenarios (deterministic states for the dossier) ----
function scenarioCover(state) {
  state.day = 10;
  state.coins = 124;
  state.jars = 2;
  state.well = 3;
  state.wellMax = 7;
  state.festivalFamily = 'fruit';
  state.seeds = { lettuce: 2, cabbage: 1, kale: 1, carrot: 3, turnip: 1, beet: 2, tomato: 2, pumpkin: 1, pepper: 2, pea: 3, bean: 1, lentil: 2 };
  state.harvest = { lettuce: 4, carrot: 6, tomato: 3 };
  const plant = (i, id, grown, n, w) => {
    const b = state.beds[i];
    b.crop = { id, plantedDay: state.day - grown };
    b.grown = grown;
    b.n = n;
    b.w = w;
    b.lastFamily = i % 3 === 0 ? 'leaf' : i % 3 === 1 ? 'root' : 'fruit';
  };
  plant(0, 'lettuce', 2, 82, 70);
  plant(1, 'tomato', 4, 61, 55);
  plant(2, 'carrot', 3, 74, 80);
  plant(3, 'pumpkin', 5, 48, 40);
  plant(4, 'pea', 2, 90, 65);
  plant(5, 'cabbage', 4, 66, 50);
  plant(6, 'pepper', 3, 58, 45);
  plant(7, 'bean', 1, 77, 60);
  plant(8, 'beet', 4, 52, 35);
  plant(9, 'kale', 5, 70, 55);
  plant(10, 'lentil', 2, 85, 75);
  plant(11, 'turnip', 3, 63, 48);
  plant(12, 'tomato', 5, 44, 30);
  plant(13, 'lettuce', 1, 79, 68);
  plant(14, 'carrot', 2, 71, 52);
  plant(15, 'pumpkin', 2, 55, 42);
  state.beds[5].infested = true;
  state.beds[1].mulched = true;
  state.stats.harvested = 18;
  state.stats.festivalHarvests = 6;
  state.stats.jarsBrewed = 2;
  state.stats.earned = 86;
}

function scenarioAlmanac(state) {
  scenarioCover(state);
  state.day = 17;
  state.well = 6;
  state.wellMax = 10;
  state.festivalFamily = 'root';
}

function scenarioMarket(state) {
  scenarioCover(state);
  state.day = 20;
  state.coins = 210;
  state.jars = 3;
  state.harvest = { lettuce: 8, carrot: 9, tomato: 6, pumpkin: 5, pea: 4, bean: 3 };
  state.stats.jarsBrewed = 3;
  state.stats.earned = 164;
}

function scenarioFestival(state) {
  scenarioCover(state);
  state.day = 28;
  state.coins = 342;
  state.jars = 5;
  state.stats.harvested = 64;
  state.stats.festivalHarvests = 14;
  state.stats.jarsBrewed = 5;
  state.stats.earned = 312;
  state.goals[0].done = true;
  state.goals[2].done = true;
  state.over = true;
}

const SCENARIOS = { cover: scenarioCover, almanac: scenarioAlmanac, market: scenarioMarket, festival: scenarioFestival };

// ---- boot ----
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let state = createState();
const ui = {
  screen: 'menu',
  tool: 'seed',
  seedId: 'lettuce',
  selectedBed: -1,
  mouse: null,
};

const actions = {
  endDay: () => {
    endDay(state);
    if (state.over) ui.screen = 'festival';
  },
  restart: () => {
    state = createState();
    ui.screen = 'play';
    ui.selectedBed = -1;
  },
  addFloat: (x, y, text, color) => addFloat(state, x, y, text, color),
  toggleMute: () => toggleMute(),
};

attachInput(canvas, state, ui, actions);

function frame() {
  if (ui.screen === 'menu') drawMenu(ctx);
  else if (ui.screen === 'almanac') drawAlmanac(ctx, state);
  else if (ui.screen === 'market') drawMarket(ctx, state);
  else if (ui.screen === 'festival') drawFestival(ctx, state);
  else drawPlay(ctx, state, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__garden = {
  get state() { return state; },
  get ui() { return ui; },
  endDay: () => actions.endDay(),
  setScreen: (s) => { ui.screen = s; },
  setScenario: (name) => {
    state = createState();
    SCENARIOS[name](state);
    ui.screen = name === 'cover' ? 'play' : name;
    ui.selectedBed = 1;
  },
  season: () => seasonFor(state.day),
};
