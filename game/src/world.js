// Willowmere Garden — the world behind the beds: sky, willow, fence, pond,
// soil mounds, and seasonal weather particles.
const WGWorld = (function () {
  function drawSky(ctx, season, weather, t) {
    const top = WG.SEASON_SKY[season][0];
    const bot = WG.SEASON_SKY[season][1];
    const g = ctx.createLinearGradient(0, 0, 0, WG.CANVAS_H);
    g.addColorStop(0, top);
    g.addColorStop(0.55, bot);
    g.addColorStop(1, '#efe6c8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WG.CANVAS_W, WG.CANVAS_H);

    // Sun with a slow drift.
    const sx = 1120 + Math.sin(t * 0.05) * 8;
    const sy = 86 + Math.cos(t * 0.04) * 4;
    ctx.fillStyle = 'rgba(255, 214, 90, 0.9)';
    ctx.beginPath();
    ctx.arc(sx, sy, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 214, 90, 0.25)';
    ctx.beginPath();
    ctx.arc(sx, sy, 46, 0, Math.PI * 2);
    ctx.fill();

    // Clouds.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    const clouds = [[180, 70, 1], [520, 48, 0.7], [860, 96, 0.85]];
    for (let i = 0; i < clouds.length; i++) {
      const cx = clouds[i][0] + Math.sin(t * 0.08 + i * 2) * 10;
      const cy = clouds[i][1];
      const s = clouds[i][2];
      ctx.beginPath();
      ctx.ellipse(cx, cy, 52 * s, 16 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 30 * s, cy + 6 * s, 30 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 32 * s, cy + 5 * s, 32 * s, 13 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant hills.
    ctx.fillStyle = season === 3 ? '#b9c4c9' : '#8fb573';
    ctx.beginPath();
    ctx.moveTo(0, 300);
    ctx.quadraticCurveTo(320, 220, 640, 292);
    ctx.quadraticCurveTo(960, 350, 1280, 270);
    ctx.lineTo(1280, 420);
    ctx.lineTo(0, 420);
    ctx.closePath();
    ctx.fill();

    if (weather === 'rain') {
      ctx.fillStyle = 'rgba(90, 110, 140, 0.18)';
      ctx.fillRect(0, 0, WG.CANVAS_W, WG.CANVAS_H);
    }
  }

  function drawWillow(ctx, t) {
    // Trunk, left edge.
    ctx.fillStyle = '#6b4a2f';
    ctx.beginPath();
    ctx.moveTo(28, 560);
    ctx.quadraticCurveTo(44, 420, 30, 300);
    ctx.quadraticCurveTo(26, 260, 44, 240);
    ctx.lineTo(66, 250);
    ctx.quadraticCurveTo(58, 330, 74, 420);
    ctx.quadraticCurveTo(84, 500, 78, 560);
    ctx.closePath();
    ctx.fill();
    // Drooping fronds.
    const leaf = WG.SEASON_LEAF[0];
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const bx = 34 + i * 9;
      const sway = Math.sin(t * 0.9 + i) * 6;
      const len = 70 + (i % 3) * 22;
      ctx.beginPath();
      ctx.moveTo(bx, 250 + (i % 2) * 8);
      ctx.quadraticCurveTo(bx + sway, 250 + len * 0.55, bx + sway * 1.4, 250 + len);
      ctx.stroke();
    }
    // Canopy blobs.
    ctx.fillStyle = leaf;
    const blobs = [[40, 235, 46], [86, 250, 36], [8, 268, 30], [120, 272, 26]];
    for (let i = 0; i < blobs.length; i++) {
      ctx.beginPath();
      ctx.arc(blobs[i][0], blobs[i][1], blobs[i][2], 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawGround(ctx, season) {
    const g = ctx.createLinearGradient(0, 380, 0, WG.CANVAS_H);
    g.addColorStop(0, WG.SEASON_GROUND[season]);
    g.addColorStop(1, season === 2 ? '#8a6a3f' : '#5d8a45');
    ctx.fillStyle = g;
    ctx.fillRect(0, 380, WG.CANVAS_W, WG.CANVAS_H - 380);
    // Grass tufts.
    ctx.strokeStyle = 'rgba(0,0,0,0.10)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const x = (i * 137) % 1280;
      const y = 420 + ((i * 53) % 340);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y - 8);
      ctx.moveTo(x + 4, y);
      ctx.lineTo(x + 8, y - 7);
      ctx.stroke();
    }
  }

  function drawFence(ctx) {
    ctx.fillStyle = '#a9805a';
    ctx.fillRect(240, 392, 800, 8);
    ctx.fillStyle = '#8d6b45';
    for (let x = 250; x < 1040; x += 62) {
      ctx.beginPath();
      ctx.moveTo(x, 392);
      ctx.lineTo(x + 10, 382);
      ctx.lineTo(x + 20, 392);
      ctx.lineTo(x + 20, 420);
      ctx.lineTo(x, 420);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawPond(ctx, t, season) {
    const p = WG.POND;
    // Stone rim.
    ctx.fillStyle = '#9a938a';
    roundRect(ctx, p.x - 6, p.y - 6, p.w + 12, p.h + 12, 26);
    ctx.fill();
    // Water.
    const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
    g.addColorStop(0, season === 3 ? '#a8c4d8' : '#5fa8c9');
    g.addColorStop(1, season === 3 ? '#7ea8c4' : '#2f7fa8');
    ctx.fillStyle = g;
    roundRect(ctx, p.x, p.y, p.w, p.h, 22);
    ctx.fill();
    // Ripples.
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const rx = p.x + 40 + i * 60 + Math.sin(t * 1.2 + i * 2) * 6;
      const ry = p.y + 30 + i * 26;
      ctx.beginPath();
      ctx.ellipse(rx, ry, 26 + Math.sin(t + i) * 4, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Wooden well bucket + roof post.
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(p.x + p.w - 52, p.y - 34, 8, 40);
    ctx.fillRect(p.x + p.w - 14, p.y - 34, 8, 40);
    ctx.fillStyle = '#b3543a';
    ctx.beginPath();
    ctx.moveTo(p.x + p.w - 62, p.y - 32);
    ctx.lineTo(p.x + p.w - 2, p.y - 32);
    ctx.lineTo(p.x + p.w - 32, p.y - 58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d3d24';
    ctx.fillRect(p.x + p.w - 46, p.y - 8, 34, 16);
    // Label.
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WELL · click with can to refill', p.x + p.w / 2 - 10, p.y + p.h + 20);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawPlotSoil(ctx, x, y, cell, plot, hover) {
    const cx = x + cell / 2;
    const cy = y + cell / 2;
    // Mound.
    ctx.fillStyle = plot.tilled ? (plot.watered ? '#5d3f27' : '#7a5230') : '#6f9e4e';
    roundRect(ctx, x + 4, y + 10, cell - 8, cell - 18, 12);
    ctx.fill();
    if (plot.tilled) {
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        const fy = y + 26 + i * 18;
        ctx.beginPath();
        ctx.moveTo(x + 12, fy);
        ctx.lineTo(x + cell - 12, fy);
        ctx.stroke();
      }
      if (plot.watered) {
        ctx.fillStyle = 'rgba(40,90,160,0.18)';
        roundRect(ctx, x + 4, y + 10, cell - 8, cell - 18, 12);
        ctx.fill();
      }
    } else {
      // Untilled grass with a few flowers.
      ctx.fillStyle = '#86b364';
      ctx.beginPath();
      ctx.arc(x + 22, y + 26, 5, 0, Math.PI * 2);
      ctx.arc(x + cell - 24, y + cell - 26, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(x + 22, y + 26, 2, 0, Math.PI * 2);
      ctx.arc(x + cell - 24, y + cell - 26, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (hover) {
      ctx.strokeStyle = '#ffe27a';
      ctx.lineWidth = 3;
      roundRect(ctx, x + 2, y + 8, cell - 4, cell - 14, 12);
      ctx.stroke();
    }
    return { cx: cx, cy: cy };
  }

  // Ambient particles: rain streaks, autumn leaves, winter snow, spring petals.
  function makeParticles(rand, n) {
    const list = [];
    for (let i = 0; i < n; i++) {
      list.push({
        x: rand() * WG.CANVAS_W,
        y: rand() * WG.CANVAS_H,
        s: 1 + rand() * 2.5,
        v: 0.4 + rand() * 1.1,
        ph: rand() * Math.PI * 2,
      });
    }
    return list;
  }

  function drawParticles(ctx, list, season, weather, t) {
    if (weather === 'rain') {
      ctx.strokeStyle = 'rgba(180,205,235,0.7)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const y = (p.y + t * 320 * p.v) % WG.CANVAS_H;
        const x = (p.x + t * 40) % WG.CANVAS_W;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 4, y + 14);
        ctx.stroke();
      }
      return;
    }
    if (season === 2) {
      ctx.fillStyle = 'rgba(224,138,46,0.8)';
      for (let i = 0; i < 14; i++) {
        const p = list[i];
        const y = (p.y + t * 26 * p.v) % WG.CANVAS_H;
        const x = p.x + Math.sin(t * 1.5 + p.ph) * 24;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(t + p.ph) * 0.8);
        ctx.fillRect(-3, -2, 6, 4);
        ctx.restore();
      }
    } else if (season === 3) {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 24; i++) {
        const p = list[i];
        const y = (p.y + t * 22 * p.v) % WG.CANVAS_H;
        const x = p.x + Math.sin(t * 0.8 + p.ph) * 18;
        ctx.beginPath();
        ctx.arc(x, y, p.s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (season === 0) {
      ctx.fillStyle = 'rgba(255,183,213,0.75)';
      for (let i = 0; i < 12; i++) {
        const p = list[i];
        const y = (p.y + t * 18 * p.v) % WG.CANVAS_H;
        const x = p.x + Math.sin(t * 1.1 + p.ph) * 20;
        ctx.beginPath();
        ctx.arc(x, y, p.s * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  return {
    drawSky: drawSky,
    drawWillow: drawWillow,
    drawGround: drawGround,
    drawFence: drawFence,
    drawPond: drawPond,
    drawPlotSoil: drawPlotSoil,
    makeParticles: makeParticles,
    drawParticles: drawParticles,
    roundRect: roundRect,
  };
})();
