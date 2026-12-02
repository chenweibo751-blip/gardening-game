// The season calendar: 28 days, 4 seasons of 7 days. Every season names
// its Festival Crop family and its threat, and the calendar shows both
// three days ahead so the player can plan, not react.
export const YEAR_DAYS = 28;

export const SEASONS = [
  { id: 'spring', name: 'Spring', days: [1, 7], festival: 'leaf', threat: 'Aphids land on day 3', color: '#8fd694' },
  { id: 'summer', name: 'Summer', days: [8, 14], festival: 'fruit', threat: 'Drought — well halves', color: '#e8c53a' },
  { id: 'autumn', name: 'Autumn', days: [15, 21], festival: 'root', threat: 'Frost front from day 17', color: '#d9a066' },
  { id: 'winter', name: 'Winter', days: [22, 28], festival: 'legume', threat: 'Cold — only hardy crops grow', color: '#9fc3e8' },
];

export function seasonFor(day) {
  return SEASONS.find((s) => day >= s.days[0] && day <= s.days[1]) || SEASONS[3];
}

export function seasonIndex(day) {
  return SEASONS.indexOf(seasonFor(day));
}

export function festivalFamily(day) {
  return seasonFor(day).festival;
}

// What the calendar warns about in the next 3 days, for the HUD.
export function upcomingThreats(day) {
  const out = [];
  if (day <= 3) out.push({ day: 3, text: 'APHIDS LAND' });
  if (day >= 8 && day <= 14) out.push({ day, text: 'DROUGHT: WELL 7' });
  if (day >= 15 && day < 17) out.push({ day: 17, text: 'FROST FRONT' });
  if (day >= 22) out.push({ day, text: 'COLD: HARDY ONLY' });
  return out;
}
