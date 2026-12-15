// robot-arm — overlay pops (comic beats). Positions chosen inside margins;
// production test verifies the size contract (<= W*0.92).

export const POPS = [
  { t: 5.6, text: 'PAPERWEIGHT?!', pos: 'top', color: 'gold' },
  { t: 13.5, text: 'SHOULDER!', pos: 'upper', color: 'red' },
  { t: 21.4, text: 'BOING!', pos: 'top', color: 'cream' },
  { t: 26.2, text: 'CONFUSED NOODLE!', pos: 'upper', color: 'gold' },
  { t: 33.4, text: 'GRIND GRIND', pos: 'top', color: 'cream' },
  { t: 45.6, text: 'ALL ANGLES!', pos: 'upper', color: 'red' },
  { t: 48.9, text: 'NO GRIP?!', pos: 'top', color: 'gold' },
  { t: 57.2, text: 'SNAP!', pos: 'upper', color: 'cream' },
  { t: 68.9, text: 'BRAIN BOX', pos: 'top', color: 'red' },
  { t: 72.6, text: 'POWER UP!', pos: 'upper', color: 'gold' },
  { t: 85.1, text: 'FINAL TEST', pos: 'top', color: 'cream' },
  { t: 93.1, text: 'GOT IT!', pos: 'upper', color: 'gold' },
  { t: 97.9, text: 'BUILT FROM SCRATCH.', pos: 'top', color: 'red' },
];

export function popAt(t) {
  for (const p of POPS) {
    const age = t - p.t;
    if (age >= 0 && age <= 1.15) return { ...p, age };
  }
  return null;
}
