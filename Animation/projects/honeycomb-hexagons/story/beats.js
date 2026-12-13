// Beat sheet: every visual event is keyed to the word it lands on.
// Times are on the delivered clock (voice at original speed) and come from the
// forced-aligned words, so a re-voiced take moves the picture with it.
import {word as w, DURATION} from './words.js';

export const TIMES = {
  // HOOK — architect bee examines the comb; graduation cap on "school"
  title: 0,
  honeycombs: w('hook', 'honeycombs'),
  hookWave: w('hook', 'perfect'),               // outline wave over the hexagons
  seriously: w('hook', 'seriously'),
  geometry: w('hook', 'geometry'),
  capDrop: w('hook', 'school') - .5,            // cap falls, lands on "school" (pop)
  capLand: w('hook', 'school') + .02,
  // MYSTERY — shape trials: circles, then squares + triangles, then hexagons click in
  crazy: w('mystery', 'crazy'),
  circles: w('mystery', 'crazy') + .25,
  misfits: w('mystery', 'just') - .05,
  hexIn: w('mystery', 'actually') + .05,         // hexagons slide in, last one on "nature"
  nature1: w('mystery', 'nature'),
  calcPush: w('mystery', 'need'),
  calcFall: w('mystery', 'calculators') + .35,
  // REVEAL
  why: w('reveal', 'why'),
  morphBoard: w('reveal', 'without'),            // circles settle into hexagons: gaps vanish
  puzzle: w('reveal', 'giant') - .05,            // gap in the comb filled piece by piece
  storage: w('reveal', 'storage'),
  meterTri: w('reveal', 'while'),
  meterSq: w('reveal', 'surprisingly'),
  meterHex: w('reveal', 'little'),
  important: w('reveal', 'important'),
  eatHoney: w('reveal', 'because', 1) - .1,
  waxFlakes: w('reveal', 'wax', 1),
  energy: w('reveal', 'energy'),
  pantryFill: w('reveal', 'basically') + .2,
  pantry: w('reveal', 'pantry'),
  // TWIST
  wait: w('twist', 'wait'),
  ruler: w('twist', 'bees'),
  rulerNo: w('twist', 'rulers'),
  buildCells: w('twist', 'build'),
  movements: w('twist', 'movements'),
  warmWax: w('twist', 'warm'),
  hexSettle: w('twist', 'help') + .1,
  natureEng: w('twist', 'nature'),
  // PAYOFF
  payoff: w('payoff', 'so'),
  rooms: w('payoff', 'tiny'),
  efficient: w('payoff', 'incredibly'),
  teamwork: w('payoff', 'built'),
  loan: w('payoff', 'absolutely'),
  debt: w('payoff', 'debt'),
  // ENDING
  smart: w('ending', 'nature'),
  logoLift: w('ending', 'follow'),
  logoDone: w('ending', 'stay') + .2,
  backdrop: w('ending', 'curious'),
  brand: w('ending', 'syn'),
  end: DURATION,
};
