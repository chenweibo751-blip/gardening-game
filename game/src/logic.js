// Willowmere Garden — pure game logic. No DOM, no canvas: node can require it
// and test it. main.js owns the render loop and calls into here.
const WGLogic = (function () {
  const CROPS = WG.CROPS;
  const PLOT_COUNT = WG.GARDEN.cols * WG.GARDEN.rows;

  function cropById(id) {
    for (let i = 0; i < CROPS.length; i++) if (CROPS[i].id === id) return CROPS[i];
    return null;
  }

  function seasonOf(day) {
    return Math.min(3, Math.floor((day - 1) / WG.DAYS_PER_SEASON));
  }

  function dayInSeason(day) {
    return ((day - 1) % WG.DAYS_PER_SEASON) + 1;
  }

  function newPlot() {
    return { tilled: false, cropId: null, stage: 0, progress: 0, watered: false, dryStreak: 0, wilted: false };
  }

  function newGame(seed) {
    const plots = [];
    for (let i = 0; i < PLOT_COUNT; i++) plots.push(newPlot());
    return {
      seed: seed,
      day: 1,
      coins: WG.START_COINS,
      earned: 0,
      harvested: 0,
      canWater: WG.CAN_CAPACITY,
      tool: WG.TOOLS.HOE,
      selectedSeed: 0,
      seeds: { radish: 3, pea: 3, tomato: 0, melon: 0, pumpkin: 0, mushroom: 0, frostberry: 0, kale: 0 },
      harvest: {},
      plots: plots,
      weather: 'sunny',
      over: false,
      won: false,
    };
  }

  // Growth per watered day: 1 in season, 0.5 out of season (per stage threshold).
  function growthRate(crop, day) {
    return crop.season === seasonOf(day) ? 1 : 0.5;
  }

  function tillPlot(state, i) {
    const p = state.plots[i];
    if (!p || p.tilled) return { ok: false, reason: 'already tilled' };
    p.tilled = true;
    p.cropId = null;
    p.stage = 0;
    p.progress = 0;
    p.watered = false;
    p.dryStreak = 0;
    p.wilted = false;
    return { ok: true };
  }

  function plantPlot(state, i, cropId) {
    const p = state.plots[i];
    const crop = cropById(cropId);
    if (!p || !crop) return { ok: false, reason: 'no such crop' };
    if (!p.tilled) return { ok: false, reason: 'till first' };
    if (p.cropId) return { ok: false, reason: 'occupied' };
    if ((state.seeds[cropId] || 0) < 1) return { ok: false, reason: 'no seeds' };
    state.seeds[cropId] -= 1;
    p.cropId = cropId;
    p.stage = 0;
    p.progress = 0;
    p.dryStreak = 0;
    p.wilted = false;
    return { ok: true };
  }

  function waterPlot(state, i) {
    const p = state.plots[i];
    if (!p || !p.tilled) return { ok: false, reason: 'not tilled' };
    if (!p.cropId) return { ok: false, reason: 'nothing planted' };
    if (p.wilted) return { ok: false, reason: 'wilted' };
    if (p.watered) return { ok: false, reason: 'already wet' };
    if (state.canWater < 1) return { ok: false, reason: 'can empty' };
    state.canWater -= 1;
    p.watered = true;
    return { ok: true };
  }

  function harvestPlot(state, i) {
    const p = state.plots[i];
    if (!p || !p.cropId) return { ok: false, reason: 'nothing here' };
    if (p.stage < 3) return { ok: false, reason: 'not ripe' };
    const id = p.cropId;
    state.harvest[id] = (state.harvest[id] || 0) + 1;
    state.harvested += 1;
    p.cropId = null;
    p.stage = 0;
    p.progress = 0;
    p.watered = false;
    p.dryStreak = 0;
    p.wilted = false;
    return { ok: true, cropId: id };
  }

  function clearPlot(state, i) {
    const p = state.plots[i];
    if (!p || !p.wilted) return { ok: false, reason: 'nothing to clear' };
    p.cropId = null;
    p.stage = 0;
    p.progress = 0;
    p.watered = false;
    p.dryStreak = 0;
    p.wilted = false;
    return { ok: true };
  }

  function buySeed(state, cropId, n) {
    const crop = cropById(cropId);
    if (!crop) return { ok: false, reason: 'no such crop' };
    const count = n || 1;
    const cost = crop.seedPrice * count;
    if (state.coins < cost) return { ok: false, reason: 'not enough coins' };
    state.coins -= cost;
    state.seeds[cropId] = (state.seeds[cropId] || 0) + count;
    return { ok: true, cost: cost };
  }

  function harvestValue(state) {
    let total = 0;
    for (const id in state.harvest) {
      const crop = cropById(id);
      if (crop) total += state.harvest[id] * crop.sellPrice;
    }
    return total;
  }

  function sellHarvest(state) {
    const value = harvestValue(state);
    if (value <= 0) return { ok: false, reason: 'basket empty', value: 0 };
    state.harvest = {};
    state.coins += value;
    state.earned += value;
    return { ok: true, value: value };
  }

  function rollWeather(rand, seasonIdx) {
    const name = WG.SEASONS[seasonIdx];
    const pick = WG_RNG.pickWeighted(rand, WG.WEATHER[name]);
    return ['sunny', 'rain', 'cloudy'][pick];
  }

  // Advance one day: grow watered crops, dry out soil, wilt the thirsty,
  // roll tomorrow's weather. Rain waters every planted plot and refills the can.
  function endDay(state, rand) {
    if (state.over) return { ok: false, reason: 'year over' };
    const events = { grew: 0, wilted: 0, matured: 0 };
    for (let i = 0; i < state.plots.length; i++) {
      const p = state.plots[i];
      if (!p.cropId || p.wilted) continue;
      const crop = cropById(p.cropId);
      if (p.watered) {
        p.progress += growthRate(crop, state.day);
        p.watered = false;
        p.dryStreak = 0;
        events.grew += 1;
        while (p.stage < 3 && p.progress >= crop.daysPerStage) {
          p.progress -= crop.daysPerStage;
          p.stage += 1;
          if (p.stage === 3) events.matured += 1;
        }
        if (p.stage >= 3) p.progress = 0;
      } else {
        p.dryStreak += 1;
        if (p.dryStreak >= 2) {
          p.wilted = true;
          events.wilted += 1;
        }
      }
    }
    state.day += 1;
    if (state.day > WG.YEAR_DAYS) {
      state.over = true;
      state.won = state.coins >= WG.GOAL_COINS;
      return { ok: true, events: events, weather: null };
    }
    state.weather = rollWeather(rand, seasonOf(state.day));
    if (state.weather === 'rain') {
      for (let i = 0; i < state.plots.length; i++) {
        if (state.plots[i].cropId && !state.plots[i].wilted) state.plots[i].watered = true;
      }
      state.canWater = WG.CAN_CAPACITY;
    }
    return { ok: true, events: events, weather: state.weather };
  }

  function refillCan(state) {
    if (state.canWater >= WG.CAN_CAPACITY) return { ok: false, reason: 'already full' };
    state.canWater = WG.CAN_CAPACITY;
    return { ok: true };
  }

  function ripeCount(state) {
    let n = 0;
    for (let i = 0; i < state.plots.length; i++) {
      if (state.plots[i].cropId && state.plots[i].stage === 3 && !state.plots[i].wilted) n++;
    }
    return n;
  }

  function plantedCount(state) {
    let n = 0;
    for (let i = 0; i < state.plots.length; i++) if (state.plots[i].cropId) n++;
    return n;
  }

  return {
    cropById: cropById,
    seasonOf: seasonOf,
    dayInSeason: dayInSeason,
    newGame: newGame,
    newPlot: newPlot,
    growthRate: growthRate,
    tillPlot: tillPlot,
    plantPlot: plantPlot,
    waterPlot: waterPlot,
    harvestPlot: harvestPlot,
    clearPlot: clearPlot,
    buySeed: buySeed,
    harvestValue: harvestValue,
    sellHarvest: sellHarvest,
    rollWeather: rollWeather,
    endDay: endDay,
    refillCan: refillCan,
    ripeCount: ripeCount,
    plantedCount: plantedCount,
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = WGLogic;
