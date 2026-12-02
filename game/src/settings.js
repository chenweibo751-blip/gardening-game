// Willowmere Garden — settings: canvas, layout, crops, economy.
// One place for every number the game tunes by.
const WG = {};

WG.CANVAS_W = 1280;
WG.CANVAS_H = 800;

// Layout: top bar, left tool + seed panel, garden in the middle, right panel.
WG.TOP_H = 64;
WG.LEFT_W = 232;
WG.RIGHT_W = 232;
WG.GARDEN = { x: 248, y: 80, cols: 6, rows: 4, cell: 124, gap: 10 };
WG.POND = { x: 1016, y: 620, w: 216, h: 120 }; // the well-pond, bottom right of the garden

WG.START_COINS = 40;
WG.CAN_CAPACITY = 12;
WG.DAYS_PER_SEASON = 10;
WG.SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
WG.SEASON_CN = ['春', '夏', '秋', '冬'];
WG.GOAL_COINS = 300;
WG.YEAR_DAYS = 40;

// Weather chances per season: [sunny, rain, cloudy] weights.
WG.WEATHER = {
  Spring: [55, 30, 15],
  Summer: [65, 15, 20],
  Autumn: [45, 35, 20],
  Winter: [50, 10, 40],
};

// Crops: two per season. daysPerStage = watered days needed per growth stage.
// Stages: 0 seed, 1 sprout, 2 growing, 3 mature.
WG.CROPS = [
  { id: 'radish', name: 'Radish', cn: '萝卜', season: 0, daysPerStage: 1, seedPrice: 2, sellPrice: 6, color: '#e2492f', leaf: '#3f9e4d' },
  { id: 'pea', name: 'Pea Shoot', cn: '豌豆', season: 0, daysPerStage: 2, seedPrice: 4, sellPrice: 12, color: '#7dc242', leaf: '#2f7d32' },
  { id: 'tomato', name: 'Tomato', cn: '番茄', season: 1, daysPerStage: 2, seedPrice: 5, sellPrice: 14, color: '#e23b2e', leaf: '#2e7d32' },
  { id: 'melon', name: 'Sunmelon', cn: '阳光瓜', season: 1, daysPerStage: 3, seedPrice: 9, sellPrice: 26, color: '#f2b705', leaf: '#388e3c' },
  { id: 'pumpkin', name: 'Pumpkin', cn: '南瓜', season: 2, daysPerStage: 3, seedPrice: 10, sellPrice: 30, color: '#ef7d1a', leaf: '#4a7c2f' },
  { id: 'mushroom', name: 'Mushroom', cn: '蘑菇', season: 2, daysPerStage: 2, seedPrice: 6, sellPrice: 16, color: '#f5efe0', leaf: '#8d6e63' },
  { id: 'frostberry', name: 'Frostberry', cn: '霜莓', season: 3, daysPerStage: 2, seedPrice: 7, sellPrice: 18, color: '#7fb3e8', leaf: '#5c7a6e' },
  { id: 'kale', name: 'Snow Kale', cn: '雪芥', season: 3, daysPerStage: 1, seedPrice: 3, sellPrice: 8, color: '#cfe8d8', leaf: '#2e6b4f' },
];

WG.SEASON_SKY = [
  ['#aee3f5', '#e8f7d9'], // spring: pale blue to soft green
  ['#7ec8f2', '#fdf3c0'], // summer: bright blue to warm light
  ['#f2b879', '#fbeecb'], // autumn: amber to cream
  ['#b9cfe8', '#eef3f8'], // winter: cold blue to pale
];

WG.SEASON_GROUND = ['#7fae62', '#6da34e', '#a8854f', '#cdd3c8'];
WG.SEASON_LEAF = ['#8fce6e', '#4e9b3f', '#e08a2e', '#9fb3a8'];

// Tool ids.
WG.TOOLS = { HOE: 'hoe', CAN: 'can', HAND: 'hand' };
