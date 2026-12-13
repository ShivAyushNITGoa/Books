/**
 * THE DIRECTOR'S SCRIPT — one entry per narration sentence.
 * WHERE it happens, WHAT shows it, WHICH word it lands on.
 * Focus points are world coordinates (see world/layout.js).
 */
export const BEATS = [
  {id: 'question',   start: 0.11, end: 3.15,  kind: 'station', label: 'Forecourt · the question',
   focus: [-5.0, 1.5, -6.5], word: 'wondered'},
  {id: 'signal',     start: 3.15, end: 4.98,  kind: 'station', label: 'Does your car send a signal?',
   focus: [-1.0, 1.3, -6.0], word: 'signal'},
  {id: 'sensor',     start: 4.98, end: 7.27,  kind: 'car',     label: 'The filler flap · secret sensor?',
   focus: [-1.5, 1.0, -5.0], word: 'sensor'},
  {id: 'nope',       start: 7.27, end: 7.63,  kind: 'car',     label: 'Nope!',
   focus: [-1.5, 1.0, -5.0], word: 'Nope!'},
  {id: 'reveal',     start: 7.63, end: 13.78, kind: 'nozzle',  label: 'The walk-through nozzle exhibit',
   focus: [15.5, 6.2, 6.0], word: 'hole'},
  {id: 'look',       start: 13.78, end: 15.89, kind: 'nozzle', label: 'Look closely at a nozzle',
   focus: [14.6, 6.15, 6.0], word: 'closely'},
  {id: 'outlet',     start: 15.89, end: 21.28, kind: 'tip',    label: 'Main outlet · sensing passage',
   focus: [7.3, 5.6, 6.05], word: 'opening'},
  {id: 'secret',     start: 21.28, end: 25.26, kind: 'tip',    label: 'The passage behind the CLICK',
   focus: [7.5, 5.6, 6.05], word: 'CLICK!'},
  {id: 'what',       start: 25.26, end: 26.98, kind: 'tip',    label: "Here's what happens",
   focus: [9.5, 5.85, 6.0], word: "happens"},
  {id: 'venturi',    start: 26.98, end: 32.69, kind: 'venturi', label: 'The Venturi constriction',
   focus: [13.7, 6.1, 6.0], word: 'Venturi'},
  {id: 'low',        start: 32.69, end: 36.67, kind: 'venturi', label: 'Low-pressure region',
   focus: [13.75, 6.08, 6.0], word: 'low-pressure'},
  {id: 'air',        start: 36.67, end: 40.29, kind: 'tip',    label: 'Air drawn through the passage',
   focus: [10.5, 5.9, 6.0], word: 'air'},
  {id: 'engaged',    start: 40.29, end: 45.19, kind: 'tip',    label: 'Passage open · mechanism engaged',
   focus: [7.9, 5.7, 6.0], word: 'engaged'},
  {id: 'rise',       start: 45.19, end: 50.76, kind: 'neck',   label: 'Fuel rises in the filler neck',
   focus: [7.0, 5.9, 6.0], word: 'rises'},
  {id: 'blocked',    start: 50.76, end: 54.12, kind: 'neck',   label: 'The opening is covered',
   focus: [7.05, 5.7, 6.0], word: 'dramatically'},
  {id: 'diaphragm',  start: 54.12, end: 58.55, kind: 'mechanism', label: 'Pressure reaches the diaphragm',
   focus: [18.5, 6.5, 6.0], word: 'diaphragm'},
  {id: 'spring',     start: 58.55, end: 61.69, kind: 'mechanism', label: 'Spring releases the trigger',
   focus: [19.6, 6.5, 6.0], word: 'releases'},
  {id: 'valve',      start: 61.69, end: 63.85, kind: 'valve',  label: 'The internal valve',
   focus: [21.2, 6.6, 6.0], word: 'snaps'},
  {id: 'click',      start: 63.85, end: 65.16, kind: 'valve',  label: 'CLICK!',
   focus: [21.35, 6.62, 6.0], word: 'CLICK!'},
  {id: 'stops',      start: 65.16, end: 66.73, kind: 'valve',  label: 'Fuel stops flowing',
   focus: [21.3, 6.6, 6.0], word: 'stops'},
  {id: 'nocomm',     start: 66.73, end: 68.66, kind: 'demo',   label: 'No communication with your car',
   focus: [15.3, 6.15, 6.0], word: 'communication'},
  {id: 'nosensor',   start: 68.66, end: 71.69, kind: 'demo',   label: 'No sensor inside the nozzle',
   focus: [12.0, 5.9, 6.0], word: 'sensor'},
  {id: 'answer',     start: 71.69, end: 76.93, kind: 'tip',    label: 'A hole, airflow and pressure',
   focus: [7.35, 5.6, 6.05], word: 'hole,'},
  {id: 'remember',   start: 76.93, end: 80.37, kind: 'station', label: 'Next time it clicks off…',
   focus: [-4.0, 1.8, -6.5], word: 'clicks'},
  {id: 'notfuel',    start: 80.37, end: 83.14, kind: 'station', label: "It isn't measuring fuel",
   focus: [-3.8, 1.6, -6.3], word: "isn't"},
  {id: 'detecting',  start: 83.14, end: 86.7,  kind: 'car',    label: 'It is detecting the opening',
   focus: [-1.6, 1.05, -5.1], word: 'opening!'},
];

export function beatAt(t) {
  if (t < BEATS[0].start) return BEATS[0];
  for (const beat of BEATS) if (t >= beat.start && t < beat.end) return beat;
  return BEATS[BEATS.length - 1];
}

/**
 * Hero word pops — the exclamation the narration actually speaks, thrown big
 * for a beat (donor style: NOPE / CLICK!). Timed from vo.words.json.
 * [start, end, text, colour]
 */
export const POPS = [
  [7.27, 8.30, 'NOPE!', '#ff6a5e'],
  [24.49, 25.30, 'CLICK!', '#ffd97a'],
  [64.19, 65.20, 'CLICK!', '#ffd97a'],
  [66.90, 68.60, 'NO ELECTRONICS', '#8fd0ff'],
  [86.00, 86.70, 'THE OPENING!', '#ffd97a'],
];
