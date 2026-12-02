// Willowmere Garden — main loop, state machine, clicks, render.
// Classic script: loads after settings, rng, logic, audio, input, plants,
// world and hud, and wires them together.
(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  canvas.width = WG.CANVAS_W;
  canvas.height = WG.CANVAS_H;

  const rand = WG_RNG.mulberry32(20261202);
  const layout = WGHUD.computeLayout();
  const ambient = WGWorld.makeParticles(WG_RNG.mulberry32(77), 28);

  const game = {
    state: WGLogic.newGame(20261202),
    mode: 'menu', // menu | play | pause | end
    mouse: { x: -1, y: -1 },
    hoverPlot: -1,
    floats: [],
    time: 0,
    watering: false,
    rand: rand,
  };

  function plotRect(i) {
    const g = WG.GARDEN;
    const col = i % g.cols;
    const row = Math.floor(i / g.cols);
    return {
      x: g.x + col * (g.cell + g.gap),
      y: g.y + row * (g.cell + g.gap),
      w: g.cell,
      h: g.cell,
    };
  }

  function plotAt(x, y) {
    for (let i = 0; i < game.state.plots.length; i++) {
      const r = plotRect(i);
      if (WGHUD.inRect(r, x, y)) return i;
    }
    return -1;
  }

  function addFloat(x, y, text, color) {
    game.floats.push({ x: x, y: y, text: text, color: color || '#fff', life: 1 });
    if (game.floats.length > 12) game.floats.shift();
  }

  function startGame() {
    game.state = WGLogic.newGame(20261202);
    game.mode = 'play';
    game.floats = [];
    WGAudio.day();
  }

  function endDay() {
    if (game.mode !== 'play' || game.state.over) return;
    const res = WGLogic.endDay(game.state, game.rand);
    if (!res.ok) return;
    WGAudio.day();
    if (res.weather === 'rain') WGAudio.rain();
    const s = game.state;
    if (s.over) {
      game.mode = 'end';
      if (s.won) WGAudio.coin();
      return;
    }
    const ev = res.events;
    if (ev.wilted > 0) addFloat(640, 200, ev.wilted + ' crop(s) wilted — no water!', '#e2574c');
    else if (ev.matured > 0) addFloat(640, 200, ev.matured + ' crop(s) ripe! Pick them!', '#ffd94a');
    else if (res.weather === 'rain') addFloat(640, 200, 'Rain! Every bed watered, can refilled.', '#7fb3e8');
  }

  function actOnPlot(i) {
    const st = game.state;
    const r = plotRect(i);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    if (st.tool === WG.TOOLS.HOE) {
      const res = WGLogic.tillPlot(st, i);
      if (res.ok) {
        WGAudio.till();
        addFloat(cx, r.y + 8, 'Tilled', '#d8c9a8');
      } else WGAudio.error();
    } else if (st.tool === WG.TOOLS.CAN) {
      const res = WGLogic.waterPlot(st, i);
      if (res.ok) {
        WGAudio.water();
        game.watering = true;
        setTimeout(function () { game.watering = false; }, 350);
        addFloat(cx, r.y + 8, 'Watered', '#7fb3e8');
      } else {
        WGAudio.error();
        if (res.reason === 'can empty') addFloat(cx, r.y + 8, 'Can is empty — visit the well!', '#e2574c');
      }
    } else if (st.tool === WG.TOOLS.HAND) {
      const p = st.plots[i];
      if (p.wilted) {
        const res = WGLogic.clearPlot(st, i);
        if (res.ok) {
          WGAudio.till();
          addFloat(cx, r.y + 8, 'Cleared', '#d8c9a8');
        }
      } else {
        const res = WGLogic.harvestPlot(st, i);
        if (res.ok) {
          WGAudio.harvest();
          const crop = WGLogic.cropById(res.cropId);
          addFloat(cx, r.y + 8, '+' + crop.name, '#ffd94a');
        } else WGAudio.error();
      }
    } else if (st.tool === 'seed') {
      const crop = WG.CROPS[st.selectedSeed];
      const res = WGLogic.plantPlot(st, i, crop.id);
      if (res.ok) {
        WGAudio.plant();
        addFloat(cx, r.y + 8, crop.name + ' sown', '#b5d99a');
      } else {
        WGAudio.error();
        if (res.reason === 'no seeds') addFloat(cx, r.y + 8, 'No ' + crop.name + ' seeds — buy some!', '#e2574c');
        else if (res.reason === 'till first') addFloat(cx, r.y + 8, 'Hoe the soil first', '#e2574c');
      }
    }
  }

  function onClick(x, y) {
    if (game.mode === 'menu') {
      startGame();
      return;
    }
    if (game.mode === 'end') {
      startGame();
      return;
    }
    if (game.mode === 'pause') {
      game.mode = 'play';
      return;
    }
    const st = game.state;
    // Top bar.
    if (WGHUD.inRect(layout.endDay, x, y)) { endDay(); return; }
    if (WGHUD.inRect(layout.pause, x, y)) { game.mode = 'pause'; return; }
    if (WGHUD.inRect(layout.mute, x, y)) { WGAudio.toggleMute(); return; }
    // Tool buttons.
    for (let i = 0; i < layout.tools.length; i++) {
      if (WGHUD.inRect(layout.tools[i].rect, x, y)) {
        st.tool = layout.tools[i].id;
        WGAudio.plant();
        return;
      }
    }
    // Seed rows: buy chip vs select.
    for (let i = 0; i < layout.seeds.length; i++) {
      const row = layout.seeds[i];
      if (WGHUD.inRect(row.buyRect, x, y)) {
        const res = WGLogic.buySeed(st, WG.CROPS[i].id, 1);
        if (res.ok) WGAudio.coin();
        else WGAudio.error();
        return;
      }
      if (WGHUD.inRect(row.rect, x, y)) {
        st.tool = 'seed';
        st.selectedSeed = i;
        WGAudio.plant();
        return;
      }
    }
    // Sell.
    if (WGHUD.inRect(layout.sell, x, y)) {
      const res = WGLogic.sellHarvest(st);
      if (res.ok) {
        WGAudio.coin();
        addFloat(1160, 480, '+$' + res.value, '#ffd94a');
      } else WGAudio.error();
      return;
    }
    // Pond: refill the can.
    if (WGHUD.inRect(layout.pond, x, y)) {
      if (st.tool === WG.TOOLS.CAN) {
        const res = WGLogic.refillCan(st);
        if (res.ok) {
          WGAudio.water();
          addFloat(layout.pond.x + 108, layout.pond.y - 8, 'Can refilled!', '#7fb3e8');
        } else WGAudio.error();
      }
      return;
    }
    // Plots.
    const i = plotAt(x, y);
    if (i >= 0) actOnPlot(i);
  }

  function onMove(x, y) {
    game.mouse.x = x;
    game.mouse.y = y;
    game.hoverPlot = plotAt(x, y);
  }

  WGInput.attach(canvas, {
    onClick: onClick,
    onMove: onMove,
    onTool: function (t) {
      if (game.mode === 'play') game.state.tool = t;
    },
    onSeedKey: function (i) {
      if (game.mode === 'play' && i >= 0 && i < 8) {
        game.state.tool = 'seed';
        game.state.selectedSeed = i;
      }
    },
    onEndDay: endDay,
    onPause: function () {
      if (game.mode === 'play') game.mode = 'pause';
      else if (game.mode === 'pause') game.mode = 'play';
    },
    onMute: function () { WGAudio.toggleMute(); },
    onConfirm: function () {
      if (game.mode === 'menu' || game.mode === 'end') startGame();
    },
  });

  function render() {
    const st = game.state;
    const season = WGLogic.seasonOf(st.day);
    WGWorld.drawSky(ctx, season, st.weather, game.time);
    WGWorld.drawGround(ctx, season);
    WGWorld.drawFence(ctx);
    WGWorld.drawWillow(ctx, game.time);
    // Plots.
    for (let i = 0; i < st.plots.length; i++) {
      const r = plotRect(i);
      const p = st.plots[i];
      const centre = WGWorld.drawPlotSoil(ctx, r.x, r.y, r.w, p, i === game.hoverPlot && game.mode === 'play');
      if (p.cropId) {
        const crop = WGLogic.cropById(p.cropId);
        WGPlants.drawCrop(ctx, crop, p.stage, centre.cx, centre.cy, r.w, game.time, p.wilted);
      }
      if (p.wilted) {
        ctx.fillStyle = 'rgba(60,30,10,0.55)';
        ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('WILTED', centre.cx, r.y + r.h - 6);
      }
    }
    WGWorld.drawPond(ctx, game.time, season);
    WGWorld.drawParticles(ctx, ambient, season, st.weather, game.time);
    // HUD.
    WGHUD.drawTopBar(ctx, st, layout);
    WGHUD.drawLeftPanel(ctx, st, layout);
    WGHUD.drawRightPanel(ctx, st, layout);
    WGHUD.drawFloats(ctx, game.floats);
    // Watering can follows the cursor when it is the active tool.
    if (game.mode === 'play' && st.tool === WG.TOOLS.CAN && game.mouse.x >= 0) {
      WGHUD.drawCanCursor(ctx, game.mouse.x, game.mouse.y, st.canWater, game.watering);
    }
    if (game.mode === 'menu') WGHUD.drawMenu(ctx, st);
    else if (game.mode === 'pause') WGHUD.drawPause(ctx);
    else if (game.mode === 'end') WGHUD.drawEnd(ctx, st);
  }

  let last = 0;
  function loop(ts) {
    const dt = Math.min(0.1, (ts - last) / 1000 || 0);
    last = ts;
    game.time += dt;
    for (let i = game.floats.length - 1; i >= 0; i--) {
      const f = game.floats[i];
      f.y -= dt * 28;
      f.life -= dt * 0.7;
      if (f.life <= 0) game.floats.splice(i, 1);
    }
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  window.__willowmereGame = game;
})();
