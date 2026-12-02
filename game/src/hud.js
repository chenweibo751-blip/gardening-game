// Willowmere Garden — HUD: top bar, tool + seed panel, season calendar,
// harvest basket, overlays, and the watering can that follows the cursor.
const WGHUD = (function () {
  const PANEL = '#fff8e7';
  const PANEL_EDGE = '#8a6b45';
  const INK = '#4a3220';
  const ACCENT = '#5d8a45';

  function panel(ctx, x, y, w, h) {
    ctx.fillStyle = PANEL;
    WGWorld.roundRect(ctx, x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = PANEL_EDGE;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function button(ctx, r, label, active, disabled) {
    ctx.fillStyle = disabled ? '#d8cdb8' : active ? '#7fb069' : '#f3e6c8';
    WGWorld.roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = active ? '#3e6b2f' : PANEL_EDGE;
    ctx.lineWidth = active ? 3 : 1.5;
    ctx.stroke();
    ctx.fillStyle = disabled ? '#9a8a72' : INK;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 1);
  }

  function computeLayout() {
    const L = {};
    // Tool buttons, left panel.
    L.tools = [
      { id: WG.TOOLS.HOE, label: 'Hoe · 1', rect: { x: 20, y: 108, w: 96, h: 40 } },
      { id: WG.TOOLS.CAN, label: 'Can · 2', rect: { x: 124, y: 108, w: 96, h: 40 } },
      { id: WG.TOOLS.HAND, label: 'Hand · 3', rect: { x: 20, y: 156, w: 200, h: 40 } },
    ];
    // Seed rows.
    L.seeds = [];
    for (let i = 0; i < 8; i++) {
      const y = 268 + i * 56;
      L.seeds.push({
        index: i,
        rect: { x: 20, y: y, w: 200, h: 50 },
        buyRect: { x: 176, y: y + 8, w: 36, h: 34 },
      });
    }
    // Top bar buttons.
    L.endDay = { x: 1056, y: 12, w: 120, h: 40 };
    L.pause = { x: 1184, y: 12, w: 40, h: 40 };
    L.mute = { x: 1232, y: 12, w: 40, h: 40 };
    // Right panel sell button.
    L.sell = { x: 1068, y: 540, w: 192, h: 44 };
    // Pond (well) rect, from settings.
    L.pond = { x: WG.POND.x, y: WG.POND.y, w: WG.POND.w, h: WG.POND.h };
    return L;
  }

  function inRect(r, x, y) {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  }

  function drawCropDot(ctx, crop, x, y, r) {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(x, y - r - 2, r * 0.45, r * 0.6, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawTopBar(ctx, state, layout) {
    ctx.fillStyle = 'rgba(60, 42, 20, 0.85)';
    ctx.fillRect(0, 0, WG.CANVAS_W, WG.TOP_H);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('🌿 Willowmere Garden', 16, 32);
    // Coins.
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.arc(330, 32, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6b00';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('$', 330, 33);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(String(state.coins), 350, 32);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText('earned $' + state.earned, 420, 33);
    // Day / season / weather.
    const season = WGLogic.seasonOf(state.day);
    const weatherIcon = state.weather === 'rain' ? '🌧' : state.weather === 'cloudy' ? '☁' : '☀';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      'Day ' + state.day + ' / 40 · ' + WG.SEASONS[season] + ' ' + WG.SEASON_CN[season] +
      ' · Day ' + WGLogic.dayInSeason(state.day) + ' · ' + weatherIcon + ' ' + state.weather,
      760, 26
    );
    // Goal progress.
    const gw = 200;
    const gx = 660;
    const gy = 46;
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    WGWorld.roundRect(ctx, gx, gy, gw, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#ffd94a';
    const frac = Math.min(1, state.coins / WG.GOAL_COINS);
    WGWorld.roundRect(ctx, gx, gy, Math.max(10, gw * frac), 10, 5);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Goal $' + WG.GOAL_COINS, gx - 8, gy + 9);
    button(ctx, layout.endDay, 'End Day ⏎', false, state.over);
    button(ctx, layout.pause, 'II', false, false);
    button(ctx, layout.mute, WGAudio.isMuted() ? '✕' : '♪', false, false);
  }

  function drawLeftPanel(ctx, state, layout) {
    panel(ctx, 8, 72, 224, 716);
    ctx.fillStyle = INK;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('TOOLS', 20, 98);
    for (let i = 0; i < layout.tools.length; i++) {
      const t = layout.tools[i];
      button(ctx, t.rect, t.label, state.tool === t.id, false);
    }
    // Watering can level.
    ctx.fillStyle = INK;
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Watering can: ' + state.canWater + ' / ' + WG.CAN_CAPACITY, 20, 216);
    ctx.fillStyle = '#d8cdb8';
    WGWorld.roundRect(ctx, 20, 224, 200, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#4a90d9';
    WGWorld.roundRect(ctx, 20, 224, 200 * (state.canWater / WG.CAN_CAPACITY), 12, 6);
    ctx.fill();
    ctx.fillStyle = '#8a6b45';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Refill at the well (the pond).', 20, 254);
    ctx.fillText('Rain refills it too.', 20, 270);

    ctx.fillStyle = INK;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SEED POUCH', 20, 292);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#8a6b45';
    ctx.fillText('Click a row to plant it.', 20, 308);
    const season = WGLogic.seasonOf(state.day);
    for (let i = 0; i < 8; i++) {
      const crop = WG.CROPS[i];
      const row = layout.seeds[i];
      const selected = state.tool === 'seed' && state.selectedSeed === i;
      ctx.fillStyle = selected ? '#dcebc8' : '#fbf3dd';
      WGWorld.roundRect(ctx, row.rect.x, row.rect.y, row.rect.w, row.rect.h, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? '#3e6b2f' : '#d8c9a8';
      ctx.lineWidth = selected ? 2.5 : 1;
      ctx.stroke();
      drawCropDot(ctx, crop, row.rect.x + 20, row.rect.y + 25, 11);
      ctx.fillStyle = INK;
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(crop.name, row.rect.x + 38, row.rect.y + 20);
      ctx.fillStyle = INK;
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('×' + (state.seeds[crop.id] || 0), row.rect.x + 148, row.rect.y + 20);
      ctx.font = '11px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = crop.season === season ? '#3e6b2f' : '#b08030';
      ctx.fillText(
        (crop.season === season ? '● in season' : '○ ' + WG.SEASONS[crop.season]) +
        ' · ' + crop.daysPerStage + 'd/stage',
        row.rect.x + 38, row.rect.y + 38
      );
      const afford = state.coins >= crop.seedPrice;
      button(ctx, row.buyRect, '$' + crop.seedPrice, false, !afford);
    }
    // Hint.
    ctx.fillStyle = '#8a6b45';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Keys: 1 hoe · 2 can · 3 hand', 20, 736);
    ctx.fillText('4–0 pick a seed · Space ends the day', 20, 754);
    ctx.fillText('P pause · M mute', 20, 772);
  }

  function drawRightPanel(ctx, state, layout) {
    panel(ctx, 1056, 72, 216, 528);
    ctx.fillStyle = INK;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SEASON CALENDAR', 1068, 98);
    const season = WGLogic.seasonOf(state.day);
    const dis = WGLogic.dayInSeason(state.day);
    for (let s = 0; s < 4; s++) {
      const y = 112 + s * 56;
      const current = s === season;
      ctx.fillStyle = current ? '#dcebc8' : '#fbf3dd';
      WGWorld.roundRect(ctx, 1068, y, 192, 48, 8);
      ctx.fill();
      ctx.strokeStyle = current ? '#3e6b2f' : '#d8c9a8';
      ctx.lineWidth = current ? 2.5 : 1;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(WG.SEASONS[s] + ' ' + WG.SEASON_CN[s], 1076, y + 18);
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillStyle = '#8a6b45';
      const pair = WG.CROPS.filter(function (c) { return c.season === s; });
      ctx.fillText(pair[0].name + ' · ' + pair[1].name, 1076, y + 36);
      // 10 day cells.
      for (let d = 0; d < 10; d++) {
        const cx = 1180 + d * 7.5;
        const isToday = current && d + 1 === dis;
        const isPast = s < season || (current && d + 1 < dis);
        ctx.fillStyle = isToday ? '#e8a100' : isPast ? '#b9c48f' : '#e8ddc0';
        ctx.beginPath();
        ctx.arc(cx, y + 14, isToday ? 4.5 : 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Harvest basket.
    ctx.fillStyle = INK;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText('HARVEST BASKET', 1068, 364);
    let y = 384;
    let any = false;
    let shown = 0;
    for (let i = 0; i < WG.CROPS.length; i++) {
      const crop = WG.CROPS[i];
      const n = state.harvest[crop.id] || 0;
      if (!n) continue;
      any = true;
      shown++;
      if (shown > 5) continue;
      drawCropDot(ctx, crop, 1080, y + 8, 8);
      ctx.fillStyle = INK;
      ctx.font = '14px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(crop.name + ' ×' + n, 1094, y + 13);
      ctx.textAlign = 'right';
      ctx.fillText('$' + n * crop.sellPrice, 1248, y + 13);
      y += 22;
    }
    if (shown > 5) {
      ctx.fillStyle = '#8a6b45';
      ctx.font = '12px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('…and ' + (shown - 5) + ' more in the basket', 1068, y + 13);
    }
    if (!any) {
      ctx.fillStyle = '#8a6b45';
      ctx.font = '13px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Nothing harvested yet.', 1068, 388);
      ctx.fillText('Ripe crops glow — pick them', 1068, 406);
      ctx.fillText('with the Hand.', 1068, 424);
    }
    const value = WGLogic.harvestValue(state);
    button(ctx, layout.sell, value > 0 ? 'Sell All · $' + value : 'Sell All', false, value <= 0);
    ctx.fillStyle = '#8a6b45';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Harvested: ' + state.harvested + ' crops', 1068, 524);
  }

  function drawFloats(ctx, floats) {
    ctx.textAlign = 'center';
    for (let i = 0; i < floats.length; i++) {
      const f = floats[i];
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawCanCursor(ctx, x, y, water, active) {
    if (x < 0 || y < 0) return;
    ctx.save();
    ctx.translate(x, y);
    // Can body.
    ctx.fillStyle = '#4a90d9';
    WGWorld.roundRect(ctx, -6, -14, 34, 24, 6);
    ctx.fill();
    ctx.strokeStyle = '#2f6aa8';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Spout.
    ctx.strokeStyle = '#2f6aa8';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(26, -6);
    ctx.lineTo(44, 2);
    ctx.stroke();
    // Handle.
    ctx.beginPath();
    ctx.moveTo(-6, -10);
    ctx.quadraticCurveTo(-20, -12, -18, 2);
    ctx.stroke();
    // Water level window.
    ctx.fillStyle = '#bfe0ff';
    ctx.fillRect(0, -10, 22, 16 * (water / WG.CAN_CAPACITY));
    // Droplets when watering.
    if (active) {
      ctx.fillStyle = 'rgba(120,180,255,0.9)';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(44 + i * 5, 8 + i * 7, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function overlay(ctx, title, lines, foot) {
    ctx.fillStyle = 'rgba(30, 24, 12, 0.62)';
    ctx.fillRect(0, 0, WG.CANVAS_W, WG.CANVAS_H);
    ctx.fillStyle = '#fff8e7';
    WGWorld.roundRect(ctx, 290, 170, 700, 440, 18);
    ctx.fill();
    ctx.strokeStyle = '#8a6b45';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 640, 250);
    ctx.font = '17px system-ui, sans-serif';
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 640, 300 + i * 30);
    }
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillStyle = ACCENT;
    ctx.fillText(foot, 640, 300 + lines.length * 30 + 26);
  }

  function drawMenu(ctx, state) {
    overlay(ctx, '🌿 Willowmere Garden', [
      'A four-season garden by the willow lake. Till the soil, sow seeds,',
      'water them through sun and rain, and harvest before the year ends.',
      '',
      'Hoe the beds · plant seeds · water daily · harvest when ripe.',
      'Crops grow only on watered days. Two dry days and they wilt.',
      'Each crop loves its own season — out of season it grows half as fast.',
      'Sell your harvest and reach $' + WG.GOAL_COINS + ' by Day 40 to win the year.',
    ], 'Click or press Enter to start');
  }

  function drawPause(ctx) {
    overlay(ctx, 'Paused', ['Take a breath. The garden waits.'], 'Press P or Esc to continue');
  }

  function drawEnd(ctx, state) {
    const title = state.won ? '🏆 A Bountiful Year!' : "The Year's End";
    overlay(ctx, title, [
      'Coins: $' + state.coins + '  (goal was $' + WG.GOAL_COINS + ')',
      'Earned from sales: $' + state.earned,
      'Crops harvested: ' + state.harvested,
      state.won
        ? 'The market stall overflows — Willowmere eats well this winter.'
        : 'Short of the goal — the soil remembers. Try another year.',
    ], 'Press Enter to plant a new year');
  }

  return {
    computeLayout: computeLayout,
    inRect: inRect,
    drawTopBar: drawTopBar,
    drawLeftPanel: drawLeftPanel,
    drawRightPanel: drawRightPanel,
    drawFloats: drawFloats,
    drawCanCursor: drawCanCursor,
    drawMenu: drawMenu,
    drawPause: drawPause,
    drawEnd: drawEnd,
  };
})();
