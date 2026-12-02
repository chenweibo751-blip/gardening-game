// Willowmere Garden — deterministic screenshot states for the maker.
// window.__shot('start' | 'mid' | 'harvest') puts the game into a fixed,
// reachable state; the render loop then draws it. Screenshots are real
// renders of the game's own code.
(function () {
  function setPlot(game, i, cropId, stage, watered) {
    const p = game.state.plots[i];
    p.tilled = true;
    p.cropId = cropId;
    p.stage = stage;
    p.progress = 0;
    p.watered = !!watered;
    p.dryStreak = 0;
    p.wilted = false;
  }

  function tillOnly(game, i) {
    const p = game.state.plots[i];
    p.tilled = true;
    p.cropId = null;
    p.stage = 0;
    p.progress = 0;
    p.watered = false;
    p.dryStreak = 0;
    p.wilted = false;
  }

  function freshState(game, day, weather) {
    game.state = WGLogic.newGame(20261202);
    game.state.day = day;
    game.state.weather = weather;
    game.floats = [];
    game.mode = 'play';
  }

  function shotStart(game) {
    freshState(game, 1, 'sunny');
    // A garden just begun: a few tilled beds with first sprouts.
    tillOnly(game, 0);
    tillOnly(game, 1);
    setPlot(game, 2, 'radish', 1, true);
    setPlot(game, 3, 'radish', 1, false);
    tillOnly(game, 6);
    setPlot(game, 7, 'pea', 1, true);
    tillOnly(game, 8);
    game.state.tool = WG.TOOLS.HOE;
    game.mode = 'menu';
    game.mouse.x = -1;
    game.mouse.y = -1;
    return true;
  }

  function shotMid(game) {
    freshState(game, 12, 'sunny');
    const st = game.state;
    st.coins = 86;
    st.earned = 46;
    st.canWater = 7;
    st.tool = WG.TOOLS.CAN;
    st.seeds = { radish: 2, pea: 1, tomato: 4, melon: 2, pumpkin: 0, mushroom: 0, frostberry: 0, kale: 0 };
    st.harvest = { tomato: 3, radish: 2 };
    st.harvested = 5;
    // Mixed stages across the beds: seeds, sprouts, growing, mature.
    setPlot(game, 0, 'tomato', 2, true);
    setPlot(game, 1, 'tomato', 3, true);
    setPlot(game, 2, 'melon', 2, true);
    setPlot(game, 3, 'melon', 1, false);
    setPlot(game, 4, 'radish', 3, true);
    setPlot(game, 5, 'tomato', 0, true);
    setPlot(game, 6, 'pea', 2, true);
    setPlot(game, 7, 'tomato', 3, true);
    setPlot(game, 8, 'melon', 3, false);
    setPlot(game, 9, 'radish', 1, true);
    setPlot(game, 10, 'tomato', 1, false);
    setPlot(game, 11, 'pea', 3, true);
    tillOnly(game, 12);
    setPlot(game, 13, 'melon', 2, true);
    setPlot(game, 14, 'tomato', 2, false);
    tillOnly(game, 15);
    setPlot(game, 16, 'radish', 0, true);
    setPlot(game, 17, 'tomato', 3, true);
    setPlot(game, 18, 'pea', 1, false);
    setPlot(game, 19, 'melon', 1, true);
    setPlot(game, 20, 'tomato', 2, true);
    tillOnly(game, 21);
    setPlot(game, 22, 'radish', 2, true);
    setPlot(game, 23, 'tomato', 3, false);
    // Watering can in hand, hovering over a thirsty bed.
    game.mouse.x = 248 + 1 * (124 + 10) + 62;
    game.mouse.y = 80 + 1 * (124 + 10) + 62;
    game.hoverPlot = 7;
    game.watering = true;
    return true;
  }

  function shotHarvest(game) {
    freshState(game, 28, 'sunny');
    const st = game.state;
    st.coins = 214;
    st.earned = 174;
    st.canWater = 12;
    st.tool = WG.TOOLS.HAND;
    st.seeds = { radish: 0, pea: 0, tomato: 1, melon: 0, pumpkin: 3, mushroom: 2, frostberry: 0, kale: 0 };
    st.harvest = { pumpkin: 6, tomato: 5, melon: 3 };
    st.harvested = 14;
    // Golden autumn: beds full of ripe pumpkins, tomatoes and melons.
    const ripe = ['pumpkin', 'tomato', 'melon', 'pumpkin', 'tomato', 'pumpkin'];
    for (let i = 0; i < 18; i++) {
      setPlot(game, i, ripe[i % ripe.length], 3, i % 3 === 0);
    }
    setPlot(game, 18, 'pumpkin', 2, true);
    setPlot(game, 19, 'mushroom', 2, false);
    setPlot(game, 20, 'tomato', 2, true);
    setPlot(game, 21, 'pumpkin', 1, false);
    setPlot(game, 22, 'mushroom', 3, true);
    setPlot(game, 23, 'tomato', 3, true);
    game.mouse.x = -1;
    game.mouse.y = -1;
    game.hoverPlot = -1;
    return true;
  }

  window.__shot = function (name) {
    const game = window.__willowmereGame;
    if (!game) return false;
    if (name === 'start') return shotStart(game);
    if (name === 'mid') return shotMid(game);
    if (name === 'harvest') return shotHarvest(game);
    return false;
  };
})();
