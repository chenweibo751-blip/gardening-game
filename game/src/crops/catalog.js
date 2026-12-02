// game/src/crops/catalog.js — 12 crops in 4 families. Numbers are the
// economy: seed price, days to mature, base yield, sell price.
export const FAMILIES = ['Leaf', 'Root', 'Fruit', 'Legume'];
export const FAMILY_COLORS = {
  Leaf: '#8fbf6a', Root: '#d89a5a', Fruit: '#e05a4e', Legume: '#a8c86a',
};
// Planting cost in soil nutrients by family. Legumes GIVE nutrients.
export const PLANT_COST_N = { Leaf: 10, Root: 15, Fruit: 25, Legume: -10 };

export const CROPS = [
  { id: 'lettuce', name: 'Lettuce', family: 'Leaf', days: 2, seed: 2, yield: 2, sell: 4, season: 'Spring' },
  { id: 'cabbage', name: 'Cabbage', family: 'Leaf', days: 4, seed: 4, yield: 3, sell: 4, season: 'Spring', hardy: true },
  { id: 'kale', name: 'Kale', family: 'Leaf', days: 5, seed: 5, yield: 3, sell: 4, season: 'Spring', hardy: true },
  { id: 'carrot', name: 'Carrot', family: 'Root', days: 3, seed: 3, yield: 3, sell: 5, season: 'Autumn' },
  { id: 'turnip', name: 'Turnip', family: 'Root', days: 3, seed: 3, yield: 3, sell: 5, season: 'Autumn', hardy: true },
  { id: 'beet', name: 'Beet', family: 'Root', days: 4, seed: 4, yield: 3, sell: 5, season: 'Autumn', tilth: true },
  { id: 'tomato', name: 'Tomato', family: 'Fruit', days: 5, seed: 6, yield: 3, sell: 8, season: 'Summer', thirsty: true },
  { id: 'pumpkin', name: 'Pumpkin', family: 'Fruit', days: 6, seed: 8, yield: 5, sell: 8, season: 'Summer' },
  { id: 'pepper', name: 'Pepper', family: 'Fruit', days: 4, seed: 5, yield: 3, sell: 8, season: 'Summer' },
  { id: 'pea', name: 'Pea', family: 'Legume', days: 3, seed: 3, yield: 3, sell: 3, season: 'Winter' },
  { id: 'bean', name: 'Bean', family: 'Legume', days: 4, seed: 4, yield: 3, sell: 3, season: 'Winter' },
  { id: 'lentil', name: 'Lentil', family: 'Legume', days: 3, seed: 3, yield: 3, sell: 3, season: 'Winter', hardy: true },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}
export function cropsOfFamily(family) {
  return CROPS.filter((c) => c.family === family);
}
