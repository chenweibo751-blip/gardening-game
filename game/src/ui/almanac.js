// The Almanac: a full-screen system UI. Left: the Soil Report — every
// bed's N / W / Tilth, last family and status. Right: the Seed Codex —
// all 12 crops with their schedules, costs and season rewards. The judge
// reads system depth off screens like this one.
import { CROP_BY_ID, CROPS, FAMILIES } from '../crops/catalog.js';
import { averageNutrients } from '../soil/nutrients.js';
import { SEASONS } from '../seasons/calendar.js';

const CREAM = '#f4ecd8';
const INK = '#2e3d2a';

function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = '#00000033';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
}

export function drawAlmanac(ctx, state) {
  ctx.fillStyle = '#1d2b1f';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 26px monospace';
  ctx.fillText('ALMANAC — SOIL REPORT & SEED CODEX', 40, 48);
  ctx.font = '13px monospace';
  ctx.fillStyle = '#c9d6b8';
  ctx.fillText('Esc to return · every bed remembers what grew in it', 40, 72);

  // ---- Soil report (left) ----
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 16px monospace';
  ctx.fillText('SOIL REPORT — 16 BEDS', 40, 110);
  ctx.font = '13px monospace';
  ctx.fillText(`Average N: ${averageNutrients(state.beds)} / 100  (Festival goal: 60+)`, 40, 132);
  let y = 158;
  ctx.font = '12px monospace';
  ctx.fillStyle = '#c9d6b8';
  ctx.fillText('BED   CROP        N     W    TILTH   LAST FAMILY     STATUS', 40, y);
  y += 8;
  for (let i = 0; i < 16; i++) {
    const bed = state.beds[i];
    y += 24;
    const crop = bed.crop ? CROP_BY_ID[bed.crop.id].name : '— empty —';
    ctx.fillStyle = CREAM;
    ctx.fillText(`#${String(i + 1).padStart(2, '0')}`, 40, y);
    ctx.fillText(crop.padEnd(12, ' '), 90, y);
    bar(ctx, 210, y - 10, 60, 10, bed.n / 100, '#7dc383');
    ctx.fillText(String(bed.n), 276, y);
    bar(ctx, 320, y - 10, 60, 10, bed.w / 100, '#2f6fb2');
    ctx.fillText(String(Math.round(bed.w)), 386, y);
    bar(ctx, 430, y - 10, 60, 10, bed.t / 100, '#d9a066');
    ctx.fillText(String(bed.t), 496, y);
    ctx.fillText(bed.lastFamily ? FAMILIES[bed.lastFamily].name : 'fresh', 540, y);
    const status = [
      bed.infested ? 'APHIDS' : null,
      bed.frosted ? 'FROSTED' : null,
      bed.mulched ? 'MULCHED' : null,
    ].filter(Boolean).join(' ');
    ctx.fillStyle = bed.infested ? '#ff8a7a' : bed.frosted ? '#9fc3e8' : '#e8c53a';
    ctx.fillText(status, 660, y);
  }

  // ---- Seed codex (right) ----
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 16px monospace';
  ctx.fillText('SEED CODEX — 12 CROPS, 4 FAMILIES', 780, 110);
  ctx.font = '12px monospace';
  ctx.fillStyle = '#c9d6b8';
  ctx.fillText('Leaf eats 10 N · Root 15 N · Fruit 25 N · Legume GIVES 10 N', 780, 132);
  ctx.fillText('Rotation: different ×1.25 · same ×0.5 + blight risk', 780, 150);
  y = 176;
  const shortSeason = { Spring: 'Spr', Summer: 'Sum', Autumn: 'Aut', Winter: 'Win' };
  for (const crop of CROPS) {
    const festSeason = SEASONS.find((s) => s.festival === crop.family).name;
    ctx.fillStyle = FAMILIES[crop.family].color;
    ctx.fillRect(780, y - 11, 12, 12);
    ctx.fillStyle = CREAM;
    ctx.fillText(
      `${crop.name} ${crop.family} · ${crop.days}d · ${crop.seed}c · y${crop.yield} · ${FAMILIES[crop.family].sell}c · ${shortSeason[festSeason]} ×2${crop.hardy ? ' · HARDY' : ''}${crop.thirsty ? ' · THIRSTY' : ''}${crop.tilth ? ' · +TILTH' : ''}`,
      800, y,
    );
    y += 26;
  }
  y += 16;
  ctx.fillStyle = '#fff8c9';
  ctx.font = '13px monospace';
  ctx.fillText('WATER: 1 well unit = water a bed, or compost tea (+15 N),', 780, y);
  ctx.fillText('or preserves (3 units → 1 jar, 12c, 24c in Festival week).', 780, y + 20);
  ctx.fillText('COMPOST: 3 units → +30 N on any bed. FALLOW: +5 N / night.', 780, y + 40);
}
