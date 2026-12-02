// game/src/render/plants.js — Plants as AI-generated hand-painted art.
// Each family has one sprite sheet (game/assets/plants/<family>-sheet.png):
// 4 columns = growth stages 0..3 (seedling, young, growing, mature),
// 3 rows = the family's 3 crops. Cells are 448x448, background already
// keyed out to transparency at build time. If a sheet is not loaded yet
// (or fails to load), drawing falls back to the old vector painter below
// so the game never breaks.
import { cropById } from '../crops/catalog.js';

const CELL = 448;
const SHEET_URLS = {
  Leaf: 'assets/plants/leaf-sheet.png',
  Root: 'assets/plants/root-sheet.png',
  Fruit: 'assets/plants/fruit-sheet.png',
  Legume: 'assets/plants/legume-sheet.png',
};
// Row of each crop inside its family's sheet.
const ROW = {
  lettuce: 0, cabbage: 1, kale: 2,
  carrot: 0, turnip: 1, beet: 2,
  tomato: 0, pumpkin: 1, pepper: 2,
  pea: 0, bean: 1, lentil: 2,
};

const SHEETS = {};
let sheetsTried = 0;
const TOTAL_SHEETS = 4;
if (typeof Image !== 'undefined' && typeof window !== 'undefined') {
  for (const [fam, url] of Object.entries(SHEET_URLS)) {
    const img = new Image();
    const done = () => {
      sheetsTried++;
      if (sheetsTried === TOTAL_SHEETS) window.__plantSheetsReady = true;
    };
    img.onload = done;
    img.onerror = done; // never block the game on a missing sheet
    img.src = url;
    SHEETS[fam] = img;
  }
} else if (typeof window !== 'undefined') {
  window.__plantSheetsReady = true;
}

function sheetFor(cropId) {
  const crop = cropById(cropId);
  if (!crop) return null;
  const img = SHEETS[crop.family];
  if (!img || !img.complete || img.naturalWidth === 0) return null;
  return { img, row: ROW[cropId] };
}

// Draw one plant at (cx, baseY) — baseY is the soil line. size scales with stage.
export function drawPlant(ctx, cropId, stage, cx, baseY, s, t) {
  const sheet = sheetFor(cropId);
  const sway = Math.sin(t * 0.001 + cx * 0.05) * 2;
  if (!sheet) {
    drawVectorPlant(ctx, cropId, stage, cx, baseY, s, t);
    return;
  }
  // The cell is drawn with its bottom edge on the soil line; the plant
  // inside is rooted at the bottom centre of its cell.
  const size = 72 * s;
  const dx = cx - size / 2 + sway * 0.6;
  const dy = baseY - size;
  ctx.save();
  ctx.drawImage(
    sheet.img,
    stage * CELL, sheet.row * CELL, CELL, CELL,
    dx, dy, size, size,
  );
  if (stage === 3) {
    // Ready sparkle: a soft four-point star above the plant.
    const sx = cx + 16 * s, sy = baseY - size - 10 * s;
    const pulse = 0.7 + 0.3 * Math.sin(t * 0.004 + cx);
    ctx.globalAlpha = 0.85 * pulse;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 6);
    ctx.quadraticCurveTo(sx + 1.5, sy - 1.5, sx + 6, sy);
    ctx.quadraticCurveTo(sx + 1.5, sy + 1.5, sx, sy + 6);
    ctx.quadraticCurveTo(sx - 1.5, sy + 1.5, sx - 6, sy);
    ctx.quadraticCurveTo(sx - 1.5, sy - 1.5, sx, sy - 6);
    ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Fallback: the original vector painter, used only while a sheet is still
// loading or if one fails to load. Kept so the game never shows an empty bed.
// ---------------------------------------------------------------------------

// Per-crop paint parameters: leaf shape, colours, fruit.
const PAINT = {
  lettuce: { leaf: '#a8d878', leaf2: '#7fb85a', shape: 'rosette', fruit: null, fruitColor: '#cfe8a0' },
  cabbage: { leaf: '#9ccb7a', leaf2: '#6fae54', shape: 'ball', fruit: null, fruitColor: '#b5d99a' },
  kale: { leaf: '#5f9e5a', leaf2: '#3f7d44', shape: 'curly', fruit: null, fruitColor: '#7fb86a' },
  carrot: { leaf: '#6fae54', leaf2: '#4e8a3e', shape: 'feather', fruit: '#e88030', fruitColor: '#e88030' },
  turnip: { leaf: '#8fbf6a', leaf2: '#6a9e4e', shape: 'feather', fruit: '#e8e0d0', fruitColor: '#e8e0d0' },
  beet: { leaf: '#a05a7a', leaf2: '#7d3a5c', shape: 'broad', fruit: '#8e2f4e', fruitColor: '#8e2f4e' },
  tomato: { leaf: '#4e8a3e', leaf2: '#3a6e2e', shape: 'vine', fruit: '#e04838', fruitColor: '#e04838' },
  pumpkin: { leaf: '#5f9e4a', leaf2: '#477a38', shape: 'broad', fruit: '#e88020', fruitColor: '#e88020' },
  pepper: { leaf: '#4e8a3e', leaf2: '#3a6e2e', shape: 'upright', fruit: '#e8b820', fruitColor: '#e8b820' },
  pea: { leaf: '#7fb85a', leaf2: '#5f9e44', shape: 'tendril', fruit: '#6fae4a', fruitColor: '#6fae4a' },
  bean: { leaf: '#5f9e4a', leaf2: '#477a38', shape: 'tendril', fruit: '#8fbf5a', fruitColor: '#8fbf5a' },
  lentil: { leaf: '#8fb86a', leaf2: '#6a9e4e', shape: 'fine', fruit: '#c8a860', fruitColor: '#c8a860' },
};

function ellipse(ctx, x, y, rx, ry, rot, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function leaf(ctx, x, y, len, wid, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.5, wid, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(len * 0.92, 0);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

function stem(ctx, x, y, h, sway, color) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + sway, y - h * 0.55, x + sway * 0.4, y - h);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function fruitBall(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.35, color);
  g.addColorStop(1, shade(color, -0.35));
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  r = f(r); g = f(g); b = f(b);
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

function drawVectorPlant(ctx, cropId, stage, cx, baseY, s, t) {
  const crop = cropById(cropId);
  if (!crop) return;
  const p = PAINT[cropId];
  const sway = Math.sin(t * 0.001 + cx * 0.05) * 2;
  ctx.save();
  if (stage === 0) {
    ellipse(ctx, cx - 8, baseY - 2, 12, 5, 0, '#5a3d28');
    ellipse(ctx, cx + 9, baseY - 2, 11, 5, 0, '#6b4a30');
    leaf(ctx, cx - 2, baseY - 4, 7, 3, -0.5, '#8fbf6a');
    leaf(ctx, cx + 3, baseY - 4, 7, 3, -2.6, '#8fbf6a');
    ctx.restore();
    return;
  }
  const h = [0, 18, 34, 52][stage] * s;
  const spread = [0, 10, 18, 26][stage] * s;
  if (p.shape === 'rosette' || p.shape === 'ball' || p.shape === 'curly') {
    const n = 3 + stage * 2;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * Math.PI * 1.15;
      const len = (stage === 3 ? 26 : 14 + stage * 5) * s;
      leaf(ctx, cx, baseY - 2, len, len * 0.42, a, i % 2 ? p.leaf : p.leaf2);
    }
    if (p.shape === 'ball' && stage >= 2) {
      const r = (stage === 3 ? 15 : 10) * s;
      const g = ctx.createRadialGradient(cx - r * 0.3, baseY - r - 4, r * 0.2, cx, baseY - r * 0.4, r);
      g.addColorStop(0, '#cfe8a8');
      g.addColorStop(0.5, p.leaf);
      g.addColorStop(1, p.leaf2);
      ctx.beginPath();
      ctx.arc(cx, baseY - r * 0.6, r, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
    }
    if (p.shape === 'curly' && stage >= 2) {
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.35;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * spread * 0.7, baseY - 6 - Math.sin(-a) * 10 * s, 5 * s, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 ? p.leaf : p.leaf2;
        ctx.fill();
      }
    }
  } else if (p.shape === 'feather') {
    stem(ctx, cx, baseY, h * 0.7, sway, p.leaf2);
    for (let i = 0; i < 5 + stage; i++) {
      const a = -Math.PI / 2 + (i / (4 + stage) - 0.5) * Math.PI * 1.3;
      leaf(ctx, cx + sway * 0.3, baseY - h * 0.6, (12 + stage * 4) * s, 3.5 * s, a, i % 2 ? p.leaf : p.leaf2);
    }
    if (stage >= 2) {
      fruitBall(ctx, cx, baseY - 3, (stage === 3 ? 9 : 6) * s, p.fruitColor);
    }
  } else if (p.shape === 'broad') {
    stem(ctx, cx, baseY, h * 0.5, sway, p.leaf2);
    for (let i = 0; i < 4 + stage; i++) {
      const a = -Math.PI / 2 + (i / (3 + stage) - 0.5) * Math.PI * 1.4;
      leaf(ctx, cx, baseY - 4, (16 + stage * 5) * s, (9 + stage * 2) * s, a, i % 2 ? p.leaf : p.leaf2);
    }
    if (stage >= 2 && p.fruit) {
      const r = cropId === 'pumpkin' ? (stage === 3 ? 20 : 13) * s : (stage === 3 ? 9 : 6) * s;
      fruitBall(ctx, cx + 14 * s, baseY - r * 0.5, r, p.fruitColor);
      if (cropId === 'pumpkin') {
        ctx.strokeStyle = 'rgba(0,0,0,0.25)';
        ctx.lineWidth = 1.5;
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(cx + 14 * s + i * r * 0.45, baseY - r * 1.4);
          ctx.quadraticCurveTo(cx + 14 * s + i * r * 0.7, baseY - r * 0.5, cx + 14 * s + i * r * 0.45, baseY + r * 0.4);
          ctx.stroke();
        }
      }
    }
  } else if (p.shape === 'vine' || p.shape === 'upright') {
    stem(ctx, cx, baseY, h, sway, p.leaf2);
    for (let i = 0; i < 3 + stage; i++) {
      const yy = baseY - (i + 1) * (h / (4 + stage));
      leaf(ctx, cx + sway * 0.4, yy, (12 + stage * 3) * s, 5 * s, -0.7 - i * 0.2, p.leaf);
      leaf(ctx, cx + sway * 0.4, yy, (12 + stage * 3) * s, 5 * s, -Math.PI + 0.7 + i * 0.2, p.leaf2);
    }
    if (stage >= 2) {
      const n = stage === 3 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const fx = cx + (i - 1) * 12 * s + sway * 0.3;
        const fy = baseY - h * 0.45 - i * 9 * s;
        fruitBall(ctx, fx, fy, (p.shape === 'upright' ? 5 : 7) * s, p.fruitColor);
      }
    }
  } else {
    stem(ctx, cx, baseY, h, sway, p.leaf2);
    ctx.beginPath();
    ctx.moveTo(cx + sway * 0.4, baseY - h);
    ctx.quadraticCurveTo(cx + sway * 0.4 + 10 * s, baseY - h - 8 * s, cx + sway * 0.4 + 4 * s, baseY - h - 14 * s);
    ctx.strokeStyle = p.leaf;
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < 4 + stage; i++) {
      const yy = baseY - (i + 1) * (h / (5 + stage));
      leaf(ctx, cx + sway * 0.4, yy, (9 + stage * 2) * s, 4 * s, -0.9, p.leaf);
      leaf(ctx, cx + sway * 0.4, yy, (9 + stage * 2) * s, -Math.PI + 0.9, p.leaf2);
    }
    if (stage >= 2) {
      for (let i = 0; i < (stage === 3 ? 3 : 2); i++) {
        const px = cx + (i - 1) * 11 * s;
        const py = baseY - h * 0.4 - i * 8 * s;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(0.5);
        ctx.beginPath();
        ctx.ellipse(0, 0, 4 * s, 9 * s, 0, 0, Math.PI * 2);
        ctx.fillStyle = p.fruitColor;
        ctx.fill();
        ctx.restore();
      }
    }
  }
  if (stage === 3) {
    const sx = cx + 16 * s, sy = baseY - h - 12 * s;
    const pulse = 0.7 + 0.3 * Math.sin(t * 0.004 + cx);
    ctx.save();
    ctx.globalAlpha = 0.85 * pulse;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 6);
    ctx.quadraticCurveTo(sx + 1.5, sy - 1.5, sx + 6, sy);
    ctx.quadraticCurveTo(sx + 1.5, sy + 1.5, sx, sy + 6);
    ctx.quadraticCurveTo(sx - 1.5, sy + 1.5, sx - 6, sy);
    ctx.quadraticCurveTo(sx - 1.5, sy - 1.5, sx, sy - 6);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
