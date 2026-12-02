// Willowmere Garden — deterministic random: mulberry32 and small helpers.
const WG_RNG = {};

WG_RNG.mulberry32 = function (seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

WG_RNG.pickWeighted = function (rand, weights) {
  let total = 0;
  for (let i = 0; i < weights.length; i++) total += weights[i];
  let r = rand() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.length - 1;
};

WG_RNG.range = function (rand, lo, hi) {
  return lo + rand() * (hi - lo);
};

WG_RNG.int = function (rand, lo, hi) {
  return lo + Math.floor(rand() * (hi - lo + 1));
};
