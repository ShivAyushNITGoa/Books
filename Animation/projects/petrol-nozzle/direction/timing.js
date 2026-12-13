/** Authored clock: the supplied voiceover IS the timeline. No retime map. */
export const DURATION = 86.7;
export const FPS = 30;
export const FRAMES = 2601;

export const CHAPTERS = [
  {index: 1, start: 0, end: 7.51, label: 'The question'},
  {index: 2, start: 7.51, end: 26.863, label: 'The nozzle'},
  {index: 3, start: 26.863, end: 45.073, label: 'The flow'},
  {index: 4, start: 45.073, end: 66.609, label: 'The click'},
  {index: 5, start: 66.609, end: 86.7, label: 'The answer'},
];

/** Word-locked narration beats (times straight from the aligned voiceover). */
export const T = {
  question: 0.11,
  signal: 3.15,
  sensor: 4.98,
  reveal: 7.63,
  lookClose: 13.78,
  outlet: 15.89,
  holeWord: 16.69,
  firstClick: 24.49,
  whatHappens: 25.26,
  venturi: 31.18,
  lowPressure: 32.69,
  drawAir: 36.67,
  airWord: 37.63,
  engaged: 44.5,
  rise: 45.19,
  riseWord: 46.24,
  coverWord: 48.33,
  press: 54.12,
  diaphragm: 56.03,
  spring: 59.84,
  trigger: 60.47,
  valve: 62.31,
  snap: 62.72,
  click: 64.19,
  stop: 65.54,
  recap: 66.73,
  noSensor: 70.08,
  answerHole: 72.32,
  close: 76.93,
  notMeasuring: 80.37,
  detecting: 83.14,
};
