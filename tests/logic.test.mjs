// tests/logic.test.mjs — pure-logic tests for Willowmere Garden v3.
// Run: node tests/logic.test.mjs
import { newGame, seasonOf, wellBudgetFor, festivalFamilyFor, avgN } from '../game/src/state.js';
import { cropById } from '../game/src/crops/catalog.js';
import { rotationMultiplier, yieldFor, plant, harvest, water, compost, brewTea } from '../game/src/soil/nutrients.js';
import { refillWell, makePreserves } from '../game/src/soil/water.js';
import { landAphids, spreadAphids, clearAphids } from '../game/src/seasons/pests.js';
import { frostRowFor, applyFrost, mulch } from '../game/src/seasons/frost.js';
import { endDay, growBed } from '../game/src/seasons/calendar.js';
import { buySeed, sellHarvest, sellJar, jarPriceFor } from '../game/src/market/economy.js';
import { goalStatus, finalScore } from '../game/src/market/festival.js';

let pass = 0, fail = 0;
function t(name, cond) {
  if (cond) { pass++; console.log('ok   ' + name); }
  else { fail++; console.log('FAIL ' + name); }
}
const rng = () => 0.5; // deterministic for tests

// --- seasons / well ---
t('season of day 1 is Spring', seasonOf(1) === 'Spring');
t('season of day 8 is Summer', seasonOf(8) === 'Summer');
t('season of day 15 is Autumn', seasonOf(15) === 'Autumn');
t('season of day 22 is Winter', seasonOf(22) === 'Winter');
t('well budget spring 14', wellBudgetFor(3) === 14);
t('well budget summer 7 (drought halves)', wellBudgetFor(10) === 7);
t('well budget autumn 10', wellBudgetFor(18) === 10);
t('well budget winter 8', wellBudgetFor(25) === 8);
t('festival family spring is Leaf', festivalFamilyFor(2) === 'Leaf');
t('festival family summer is Fruit', festivalFamilyFor(9) === 'Fruit');

// --- rotation ---
{
  const s = newGame();
  const bed = s.beds[0];
  bed.lastFamily = 'Leaf';
  t('rotation x1.25 for a different family', rotationMultiplier(bed, cropById('carrot')) === 1.25);
  t('rotation x0.5 for the same family', rotationMultiplier(bed, cropById('lettuce')) === 0.5);
  t('rotation x1 with no last crop', rotationMultiplier({ lastFamily: null }, cropById('lettuce')) === 1);
}

// --- planting costs / legume gives back ---
{
  const s = newGame();
  const bed = s.beds[0]; bed.n = 80;
  const r = plant(s, bed, cropById('tomato'), rng);
  t('fruit planting costs 25 N', r.ok && bed.n === 55);
  const s2 = newGame();
  const b2 = s2.beds[0]; b2.n = 50;
  plant(s2, b2, cropById('pea'), rng);
  t('legume planting gives 10 N', b2.n === 60);
  const s3 = newGame();
  const b3 = s3.beds[0]; b3.n = 5;
  t('too-poor soil refuses fruit', plant(s3, b3, cropById('tomato'), rng).ok === false);
}

// --- yield scales with N and rotation ---
{
  const s = newGame();
  const bed = s.beds[0]; bed.n = 100; bed.lastFamily = 'Root';
  const y = yieldFor(bed, cropById('lettuce'));
  t('rich soil + rotation pays more than base', y > cropById('lettuce').yield);
  const b2 = s.beds[1]; b2.n = 0; b2.lastFamily = 'Leaf';
  const y2 = yieldFor(b2, cropById('lettuce'));
  t('poor soil + same family pays less than base', y2 < cropById('lettuce').yield);
}

// --- overwatering leaches ---
{
  const s = newGame();
  const bed = s.beds[0]; bed.w = 95; bed.n = 60;
  const r = water(bed);
  t('watering soaked soil leaches 10 N', r.leached && bed.n === 50);
  const b2 = s.beds[1]; b2.w = 40; b2.n = 60;
  const r2 = water(b2);
  t('normal watering adds 40 W, no leach', !r2.leached && b2.w === 80);
}

// --- compost ---
{
  const s = newGame();
  s.harvest = { carrot: 2, lettuce: 1 };
  const bed = s.beds[0]; bed.n = 40;
  const r = compost(s, bed);
  t('compost 3 units -> +30 N', r.ok && bed.n === 70);
  t('compost spends the units', (s.harvest.carrot || 0) + (s.harvest.lettuce || 0) === 0);
  const s2 = newGame();
  t('compost with too little fails', compost(s2, s2.beds[0]).ok === false);
}

// --- compost tea ---
{
  const s = newGame();
  const bed = s.beds[0]; bed.n = 50;
  brewTea(bed);
  t('compost tea +15 N', bed.n === 65);
}

// --- well refill / preserves ---
{
  const s = newGame();
  s.day = 10; s.well = 0;
  refillWell(s);
  t('well refills to summer budget 7', s.well === 7);
  const s2 = newGame();
  s2.harvest = { carrot: 3 };
  const r = makePreserves(s2);
  t('3 units -> 1 jar', r.ok && s2.jars === 1);
  t('preserves count toward the jar goal', s2.goals.jarsBrewed === 1);
}

// --- growth: needs water, aphids stop it, winter stalls ---
{
  const s = newGame();
  const bed = s.beds[0];
  plant(s, bed, cropById('lettuce'), rng);
  bed.w = 80;
  growBed(s, bed, rng);
  t('watered crop grows a stage', bed.stage >= 1);
  const s2 = newGame();
  const b2 = s2.beds[0];
  plant(s2, b2, cropById('lettuce'), rng);
  b2.w = 80; b2.aphids = true;
  growBed(s2, b2, rng);
  t('aphids stop growth', b2.stage === 0);
  const s3 = newGame(); s3.day = 24;
  const b3 = s3.beds[0];
  plant(s3, b3, cropById('tomato'), rng);
  b3.w = 80;
  growBed(s3, b3, rng);
  t('winter stalls non-hardy crops', b3.stage === 0);
  const b4 = s3.beds[1];
  plant(s3, b4, cropById('kale'), rng);
  b4.w = 80;
  growBed(s3, b4, rng);
  t('winter lets hardy crops grow', b4.stage >= 1);
}

// --- aphids land day 3 and spread ---
{
  const s = newGame();
  const bed = landAphids(s, rng);
  t('aphids land on a bed', s.beds[bed].aphids === true);
  const before = s.beds.filter((b) => b.aphids).length;
  spreadAphids(s, rng);
  t('aphids spread to a neighbour', s.beds.filter((b) => b.aphids).length > before);
  s.coins = 20;
  const r = clearAphids(s, bed);
  t('ladybug clears aphids for 15 coins', r.ok && s.coins === 5 && !s.beds[bed].aphids);
}

// --- frost front ---
{
  t('no frost before day 17', frostRowFor(16) === -1);
  t('frost starts row 0 on day 17', frostRowFor(17) === 0);
  t('frost reaches row 2 on day 19', frostRowFor(19) === 2);
  const s = newGame(); s.day = 17;
  plant(s, s.beds[0], cropById('lettuce'), rng); // row 0
  plant(s, s.beds[8], cropById('lettuce'), rng); // row 2
  const killed = applyFrost(s);
  t('frost kills unprotected crops in its row', killed.includes(0) && !killed.includes(8));
  const s2 = newGame(); s2.day = 17; s2.coins = 10;
  plant(s2, s2.beds[0], cropById('lettuce'), rng);
  mulch(s2, 0);
  const killed2 = applyFrost(s2);
  t('mulch shields a bed from frost', !killed2.includes(0));
}

// --- market: festival x2, jars ---
{
  const s = newGame(); s.day = 2; // Spring: Leaf is the festival family
  s.harvest = { lettuce: 2, carrot: 1 };
  const r = sellHarvest(s, 'lettuce', 1);
  t('festival-family crop sells x2 in season', r.ok && r.earned === 8);
  const r2 = sellHarvest(s, 'carrot', 1);
  t('other families sell at base price', r2.ok && r2.earned === 5);
  const s2 = newGame(); s2.day = 24; s2.jars = 1;
  const r3 = sellJar(s2);
  t('jars sell double in festival week', r3.ok && r3.earned === 24);
  t('jar price is 12 outside festival week', jarPriceFor(5) === 12);
  const s3 = newGame(); s3.coins = 3;
  t('buying a seed spends coins', buySeed(s3, 'carrot').ok && s3.coins === 0 && s3.seeds.carrot === 4);
}

// --- festival goals and final score ---
{
  const s = newGame();
  s.goals.festivalHarvest = 10;
  s.goals.jarsBrewed = 5;
  s.beds.forEach((b) => { b.n = 70; });
  s.coins = 100; s.jars = 2;
  const goals = goalStatus(s);
  t('all three goals read done', goals.every((g) => g.done));
  const score = finalScore(s);
  t('final score = coins + jars*12 + avgN*5 + goals*500',
    score.total === 100 + 24 + 350 + 1500);
}

// --- end of day / game end ---
{
  const s = newGame(); s.day = 28;
  const r = endDay(s, rng);
  t('day 28 ends the game', r.over === true && s.over === true);
  const s2 = newGame(); s2.day = 2;
  endDay(s2, rng);
  t('a normal day advances and refills the well', s2.day === 3 && s2.well === 14);
}

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
