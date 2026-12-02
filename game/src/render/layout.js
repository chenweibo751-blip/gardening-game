// Layout of the 1280×800 canvas, shared by the renderer and input.
export const W = 1280;
export const H = 800;

export const HUD = { x: 0, y: 0, w: 1280, h: 64 };
export const CAL = { x: 0, y: 64, w: 1280, h: 28 };
export const LEFT = { x: 0, y: 92, w: 184, h: 624 };
export const SEED_LIST = { x: 8, y: 92 + 40, w: 184 - 16, h: 19 };
export const RIGHT = { x: 1036, y: 92, w: 244, h: 624 };
export const BAR = { x: 0, y: 716, w: 1280, h: 84 };

export const GARDEN = { x: 200, y: 104, w: 820, h: 576 };
export const BED_W = 190;
export const BED_H = 132;
export const BED_GAP_X = 20;
export const BED_GAP_Y = 16;

export function bedRect(i) {
  const col = i % 4;
  const row = Math.floor(i / 4);
  return {
    x: GARDEN.x + col * (BED_W + BED_GAP_X),
    y: GARDEN.y + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function bedAt(x, y) {
  for (let i = 0; i < 16; i++) {
    const r = bedRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

// Bottom toolbar: 6 tool buttons + End Day.
export const TOOLS = ['seed', 'water', 'harvest', 'compost', 'mulch', 'ladybug'];
export const TOOL_LABELS = {
  seed: '1 SEED', water: '2 WATER', harvest: '3 HARVEST',
  compost: '4 COMPOST', mulch: '5 MULCH', ladybug: '6 LADYBUG',
};

export function toolRect(i) {
  return { x: 200 + i * 118, y: 728, w: 108, h: 34 };
}

export const END_DAY = { x: 940, y: 724, w: 150, h: 42 };
export const BTN_ALMANAC = { x: 1104, y: 724, w: 80, h: 42 };
export const BTN_MARKET = { x: 1190, y: 724, w: 80, h: 42 };

export function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}
