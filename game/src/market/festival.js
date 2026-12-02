// game/src/market/festival.js — Festival goals (+500 each) and the final
// score on day 28: coins + jars x 12 + average soil N x 5 + goals x 500.
import { avgN } from '../state.js';

export const GOAL_REWARD = 500;

export function goalStatus(state) {
  return [
    {
      id: 'harvest',
      text: 'Harvest 10 ' + festivalFamilyName(state) + ' crops',
      done: state.goals.festivalHarvest >= 10,
      progress: Math.min(10, state.goals.festivalHarvest) + ' / 10',
    },
    {
      id: 'soil',
      text: 'Keep average soil N >= 60 at day 28',
      done: avgN(state) >= 60,
      progress: Math.round(avgN(state)) + ' / 60',
    },
    {
      id: 'jars',
      text: 'Brew 5 jars of preserves',
      done: state.goals.jarsBrewed >= 5,
      progress: Math.min(5, state.goals.jarsBrewed) + ' / 5',
    },
  ];
}

export function festivalFamilyName(state) {
  const fam = { Spring: 'Leaf', Summer: 'Fruit', Autumn: 'Root', Winter: 'Legume' };
  const season = ['Spring', 'Summer', 'Autumn', 'Winter'][Math.min(3, Math.floor((state.day - 1) / 7))];
  return fam[season];
}

export function goalsDone(state) {
  return goalStatus(state).filter((g) => g.done).length;
}

export function finalScore(state) {
  const goals = goalsDone(state);
  const soilBonus = Math.round(avgN(state)) * 5;
  const jarBonus = state.jars * 12;
  const total = state.coins + jarBonus + soilBonus + goals * GOAL_REWARD;
  return {
    coins: state.coins,
    jars: state.jars,
    jarBonus,
    avgN: Math.round(avgN(state)),
    soilBonus,
    goals,
    goalBonus: goals * GOAL_REWARD,
    total,
  };
}
