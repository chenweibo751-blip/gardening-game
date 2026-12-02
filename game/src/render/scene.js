// game/src/render/scene.js — The painted world: layered sky, sun and moon,
// drifting clouds, a distant tree line, the old willow, the lake with its
// shimmer, the meadow, and the beds themselves. Everything is drawn with
// gradients and soft shapes; no flat colour blocks.
import { SEASON_SKY } from '../state.js';
import { drawPlant } from './plants.js';
import { mulberry32 } from './particles.js';

const LIGHTS = {
  morning: { tint: 'rgba(255, 236, 180, 0.10)', sun: '#ffdf8a', sunX: 0.16, sunY: 0.30, glow: 0.55 },
  noon: { tint: 'rgba(255, 255, 255, 0)', sun: '#fff3b0', sunX: 0.5, sunY: 0.16, glow: 0.5 },
  golden: { tint: 'rgba(255, 170, 90, 0.14)', sun: '#ffb85a', sunX: 0.82, sunY: 0.42, glow: 0.7 },
  dusk: { tint: 'rgba(40, 50, 110, 0.34)', sun: '#f2e8d8', sunX: 0.86, sunY: 0.30, glow: 0.4 },
};

export function drawSky(ctx, season, light, t, w, h) {
  const stops = SEASON_SKY[season];
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  g.addColorStop(0, stops[0]);
  g.addColorStop(0.55, stops[1]);
  g.addColorStop(1, stops[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h * 0.62);
  const L = LIGHTS[light];
  // Sun / moon with a soft halo.
  const sx = w * L.sunX, sy = h * L.sunY;
  const halo = ctx.createRadialGradient(sx, sy, 4, sx, sy, 90);
  halo.addColorStop(0, L.sun);
  halo.addColorStop(0.25, L.sun + '88');
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalAlpha = L.glow;
  ctx.fillStyle = halo;
  ctx.fillRect(sx - 95, sy - 95, 190, 190);
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(sx, sy, light === 'dusk' ? 22 : 26, 0, Math.PI * 2);
  ctx.fillStyle = light === 'dusk' ? '#f2e8d8' : '#fff0b8';
  ctx.fill();
  if (light === 'dusk') {
    ctx.beginPath();
    ctx.arc(sx - 8, sy - 4, 18, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(210,210,200,0.5)';
    ctx.fill();
  }
  // Clouds: soft clustered ellipses drifting slowly.
  const rng = mulberry32(1234);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 5; i++) {
    const cx = ((rng() * w + t * 0.008 * (i + 1)) % (w + 260)) - 130;
    const cy = 30 + rng() * 90;
    const s = 0.7 + rng() * 0.7;
    ctx.globalAlpha = 0.55 + rng() * 0.2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 46 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 28 * s, cy + 4, 34 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 30 * s, cy + 5, 30 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawTreeline(ctx, season, w, y) {
  // Two layered rows of rounded tree crowns, far then near.
  const rng = mulberry32(777);
  const cols = ['#6a8a5a', '#7fa06a'];
  for (let layer = 0; layer < 2; layer++) {
    ctx.fillStyle = cols[layer];
    ctx.globalAlpha = layer === 0 ? 0.75 : 1;
    let x = -20;
    while (x < w + 40) {
      const r = (layer === 0 ? 26 : 34) + rng() * 22;
      ctx.beginPath();
      ctx.arc(x, y + layer * 8, r, Math.PI, 0);
      ctx.fill();
      x += r * 1.1;
    }
  }
  ctx.globalAlpha = 1;
  // Meadow band under the trees.
  const g = ctx.createLinearGradient(0, y, 0, y + 90);
  g.addColorStop(0, '#8fae6a');
  g.addColorStop(1, '#6d9455');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, w, 90);
}

export function drawWillowFringe(ctx, t, x, y) {
  // Willow foliage hanging from the top edge, framing the garden like a
  // curtain of leaves. Drawn over the beds as a foreground layer.
  const rng = mulberry32(55);
  for (let i = 0; i < 16; i++) {
    const bx = x - 90 + rng() * 200;
    const len = 55 + rng() * 65;
    const sway = Math.sin(t * 0.0008 + i) * 6;
    const g = ctx.createLinearGradient(bx, y, bx + sway, y + len);
    g.addColorStop(0, 'rgba(127,174,98,0.95)');
    g.addColorStop(1, 'rgba(90,138,72,0.95)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 4 + rng() * 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, y);
    ctx.quadraticCurveTo(bx + sway, y + len * 0.55, bx + sway * 1.4, y + len);
    ctx.stroke();
    ctx.fillStyle = i % 2 ? '#8fbf6a' : '#6fae54';
    for (let j = 1; j <= 3; j++) {
      const ly = y + (len * j) / 4;
      const lx = bx + sway * (ly / (y + len));
      ctx.beginPath();
      ctx.ellipse(lx, ly, 4, 2.2, 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawLake(ctx, season, t, x, y, w, h) {
  // A still lake band: deep blue-green gradient, horizontal shimmer
  // strokes, and the willow's reflection.
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, season === 'Winter' ? '#a8c0cc' : '#7fb0b8');
  g.addColorStop(0.5, season === 'Winter' ? '#8aa8b8' : '#5a8fa0');
  g.addColorStop(1, season === 'Winter' ? '#6a90a0' : '#3f7088');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  const rng = mulberry32(99);
  for (let i = 0; i < 9; i++) {
    const ly = y + 4 + rng() * (h - 8);
    const lw = 30 + rng() * 90;
    const lx = x + rng() * (w - lw);
    ctx.globalAlpha = 0.25 + rng() * 0.3;
    ctx.strokeStyle = '#e8f4f4';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + lw, ly);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Willow reflection: soft vertical streaks under the tree.
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#3a5a34';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(x + 20 + i * 18, y + 2, 8, h - 6);
  }
  ctx.globalAlpha = 1;
}

// ---- Beds ----
export function bedRect(index, area) {
  const col = index % 4, row = Math.floor(index / 4);
  return {
    x: area.x + col * (area.bw + area.gap),
    y: area.y + row * (area.bh + area.gap),
    w: area.bw, h: area.bh,
  };
}

export function drawBed(ctx, state, index, rect, t, selected) {
  const bed = state.beds[index];
  const frosted = state.frostRow >= 0 && Math.floor(index / 4) <= state.frostRow;
  // Raised mound with a soft shadow.
  ctx.save();
  ctx.shadowColor = 'rgba(30,20,10,0.35)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  const g = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  if (frosted) {
    g.addColorStop(0, '#8a94a8');
    g.addColorStop(1, '#5f6a80');
  } else {
    g.addColorStop(0, '#7a5232');
    g.addColorStop(0.45, '#6b4527');
    g.addColorStop(1, '#54341e');
  }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  // Furrows: three curved lines across the bed.
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const fy = rect.y + (rect.h * i) / 4;
    ctx.beginPath();
    ctx.moveTo(rect.x + 10, fy);
    ctx.quadraticCurveTo(rect.x + rect.w / 2, fy + 4, rect.x + rect.w - 10, fy);
    ctx.stroke();
  }
  // Soil texture: seeded speckles and clods.
  const rng = mulberry32(1000 + index);
  for (let i = 0; i < 26; i++) {
    const px = rect.x + 8 + rng() * (rect.w - 16);
    const py = rect.y + 8 + rng() * (rect.h - 16);
    ctx.fillStyle = rng() > 0.5 ? 'rgba(0,0,0,0.22)' : 'rgba(255,220,170,0.14)';
    ctx.beginPath();
    ctx.arc(px, py, 1 + rng() * 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Wet sheen when the soil is moist.
  if (bed.w > 60 && !frosted) {
    const sheen = ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.w, rect.y + rect.h);
    sheen.addColorStop(0, 'rgba(140,190,220,0.20)');
    sheen.addColorStop(1, 'rgba(140,190,220,0)');
    ctx.fillStyle = sheen;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
    ctx.fill();
  }
  // Mulch: straw strokes across the bed.
  if (bed.mulched) {
    ctx.strokeStyle = 'rgba(220,190,110,0.8)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const mx = rect.x + 14 + rng() * (rect.w - 28);
      const my = rect.y + 10 + rng() * (rect.h - 20);
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(mx + 12, my + 3);
      ctx.stroke();
    }
  }
  // Aphids: a cluster of tiny dark dots and a red warning tint.
  if (bed.aphids) {
    ctx.fillStyle = 'rgba(160,30,20,0.18)';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
    ctx.fill();
    ctx.fillStyle = '#7a1a10';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(rect.x + 20 + rng() * (rect.w - 40), rect.y + 14 + rng() * 30, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The plant itself.
  if (bed.crop) {
    drawPlant(ctx, bed.crop, bed.stage, rect.x + rect.w / 2, rect.y + rect.h - 26, 1, t);
  }
  // Selection ring.
  if (selected) {
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 3;
    roundRect(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 14);
    ctx.stroke();
  }
  // Bed number, small and quiet.
  ctx.fillStyle = 'rgba(255,240,210,0.55)';
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('#' + String(index + 1).padStart(2, '0'), rect.x + 8, rect.y + 15);
  // N / W mini-bars along the bottom of the bed.
  bar(ctx, rect.x + 8, rect.y + rect.h - 16, 52, 5, bed.n / 100, '#9ed07a');
  bar(ctx, rect.x + 8, rect.y + rect.h - 8, 52, 5, bed.w / 100, '#7fb8e0');
  ctx.fillStyle = 'rgba(255,240,210,0.8)';
  ctx.font = '10px Georgia, serif';
  ctx.fillText('N ' + Math.round(bed.n), rect.x + 64, rect.y + rect.h - 11);
  ctx.fillText('W ' + Math.round(bed.w), rect.x + 64, rect.y + rect.h - 3);
}

export function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = color;
  roundRect(ctx, x, y, Math.max(h, w * Math.max(0, Math.min(1, frac))), h, h / 2);
  ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawVignette(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(20,12,6,0.28)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
