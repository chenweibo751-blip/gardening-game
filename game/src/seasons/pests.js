// Aphids: they land on one bed on day 3 of spring and spread to one
// adjacent bed per day. An infested bed stops growing and yields half.
// A ladybug (15 coins) clears one bed. The spread is telegraphed: the
// HUD names the beds that will be hit tomorrow.
export const APHID_START_DAY = 3;
export const LADYBUG_COST = 15;

export function spawnAphids(state, rng) {
  const idx = rng.int(0, 15);
  state.beds[idx].infested = true;
  return idx;
}

export function spreadAphids(state, rng) {
  const infested = state.beds
    .map((b, i) => (b.infested ? i : -1))
    .filter((i) => i >= 0);
  if (infested.length === 0) return [];
  const src = infested[rng.int(0, infested.length - 1)];
  const r = Math.floor(src / 4);
  const c = src % 4;
  const neighbours = [];
  if (r > 0) neighbours.push(src - 4);
  if (r < 3) neighbours.push(src + 4);
  if (c > 0) neighbours.push(src - 1);
  if (c < 3) neighbours.push(src + 1);
  const free = neighbours.filter((i) => !state.beds[i].infested);
  if (free.length === 0) return [];
  const hit = free[rng.int(0, free.length - 1)];
  state.beds[hit].infested = true;
  return [hit];
}

export function clearAphids(state, bedIdx) {
  if (state.coins < LADYBUG_COST) return false;
  if (!state.beds[bedIdx].infested) return false;
  state.coins -= LADYBUG_COST;
  state.beds[bedIdx].infested = false;
  return true;
}
