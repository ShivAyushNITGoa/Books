// beer-flood — overlay pops (comic beats). Positions chosen inside margins;
// production test verifies the size contract (<= W*0.92).

export const POPS = [
  { t: 8.9, text: '1814!', pos: 'top', color: 'red' },
  { t: 21.9, text: 'IMPORTANT BUSINESS!', pos: 'upper', color: 'gold' },
  { t: 28.7, text: 'SNAP!', pos: 'top', color: 'cream' },
  { t: 36.4, text: 'CHAIN REACTION!', pos: 'upper', color: 'gold' },
  { t: 47.6, text: 'TSUNAMI!', pos: 'top', color: 'red' },
  { t: 56.6, text: 'UNBELIEVABLE!', pos: 'upper', color: 'cream' },
  { t: 85.7, text: 'NOBODY ORDERED SECONDS!', pos: 'top', color: 'gold' },
];

export function popAt(t) {
  for (const p of POPS) {
    const age = t - p.t;
    if (age >= 0 && age <= 1.15) return { ...p, age };
  }
  return null;
}
