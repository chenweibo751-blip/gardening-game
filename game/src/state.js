// game/src/state.js — the single game state and season/day helpers.
// Willowmere Garden: a 28-day gardening year, 16 beds, one well.
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const BED_COUNT = 16;
export const COLS = 4;

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_COLORS = {
  Spring: '#7fae62', Summer: '#e0a83c', Autumn: '#c46a3a', Winter: '#7fa8c4',
};
export const SEASON_SKY = {
  Spring: ['#bfe0ea', '#e8f3d8', '#f6ecd2'],
  Summer: ['#8ec8e8', '#cfeaf2', '#fdf3cf'],
  Autumn: ['#e8c49a', '#f2d8a8', '#f6e3c2'],
  Winter: ['#b9c8d8', '#d8e2ea', '#eef2f5'],
};
// Daily well budget by season. Summer drought halves the well (14 -> 7).
export const WELL_BUDGET = { Spring: 14, Summer: 7, Autumn: 10, Winter: 8 };
export const FESTIVAL_FAMILY = {
  Spring: 'Leaf', Summer: 'Fruit', Autumn: 'Root', Winter: 'Legume',
};
export const FESTIVAL_JAR_PRICE = 12;
export const FESTIVAL_JAR_PRICE_WEEK = 24; // festival week / winter: jars sell double

export function seasonOf(day) {
  return SEASONS[Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON))];
}
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
export function wellBudgetFor(day) {
  return WELL_BUDGET[seasonOf(day)];
}
export function festivalFamilyFor(day) {
  return FESTIVAL_FAMILY[seasonOf(day)];
}
export function isFestivalWeek(day) {
  return day >= 22; // winter: jars sell double, preserves become the play
}

export function newBed() {
  return {
    crop: null,      // crop id or null
    stage: 0,        // 0 seed, 1 sprout, 2 growing, 3 mature/ready
    age: 0,          // days grown
    n: 60, w: 50, t: 50, // soil memory: nutrients, moisture, tilth
    lastFamily: null,
    aphids: false,
    mulched: false,
    fallow: 0,
  };
}

export function newGame() {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i++) beds.push(newBed());
  // Starting soil varies a little so the soil report is not a flat table.
  const startN = [72, 58, 66, 51, 80, 63, 55, 70, 48, 64, 78, 59, 44, 69, 61, 52];
  const startW = [62, 48, 70, 38, 55, 44, 60, 52, 35, 66, 58, 41, 30, 63, 47, 40];
  beds.forEach((b, i) => { b.n = startN[i]; b.w = startW[i]; });
  return {
    day: 1,
    coins: 24,
    jars: 0,
    well: WELL_BUDGET.Spring,
    wellMax: WELL_BUDGET.Spring,
    beds,
    seeds: { lettuce: 2, cabbage: 1, kale: 1, carrot: 3, turnip: 1, beet: 1, tomato: 2, pumpkin: 1, pepper: 1, pea: 3, bean: 1, lentil: 2 },
    harvest: {},
    goals: { festivalHarvest: 0, jarsBrewed: 0 },
    aphidDay: 3,       // aphids land on day 3
    frostStartDay: 17, // frost front starts day 17, row 0
    frostRow: -1,      // -1 = front has not started
    selectedBed: 1,
    tool: 'seed',
    selectedCrop: 'lettuce',
    log: [],
    over: false,
    score: null,
  };
}

export function rowOf(bedIndex) {
  return Math.floor(bedIndex / COLS);
}
export function colOf(bedIndex) {
  return bedIndex % COLS;
}
export function avgN(state) {
  return state.beds.reduce((s, b) => s + b.n, 0) / state.beds.length;
}
