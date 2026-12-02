// game/src/render/particles.js — Atmosphere: drifting pollen, falling
// autumn leaves, rain, snow and dusk fireflies. Seeded so screenshots are
// deterministic (same seed -> same frame).
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// particle kind by season + light
export function weatherKind(season, light) {
  if (light === 'dusk') return 'firefly';
  if (season === 'Winter') return 'snow';
  if (season === 'Autumn') return 'leaves';
  if (season === 'Spring') return 'pollen';
  return 'pollen'; // summer: golden dust motes
}

export function makeParticles(seed, count, w, h) {
  const rng = mulberry32(seed);
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push({
      x: rng() * w, y: rng() * h,
      vx: (rng() - 0.5) * 0.35, vy: 0.12 + rng() * 0.4,
      r: 1 + rng() * 2.6, ph: rng() * Math.PI * 2, rot: rng() * Math.PI * 2,
    });
  }
  return out;
}

export function drawParticles(ctx, kind, parts, t, w, h) {
  for (const p of parts) {
    const bob = Math.sin(t * 0.001 + p.ph) * 6;
    let x = (p.x + p.vx * t * 0.06 + bob) % w;
    if (x < 0) x += w;
    let y = (p.y + p.vy * t * 0.06) % h;
    if (kind === 'pollen') {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#ffe9a0';
      ctx.beginPath();
      ctx.arc(x, y, p.r * 0.7, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'leaves') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(p.rot + t * 0.0004);
      ctx.globalAlpha = 0.75;
      ctx.fillStyle = ['#c46a3a', '#d89a3a', '#a85a2e'][(p.ph * 10 | 0) % 3];
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (kind === 'snow') {
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, p.r * 0.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'firefly') {
      const glow = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.002 + p.ph));
      ctx.globalAlpha = glow;
      ctx.fillStyle = '#ffe98a';
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = glow * 0.25;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
