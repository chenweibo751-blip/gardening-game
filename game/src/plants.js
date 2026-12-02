// Willowmere Garden — crop art. Every crop is drawn differently at every
// stage, so a bed reads at a glance: seed, sprout, growing, mature.
const WGPlants = (function () {
  function leaf(ctx, x, y, len, ang, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function stem(ctx, x, y0, y1, color, w) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w || 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x, y1);
    ctx.stroke();
  }

  function fruit(ctx, x, y, r, color, shine) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    if (shine) {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function seeds(ctx, cx, cy, s, color) {
    ctx.fillStyle = color;
    const spots = [[-0.16, 0.05], [0.1, -0.08], [0.18, 0.1], [-0.02, 0.14]];
    for (let i = 0; i < spots.length; i++) {
      ctx.beginPath();
      ctx.ellipse(cx + spots[i][0] * s, cy + spots[i][1] * s, s * 0.05, s * 0.035, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function sprout(ctx, cx, cy, s, color, h) {
    stem(ctx, cx, cy, cy - h, color, 3);
    leaf(ctx, cx, cy - h * 0.55, s * 0.22, -0.7, color);
    leaf(ctx, cx, cy - h * 0.75, s * 0.22, 0.7, color);
  }

  // Draw one crop at plot centre (cx, cy), s = plot cell size, t = time seconds.
  function drawCrop(ctx, crop, stage, cx, cy, s, t, wilted) {
    const sway = Math.sin(t * 1.6 + cx * 0.05) * 0.06;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(sway);
    ctx.translate(-cx, -cy);
    const ground = cy + s * 0.30;
    if (stage === 0) {
      seeds(ctx, cx, ground, s, '#5b3a1e');
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.beginPath();
      ctx.ellipse(cx, ground + s * 0.06, s * 0.3, s * 0.05, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (stage === 1) {
      sprout(ctx, cx, ground, s, crop.leaf, s * 0.22);
    } else if (wilted) {
      // Wilted: drooping brown stems.
      ctx.strokeStyle = '#8a6b3f';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.12, ground);
      ctx.quadraticCurveTo(cx - s * 0.2, ground - s * 0.14, cx - s * 0.26, ground - s * 0.08);
      ctx.moveTo(cx + s * 0.1, ground);
      ctx.quadraticCurveTo(cx + s * 0.18, ground - s * 0.12, cx + s * 0.3, ground - s * 0.05);
      ctx.stroke();
    } else {
      drawGrown(ctx, crop, stage, cx, ground, s, t);
    }
    ctx.restore();
  }

  function drawGrown(ctx, crop, stage, cx, ground, s, t) {
    const big = stage === 3;
    const u = s / 100; // unit
    if (crop.id === 'radish') {
      sprout(ctx, cx, ground, s, crop.leaf, big ? 26 * u : 18 * u);
      if (big) {
        fruit(ctx, cx - 8 * u, ground - 4 * u, 11 * u, crop.color, true);
        fruit(ctx, cx + 10 * u, ground - 2 * u, 9 * u, '#f26b4a', true);
      }
    } else if (crop.id === 'pea') {
      stem(ctx, cx, ground, ground - (big ? 34 : 24) * u, crop.leaf, 3);
      leaf(ctx, cx, ground - 14 * u, 20 * u, -0.8, crop.leaf);
      leaf(ctx, cx, ground - 22 * u, 20 * u, 0.8, '#4c9a3f');
      if (big) {
        ctx.fillStyle = '#8fce5a';
        ctx.beginPath();
        ctx.ellipse(cx - 12 * u, ground - 18 * u, 5 * u, 12 * u, 0.4, 0, Math.PI * 2);
        ctx.ellipse(cx + 12 * u, ground - 24 * u, 5 * u, 12 * u, -0.4, 0, Math.PI * 2);
        ctx.fill();
        fruit(ctx, cx, ground - 30 * u, 4 * u, '#e8f5c8', false);
      }
    } else if (crop.id === 'tomato') {
      stem(ctx, cx, ground, ground - (big ? 30 : 20) * u, '#3e7d32', 4);
      leaf(ctx, cx, ground - 12 * u, 22 * u, -0.9, crop.leaf);
      leaf(ctx, cx, ground - 20 * u, 22 * u, 0.9, '#43a047');
      leaf(ctx, cx, ground - 26 * u, 18 * u, -0.4, '#66bb6a');
      if (big) {
        fruit(ctx, cx - 12 * u, ground - 16 * u, 10 * u, crop.color, true);
        fruit(ctx, cx + 11 * u, ground - 22 * u, 9 * u, crop.color, true);
        fruit(ctx, cx + 2 * u, ground - 10 * u, 8 * u, '#ff7043', true);
      } else {
        fruit(ctx, cx - 8 * u, ground - 16 * u, 5 * u, '#9ccc65', false);
      }
    } else if (crop.id === 'melon') {
      // Sprawling vine across the soil.
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 26 * u, ground - 2 * u);
      ctx.quadraticCurveTo(cx, ground - 14 * u, cx + 26 * u, ground - 2 * u);
      ctx.stroke();
      leaf(ctx, cx - 14 * u, ground - 8 * u, 18 * u, -0.6, crop.leaf);
      leaf(ctx, cx + 14 * u, ground - 8 * u, 18 * u, 0.6, '#43a047');
      if (big) {
        ctx.fillStyle = crop.color;
        ctx.beginPath();
        ctx.ellipse(cx, ground - 8 * u, 16 * u, 13 * u, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#d9a400';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, ground - 8 * u, 10 * u, 8 * u, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath();
        ctx.arc(cx - 5 * u, ground - 12 * u, 3 * u, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (crop.id === 'pumpkin') {
      leaf(ctx, cx - 16 * u, ground - 10 * u, 24 * u, -0.8, crop.leaf);
      leaf(ctx, cx + 16 * u, ground - 10 * u, 24 * u, 0.8, '#5d8a3c');
      stem(ctx, cx, ground, ground - 16 * u, '#6d8f3f', 4);
      if (big) {
        ctx.fillStyle = crop.color;
        ctx.beginPath();
        ctx.ellipse(cx, ground - 4 * u, 20 * u, 15 * u, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#d35400';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - 8 * u, ground - 18 * u);
        ctx.quadraticCurveTo(cx - 12 * u, ground - 4 * u, cx - 8 * u, ground + 9 * u);
        ctx.moveTo(cx + 8 * u, ground - 18 * u);
        ctx.quadraticCurveTo(cx + 12 * u, ground - 4 * u, cx + 8 * u, ground + 9 * u);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath();
        ctx.arc(cx - 7 * u, ground - 9 * u, 4 * u, 0, Math.PI * 2);
        ctx.fill();
      } else {
        fruit(ctx, cx, ground - 6 * u, 7 * u, '#f9a825', false);
      }
    } else if (crop.id === 'mushroom') {
      const h = big ? 26 : 16;
      ctx.fillStyle = '#f5efe0';
      ctx.fillRect(cx - 4 * u, ground - h * u, 8 * u, h * u);
      ctx.fillStyle = '#d84315';
      ctx.beginPath();
      ctx.arc(cx, ground - h * u, (big ? 16 : 11) * u, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#fff';
      const dots = [[-8, -6], [4, -10], [9, -4]];
      for (let i = 0; i < dots.length; i++) {
        ctx.beginPath();
        ctx.arc(cx + dots[i][0] * u, ground - h * u + dots[i][1] * u, 2.5 * u, 0, Math.PI * 2);
        ctx.fill();
      }
      if (big) {
        ctx.fillStyle = '#f5efe0';
        ctx.fillRect(cx + 16 * u, ground - 14 * u, 6 * u, 14 * u);
        ctx.fillStyle = '#e64a19';
        ctx.beginPath();
        ctx.arc(cx + 19 * u, ground - 14 * u, 10 * u, Math.PI, 0);
        ctx.fill();
      }
    } else if (crop.id === 'frostberry') {
      stem(ctx, cx, ground, ground - (big ? 30 : 20) * u, crop.leaf, 3);
      leaf(ctx, cx, ground - 12 * u, 20 * u, -0.8, crop.leaf);
      leaf(ctx, cx, ground - 20 * u, 20 * u, 0.8, '#7d9b8a');
      if (big) {
        fruit(ctx, cx - 11 * u, ground - 18 * u, 7 * u, crop.color, true);
        fruit(ctx, cx + 10 * u, ground - 24 * u, 7 * u, '#a8c8f0', true);
        fruit(ctx, cx + 1 * u, ground - 12 * u, 6 * u, crop.color, true);
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.beginPath();
        ctx.arc(cx - 4 * u, ground - 30 * u, 2 * u, 0, Math.PI * 2);
        ctx.arc(cx + 12 * u, ground - 14 * u, 2 * u, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (crop.id === 'kale') {
      // Ruffled leaves with pale frosty edges.
      for (let i = -1; i <= 1; i++) {
        ctx.fillStyle = i === 0 ? crop.leaf : '#3d7a5c';
        ctx.beginPath();
        ctx.ellipse(cx + i * 12 * u, ground - (big ? 16 : 10) * u, 12 * u, (big ? 20 : 13) * u, i * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#dcefe2';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx + i * 12 * u, ground - (big ? 16 : 10) * u, 12 * u, (big ? 20 : 13) * u, i * 0.35, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (big) {
        fruit(ctx, cx, ground - 30 * u, 4 * u, '#eaf6ee', false);
      }
    }
    // Mature sparkle. (Wilted crops never reach here: drawCrop handles them.)
    if (big) {
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + cx);
      ctx.fillStyle = 'rgba(255,236,140,' + (0.35 + 0.45 * tw).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(cx + 20 * u, ground - 26 * u, 2.5 * u, 0, Math.PI * 2);
      ctx.arc(cx - 22 * u, ground - 18 * u, 2 * u, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return { drawCrop: drawCrop };
})();
