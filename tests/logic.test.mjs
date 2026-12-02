// Logic tests for Willowmere Garden v2. Run: node tests/logic.test.mjs
import { strict as assert } from 'node:assert';
import { CROP_BY_ID, growthStage } from '../game/src/crops/catalog.js';
import { createBeds, plantBed, harvestBed, isMature, overnightBeds } from '../game/src/crops/beds.js';
import { rotationMultiplier, harvestYield, compostBed, averageNutrients, plantNutrientCost } from '../game/src/soil/nutrients.js';
import { wellBudget, moistureDecay, waterBed, compostTea } from '../game/src/soil/water.js';
import { seasonFor, festivalFamily, YEAR_DAYS } from '../game/src/seasons/calendar.js';
import { frostRowFor, frostEta, applyFrost } from '../game/src/seasons/frost.js';
import { spawnAphids, spreadAphids, clearAphids, LADYBUG_COST } from '../game/src/seasons/pests.js';
import { buySeed, sellPrice, sellHarvest, brewPreserve, sellJar, buyMulch, compostFromHarvest } from '../game/src/market/economy.js';
import { makeGoals, goalProgress, checkGoals, finalScore } from '../game/src/market/festival.js';
import { makeRng } from '../game/src/util/rng.js';

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log('ok  ' + name);
  } catch (e) {
    console.error('FAIL ' + name + ': ' + e.message);
    process.exitCode = 1;
  }
}

function testState(day = 1) {
  return {
    day,
    coins: 100,
    jars: 0,
    well: wellBudget(day),
    wellMax: wellBudget(day),
    seeds: { lettuce: 5, carrot: 5, pea: 5, tomato: 5, pumpkin: 5, kale: 5, turnip: 5, lentil: 5 },
    harvest: {},
    beds: createBeds(),
    goals: makeGoals(),
    festivalFamily: festivalFamily(day),
    stats: { harvested: 0, festivalHarvests: 0, jarsBrewed: 0, earned: 0 },
    floats: [],
    log: [],
    rng: makeRng(7),
    over: false,
  };
}

// ---- soil memory / rotation ----
test('fresh soil pays rotation x1.25', () => {
  const bed = createBeds()[0];
  assert.equal(rotationMultiplier(bed, 'lettuce'), 1.25);
});
test('same family again pays x0.5', () => {
  const bed = createBeds()[0];
  bed.lastFamily = 'leaf';
  assert.equal(rotationMultiplier(bed, 'lettuce'), 0.5);
});
test('different family pays x1.25', () => {
  const bed = createBeds()[0];
  bed.lastFamily = 'leaf';
  assert.equal(rotationMultiplier(bed, 'carrot'), 1.25);
});
test('legumes GIVE nutrients (cost -10)', () => {
  assert.equal(plantNutrientCost('pea'), -10);
  assert.equal(plantNutrientCost('tomato'), 25);
});
test('planting a legume raises bed N', () => {
  const s = testState();
  s.beds[0].n = 50;
  assert.equal(plantBed(s, 0, 'pea'), null);
  assert.equal(s.beds[0].n, 60);
});
test('planting fruit on poor soil is refused', () => {
  const s = testState();
  s.beds[0].n = 10;
  assert.match(plantBed(s, 0, 'tomato'), /too poor/);
});
test('planting without seeds is refused', () => {
  const s = testState();
  s.seeds.lettuce = 0;
  assert.match(plantBed(s, 0, 'lettuce'), /No .* seeds/);
});
test('yield scales with soil N and halves when infested', () => {
  const rich = createBeds()[0];
  rich.n = 100;
  const poor = createBeds()[0];
  poor.n = 0;
  assert.ok(harvestYield(CROP_BY_ID.carrot, rich) > harvestYield(CROP_BY_ID.carrot, poor));
  const sick = createBeds()[0];
  sick.n = 100;
  sick.infested = true;
  assert.equal(harvestYield(CROP_BY_ID.carrot, sick), Math.round(harvestYield(CROP_BY_ID.carrot, rich) / 2));
});
test('compost adds +30 N', () => {
  const bed = createBeds()[0];
  bed.n = 40;
  compostBed(bed);
  assert.equal(bed.n, 70);
});

// ---- water ----
test('well budget by season: spring 14, summer 7, autumn 10, winter 8', () => {
  assert.equal(wellBudget(1), 14);
  assert.equal(wellBudget(8), 7);
  assert.equal(wellBudget(15), 10);
  assert.equal(wellBudget(22), 8);
});
test('watering costs 1 well unit and adds 40 moisture', () => {
  const s = testState();
  const before = s.well;
  const res = waterBed(s, s.beds[0]);
  assert.equal(res.ok, true);
  assert.equal(s.well, before - 1);
  assert.equal(s.beds[0].w, 90);
});
test('empty well refuses watering', () => {
  const s = testState();
  s.well = 0;
  assert.equal(waterBed(s, s.beds[0]).ok, false);
});
test('overwatering leaches 10 N', () => {
  const s = testState();
  s.beds[0].w = 95;
  s.beds[0].n = 60;
  const res = waterBed(s, s.beds[0]);
  assert.equal(res.leached, true);
  assert.equal(s.beds[0].n, 50);
});
test('compost tea costs 1 well for +15 N', () => {
  const s = testState();
  s.beds[0].n = 40;
  assert.equal(compostTea(s, s.beds[0]), true);
  assert.equal(s.beds[0].n, 55);
  assert.equal(s.well, wellBudget(1) - 1);
});
test('moisture decay: summer 40, spring 15', () => {
  assert.equal(moistureDecay(8), 40);
  assert.equal(moistureDecay(1), 15);
});

// ---- seasons / threats ----
test('season boundaries and festival families', () => {
  assert.equal(seasonFor(1).id, 'spring');
  assert.equal(seasonFor(7).id, 'spring');
  assert.equal(seasonFor(8).id, 'summer');
  assert.equal(seasonFor(15).id, 'autumn');
  assert.equal(seasonFor(22).id, 'winter');
  assert.equal(festivalFamily(1), 'leaf');
  assert.equal(festivalFamily(8), 'fruit');
  assert.equal(festivalFamily(15), 'root');
  assert.equal(festivalFamily(22), 'legume');
  assert.equal(YEAR_DAYS, 28);
});
test('frost row advances one row a day from day 17', () => {
  assert.equal(frostRowFor(16), -1);
  assert.equal(frostRowFor(17), 0);
  assert.equal(frostRowFor(18), 1);
  assert.equal(frostRowFor(20), 3);
  assert.equal(frostEta(15, 0), 2);
});
test('frost kills unprotected crops, mulch protects', () => {
  const s = testState(17);
  s.beds[0].crop = { id: 'lettuce', plantedDay: 16 };
  s.beds[1].crop = { id: 'lettuce', plantedDay: 16 };
  s.beds[1].mulched = true;
  const killed = applyFrost(s);
  assert.equal(killed.length, 1);
  assert.equal(s.beds[0].crop, null);
  assert.ok(s.beds[1].crop);
});
test('aphids spawn and spread to an adjacent bed', () => {
  const s = testState(3);
  const idx = spawnAphids(s, s.rng);
  assert.equal(s.beds[idx].infested, true);
  const hit = spreadAphids(s, s.rng);
  assert.equal(hit.length, 1);
  assert.equal(s.beds[hit[0]].infested, true);
});
test('ladybug clears aphids for 15 coins', () => {
  const s = testState(3);
  s.beds[2].infested = true;
  assert.equal(clearAphids(s, 2), true);
  assert.equal(s.coins, 100 - LADYBUG_COST);
  assert.equal(s.beds[2].infested, false);
});

// ---- economy ----
test('festival-family crops sell double in their season', () => {
  const s = testState(1); // spring: leaf x2
  assert.equal(sellPrice(s, 'lettuce'), 8);
  assert.equal(sellPrice(s, 'carrot'), 5);
});
test('selling harvest pays coins and removes units', () => {
  const s = testState(1);
  s.harvest.lettuce = 4;
  assert.equal(sellHarvest(s, 'lettuce', 4), 32);
  assert.equal(s.coins, 132);
  assert.equal(s.harvest.lettuce, 0);
});
test('brewing preserves needs 3 units and makes 1 jar', () => {
  const s = testState();
  s.harvest.carrot = 2;
  assert.equal(brewPreserve(s, 'carrot'), false);
  s.harvest.carrot = 3;
  assert.equal(brewPreserve(s, 'carrot'), true);
  assert.equal(s.jars, 1);
  assert.equal(s.harvest.carrot, 0);
});
test('jars sell 12, 24 in Festival week', () => {
  const s = testState(10);
  s.jars = 1;
  assert.equal(sellJar(s), 12);
  const w = testState(25);
  w.jars = 1;
  assert.equal(sellJar(w), 24);
});
test('mulch can be bought with coins or 2 harvested units', () => {
  const s = testState();
  assert.equal(buyMulch(s, 0), true);
  assert.equal(s.coins, 95);
  const t = testState();
  t.coins = 0;
  t.harvest.carrot = 2;
  assert.equal(buyMulch(t, 0), true);
  assert.equal(t.harvest.carrot, 0);
});
test('compost from harvest needs 3 units and adds 30 N', () => {
  const s = testState();
  s.beds[3].n = 20;
  s.harvest.lettuce = 3;
  assert.equal(compostFromHarvest(s, 'lettuce', 3), true);
  assert.equal(s.beds[3].n, 50);
});
test('buying seeds costs coins and adds a seed', () => {
  const s = testState();
  s.seeds.pumpkin = 0;
  assert.equal(buySeed(s, 'pumpkin'), true);
  assert.equal(s.coins, 92);
  assert.equal(s.seeds.pumpkin, 1);
});

// ---- growth / overnight ----
test('growth stages follow the crop schedule', () => {
  assert.equal(growthStage(CROP_BY_ID.lettuce, 0), 0);
  assert.equal(growthStage(CROP_BY_ID.lettuce, 1), 1);
  assert.equal(growthStage(CROP_BY_ID.lettuce, 2), 2);
  assert.equal(growthStage(CROP_BY_ID.pumpkin, 3), 1);
  assert.equal(growthStage(CROP_BY_ID.pumpkin, 6), 2);
});
test('overnight: wet crops grow, dry crops stall, empty beds fallow', () => {
  const s = testState(2);
  s.beds[0].crop = { id: 'carrot', plantedDay: 1 };
  s.beds[0].w = 80;
  s.beds[0].grown = 0;
  s.beds[1].w = 10; // dry, no crop
  s.beds[1].n = 40;
  overnightBeds(s);
  assert.equal(s.beds[0].grown, 1);
  assert.equal(s.beds[1].n, 45); // fallow +5
});
test('overnight: infested beds do not grow', () => {
  const s = testState(4);
  s.beds[0].crop = { id: 'carrot', plantedDay: 3 };
  s.beds[0].w = 80;
  s.beds[0].infested = true;
  overnightBeds(s);
  assert.equal(s.beds[0].grown, 0);
});
test('overnight: winter stalls non-hardy crops but not hardy ones', () => {
  const s = testState(23);
  s.beds[0].crop = { id: 'tomato', plantedDay: 22 };
  s.beds[0].w = 80;
  s.beds[1].crop = { id: 'kale', plantedDay: 22 };
  s.beds[1].w = 80;
  overnightBeds(s);
  assert.equal(s.beds[0].grown, 0);
  assert.equal(s.beds[1].grown, 1);
});
test('harvest only when mature, and records the family', () => {
  const s = testState();
  s.beds[0].crop = { id: 'lettuce', plantedDay: 1 };
  s.beds[0].grown = 1;
  assert.equal(harvestBed(s, 0), 0);
  s.beds[0].grown = 2;
  const n = harvestBed(s, 0);
  assert.ok(n >= 1);
  assert.equal(s.beds[0].crop, null);
  assert.equal(s.beds[0].lastFamily, 'leaf');
  assert.equal(isMature(s.beds[0]), false);
});

// ---- festival ----
test('festival goals track progress and complete', () => {
  const s = testState();
  s.stats.festivalHarvests = 10;
  s.stats.jarsBrewed = 5;
  checkGoals(s);
  assert.equal(s.goals[0].done, true);
  assert.equal(s.goals[2].done, true);
  assert.equal(s.goals[1].done, false);
  assert.match(goalProgress(s, s.goals[0]), /10 \/ 10/);
});
test('final score is coins + jars x12 + avgN x5 + goals x500', () => {
  const s = testState(28);
  s.coins = 100;
  s.jars = 2;
  for (const b of s.beds) b.n = 60;
  s.goals[0].done = true;
  const score = finalScore(s);
  assert.equal(score.total, 100 + 24 + 300 + 500);
  assert.equal(score.parts.length, 4);
});
test('average nutrients across beds', () => {
  const beds = createBeds();
  beds[0].n = 100;
  beds[1].n = 0;
  assert.equal(averageNutrients(beds), Math.round((100 + 14 * 70) / 16));
});

console.log(`\n${passed} logic tests passed`);
