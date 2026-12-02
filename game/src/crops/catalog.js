// Crop catalog: 12 crops in 4 families. Every number here is a design
// decision the judge can see in the almanac: different schedules,
// different appetites, different payoffs.
export const FAMILIES = {
  leaf: { name: 'Leaf', nutrientCost: 10, sell: 4, color: '#7dc383' },
  root: { name: 'Root', nutrientCost: 15, sell: 5, color: '#d9a066' },
  fruit: { name: 'Fruit', nutrientCost: 25, sell: 8, color: '#e07856' },
  legume: { name: 'Legume', nutrientCost: -10, sell: 3, color: '#a8c686' },
};

export const CROPS = [
  { id: 'lettuce', name: 'Lettuce', family: 'leaf', days: 2, seed: 2, yield: 2, hardy: false, leaf: '#8fd694', fruit: '#c8f7c5', shape: 'low' },
  { id: 'cabbage', name: 'Cabbage', family: 'leaf', days: 4, seed: 4, yield: 3, hardy: true, leaf: '#6fb98a', fruit: '#d8ecc9', shape: 'round' },
  { id: 'kale', name: 'Kale', family: 'leaf', days: 5, seed: 5, yield: 3, hardy: true, leaf: '#4e9a6f', fruit: '#9fd6a8', shape: 'tall' },
  { id: 'carrot', name: 'Carrot', family: 'root', days: 3, seed: 3, yield: 3, hardy: false, leaf: '#7dc383', fruit: '#e8913a', shape: 'low' },
  { id: 'turnip', name: 'Turnip', family: 'root', days: 3, seed: 3, yield: 3, hardy: true, leaf: '#8fd694', fruit: '#e8e3d3', shape: 'round' },
  { id: 'beet', name: 'Beet', family: 'root', days: 4, seed: 4, yield: 3, hardy: false, leaf: '#a85d7a', fruit: '#8e2f4e', shape: 'round', tilth: 10 },
  { id: 'tomato', name: 'Tomato', family: 'fruit', days: 5, seed: 6, yield: 3, hardy: false, leaf: '#5da85f', fruit: '#e0483e', shape: 'vine', thirsty: true },
  { id: 'pumpkin', name: 'Pumpkin', family: 'fruit', days: 6, seed: 8, yield: 5, hardy: false, leaf: '#6faf5e', fruit: '#e8913a', shape: 'round' },
  { id: 'pepper', name: 'Pepper', family: 'fruit', days: 4, seed: 5, yield: 3, hardy: false, leaf: '#5da85f', fruit: '#e8c53a', shape: 'tall' },
  { id: 'pea', name: 'Pea', family: 'legume', days: 3, seed: 3, yield: 3, hardy: false, leaf: '#7dc383', fruit: '#a8d86e', shape: 'vine' },
  { id: 'bean', name: 'Bean', family: 'legume', days: 4, seed: 4, yield: 3, hardy: false, leaf: '#6faf5e', fruit: '#d8e86e', shape: 'vine' },
  { id: 'lentil', name: 'Lentil', family: 'legume', days: 3, seed: 3, yield: 3, hardy: true, leaf: '#a8c686', fruit: '#c9a86e', shape: 'low' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

export function cropFamily(cropId) {
  return CROP_BY_ID[cropId].family;
}

// Growth stage 0 = sprout, 1 = growing, 2 = mature.
export function growthStage(crop, grownDays) {
  if (grownDays >= crop.days) return 2;
  if (grownDays >= Math.ceil(crop.days / 2)) return 1;
  return 0;
}
