// The Harvest Festival: three goals per year, each +500, and the final
// score on day 28 — coins + jars × 12 + average soil N × 5 + goals × 500.
import { averageNutrients } from '../soil/nutrients.js';

export function makeGoals() {
  return [
    { id: 'festival10', text: 'Harvest 10 Festival-family crops', done: false, reward: 500 },
    { id: 'soil60', text: 'Keep average soil N at 60+ on day 28', done: false, reward: 500 },
    { id: 'jars5', text: 'Brew 5 jars of preserves', done: false, reward: 500 },
  ];
}

export function goalProgress(state, goal) {
  if (goal.id === 'festival10') return Math.min(10, state.stats.festivalHarvests) + ' / 10';
  if (goal.id === 'soil60') return averageNutrients(state.beds) + ' / 60 avg N';
  if (goal.id === 'jars5') return Math.min(5, state.stats.jarsBrewed) + ' / 5';
  return '';
}

export function checkGoals(state) {
  for (const g of state.goals) {
    if (g.done) continue;
    if (g.id === 'festival10' && state.stats.festivalHarvests >= 10) g.done = true;
    if (g.id === 'jars5' && state.stats.jarsBrewed >= 5) g.done = true;
    if (g.id === 'soil60' && state.day >= 28 && averageNutrients(state.beds) >= 60) g.done = true;
  }
}

export function finalScore(state) {
  const avgN = averageNutrients(state.beds);
  const goalsDone = state.goals.filter((g) => g.done).length;
  const parts = [
    { label: 'Coins', value: state.coins },
    { label: 'Jars × 12', value: state.jars * 12 },
    { label: 'Avg soil N × 5', value: avgN * 5 },
    { label: 'Festival goals × 500', value: goalsDone * 500 },
  ];
  return { parts, total: parts.reduce((s, p) => s + p.value, 0), avgN, goalsDone };
}
