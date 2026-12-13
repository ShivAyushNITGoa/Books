// Beat sheet: every visual event is keyed to the word it lands on.
// Times are on the delivered clock (voice-28 at original speed), from the
// forced-aligned words, so a re-voiced take moves the picture with it.
import {word as w, DURATION, CHAPTERS} from './words.js';

const ch = name => CHAPTERS.find(c => c.name === name);
export const TIMES = {
  // ───────── HOOK — elevator A, the dramatic hand, the tiny guard, the worst hug
  title: 0,
  closeA: w('hook', 'stop') - .2,                 // A's doors start closing
  hand: w('hook', 'stick'),                       // hand shoots into the gap
  freeze: w('hook', 'out') + .05,                 // dramatic freeze frame (doors hang)
  boom: w('hook', 'boom'),                        // BOOM: doors bounce back open
  openAgain: w('hook', 'open'),
  how: w('hook', 'how'),
  know: w('hook', 'know'),
  eyes: w('hook', 'eyes'),                        // floor display turns into cartoon eyes
  walls: w('hook', 'see'),                        // x-ray scan line through the wall
  guardPop: w('hook', 'tiny'),                    // hatch opens, tiny guard pops out
  excuse: w('hook', 'excuse'),                    // megaphone shout
  passenger: w('hook', 'passenger'),
  well: w('hook', 'well'),                        // guard ducks back in
  exactly: w('hook', 'exactly'),
  clever: w('hook', 'clever'),                    // door edges glow: safety system
  safety: w('hook', 'safety'),
  designed: w('hook', 'designed'),
  hug: w('hook', 'worst'),                        // doors creep in for a "hug", stop
  hugEnd: w('hook', 'hug') + .5,
  // ───────── SENSOR — the invisible bodyguard (light beams across A)
  look: w('sensor', 'look'),
  doorSensor: w('sensor', 'door'),                // DOOR SENSOR label on the edge
  infrared: w('sensor', 'infrared'),              // beams switch on
  between: w('sensor', 'between'),
  tripwires: w('sensor', 'invisible'),            // beams stretch across, laser-tripwire style
  nothing: w('sensor', 'nothing'),
  closeNormal: w('sensor', 'close'),              // doors close with nothing blocking
  walk: w('sensor', 'walk') - .9,                 // hero walks into the doorway (doors reopened)
  interrupt: w('sensor', 'interrupts'),           // body breaks beams (they turn red)
  goes: w('sensor', 'goes'),
  wait: w('sensor', 'wait'),                      // display eyes + speech bubble
  stopReopen: w('sensor', 'stop'),
  reopen: w('sensor', 'reopen'),
  congrats: w('sensor', 'congratulations'),       // confetti
  defeated: w('sensor', 'defeated'),
  takeThat: w('sensor', 'take'),
  robots: w('sensor', 'robots'),
  // ───────── CURTAIN — light curtain on elevator B; scanner gags
  cleverPart: w('curtain', 'clever'),
  multiple: w('curtain', 'multiple'),
  curtain: w('curtain', 'curtain'),               // dense sheet of beams
  middle: w('curtain', 'more'),                   // ball rolls along the floor: detected low
  person: w('curtain', 'person'),
  personDet: w('curtain', 'detected'),
  suitcase: w('curtain', 'suitcase'),
  suitcaseDet: w('curtain', 'detected', 1),
  shopper: w('curtain', 'someone'),
  bags: w('curtain', 'bags'),
  please: w('curtain', 'please'),
  bagsDet: w('curtain', 'detected', 2),
  notice: w('curtain', 'system'),
  beforeClose: w('curtain', 'before'),
  ghostGuard: w('curtain', 'invisible'),          // beams form a ghostly guard
  lunch: w('curtain', 'lunch'),
  // ───────── BACKUP — elevator C: thin umbrella slips past, the door operator feels it
  butWait: w('backup', 'wait'),
  slip: w('backup', 'what'),                      // umbrella tip between the beams
  worry: w('backup', 'worry'),
  features: w('backup', 'other'),
  monitors: w('backup', 'monitors'),              // header cover turns to glass: motor, belt, controller
  move: w('backup', 'move'),
  closeC: w('backup', 'detect', 1) + .2,             // doors close on the umbrella
  resistance: w('backup', 'resistance'),          // force graph spikes
  prevents: w('backup', 'prevents'),
  controller: w('backup', 'controller'),
  reopenC: w('backup', 'reopen'),
  evenIf: w('backup', 'even'),
  layer: w('backup', 'layer'),                    // shield layers stack
  backup: w('backup', 'basically'),
  plans: w('backup', 'backup'),                   // Plan A/B/C/D cards
  plans2: w('backup', 'backup', 1),
  keys: w('backup', 'meanwhile'),                 // hero pats pockets; keys on his head
  keysEnd: w('backup', 'keys'),
  // ───────── TWIST — elevator D (vintage): doors don't care
  twist: ch('twist').start,
  stood: w('twist', 'stood'),
  waved: w('twist', 'waved'),
  closeD: w('twist', 'watched') - .3,
  careLess: w('twist', 'care'),                   // NOT TODAY, HUMAN!
  notEvery: w('twist', 'not'),
  older: w('twist', 'older'),
  edges: w('twist', 'mechanical'),                // rubber safety edge squeezes
  dontDetect: w('twist', "don't"),
  never: w('twist', 'never'),
  hand2: w('twist', 'hand', 1),
  foot: w('twist', 'foot'),
  superhero: w('twist', 'superhero'),
  button: w('twist', 'use', 1),
  buttonPress: w('twist', 'button'),
  fingers: w('twist', 'fingers'),
  certified: w('twist', 'certified'),
  // ───────── PAYOFF — the whole bank, recap, the friends gag, the logo car
  payoff: ch('payoff').start,
  because: w('payoff', 'because'),
  controllerA: w('payoff', 'controller'),
  curtains: w('payoff', 'curtains'),
  others: w('payoff', 'others'),
  prevent: w('payoff', 'prevent'),
  you: w('payoff', 'you'),
  nextTime: w('payoff', 'next'),
  magic: w('payoff', 'magic'),
  engineering: w('payoff', 'engineering'),
  friends: w('payoff', 'apparently'),
  stay: w('payoff', 'stay'),
  syn: w('payoff', 'syn'),
  end: DURATION,
};
