/** Delivery clock: the VO is already sped 1.1×; everything keys off it. */
export const FPS = 30;
export const VO_SECONDS = 111.51;
export const TAIL = 3.6;                 // end-card tail after the last word
export const DURATION = VO_SECONDS + TAIL;
export const FRAMES = Math.round(DURATION * FPS);

/** Scene starts (narration-anchored) and picture keys. */
export const T = {
  kid: 0, warMoney: 13.1, bond: 25.3, problem: 31.0, stamps: 41.0,
  booklet: 52.5, schools: 61.4, jeeps: 69.7, truman: 82.1,
  millions: 95.4, showdown: 101.3, chapter: 104.5, outro: 110.45,
  end: DURATION,
};

export const CHAPTERS = [
  {index: 0, name: 'cold open', end: T.warMoney},
  {index: 1, name: 'the war bill', end: T.bond},
  {index: 2, name: 'war bonds', end: T.problem},
  {index: 3, name: 'a kid problem', end: T.stamps},
  {index: 4, name: 'stamps', end: T.booklet},
  {index: 5, name: 'the challenge', end: T.schools},
  {index: 6, name: 'schools in', end: T.jeeps},
  {index: 7, name: 'jeep fleet', end: T.truman},
  {index: 8, name: 'the report', end: T.millions},
  {index: 9, name: 'it adds up', end: T.showdown},
  {index: 10, name: 'showdown', end: T.chapter},
  {index: 11, name: 'chapter close', end: T.outro},
  {index: 12, name: 'outro', end: DURATION},
];
