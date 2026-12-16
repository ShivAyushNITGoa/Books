// beer-flood — overlay pops (comic beats). Positions chosen inside margins;
// production test verifies the size contract (<= W*0.92). 14 pops in pass-2.

export const POPS = [
  { t: 3.1, text: 'A WAVE?!', pos: 'top', color: 'red' },
  { t: 6.0, text: 'DREAM JOB!', pos: 'upper', color: 'gold' },
  { t: 10.75, text: '1814!', pos: 'top', color: 'red' },
  { t: 21.9, text: 'IMPORTANT BUSINESS!', pos: 'upper', color: 'gold' },
  { t: 23.2, text: 'SIGN HERE!', pos: 'top', color: 'cream' },
  { t: 29.0, text: 'SNAP!', pos: 'top', color: 'cream' },
  { t: 30.7, text: 'SPLASH ZONE!', pos: 'upper', color: 'gold' },
  { t: 31.8, text: 'BURST!', pos: 'top', color: 'red' },
  { t: 36.4, text: 'CHAIN REACTION!', pos: 'upper', color: 'gold' },
  { t: 47.55, text: 'TSUNAMI!', pos: 'top', color: 'red' },
  { t: 56.6, text: 'UNBELIEVABLE!', pos: 'upper', color: 'cream' },
  { t: 58.1, text: 'NOT A PARTY!', pos: 'top', color: 'red' },
  { t: 72.2, text: 'FRONT PAGE!', pos: 'upper', color: 'gold' },
  { t: 85.7, text: 'NOBODY ORDERED SECONDS!', pos: 'top', color: 'gold' },
];

export function popAt(t) {
  for (const p of POPS) {
    const age = t - p.t;
    if (age >= 0 && age <= 1.15) return { ...p, age };
  }
  return null;
}
