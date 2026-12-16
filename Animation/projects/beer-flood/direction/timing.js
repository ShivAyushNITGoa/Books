/** Delivery clock: the VO is already sped 1.1x; everything keys off it. */
export const FPS = 30;
export const VO_SECONDS = 86.664;
export const TAIL = 3.6;                 // end-card tail after the last word
export const DURATION = VO_SECONDS + TAIL;
export const FRAMES = Math.round(DURATION * FPS);

/**
 * Scene starts — deep pass-2: 45 cuts (was 22), insert shots between every
 * narration beat (avg ~1.9 s/scene). Times sit on caption/word boundaries
 * from narration.json so cuts feel word-driven.
 */
export const T = {
  street: 0, doorman: 1.7, waveFar: 3.01, waveRush: 4.55,
  dream: 5.88, volcano: 7.3, nightmare: 8.47, year1814: 10.6,
  brewery: 12.75, brewSign: 15.07,
  vatHall: 16.76, vatGauge: 18.85, business: 21.13, ledger: 22.9,
  struck: 24.48, hoopClose: 26.98, snap: 28.5, leak: 30.2,
  burst: 31.64, smash: 34.25, chain: 36.05, cascade: 37.7,
  flood: 39.5, floodRush: 41.6,
  door: 44.3, tsunami: 47.14,
  hood: 49.13, damage: 52.0, surprise: 54.03,
  party: 56.05, notParty: 57.87,
  serious: 59.62, toll: 61.93, destruction: 63.6,
  crews: 65.37, mud: 67.5,
  press: 70.62, headline: 71.9,
  strange: 74.29, mapGB: 76.4,
  callback: 78.14, pubSign: 80.3, plaque: 82.12,
  teacup2: 84.0, seconds: 85.4,
  end: DURATION,
};

export const SCENE_STARTS = [
  T.street, T.doorman, T.waveFar, T.waveRush,
  T.dream, T.volcano, T.nightmare, T.year1814,
  T.brewery, T.brewSign,
  T.vatHall, T.vatGauge, T.business, T.ledger,
  T.struck, T.hoopClose, T.snap, T.leak,
  T.burst, T.smash, T.chain, T.cascade,
  T.flood, T.floodRush,
  T.door, T.tsunami,
  T.hood, T.damage, T.surprise,
  T.party, T.notParty,
  T.serious, T.toll, T.destruction,
  T.crews, T.mud,
  T.press, T.headline,
  T.strange, T.mapGB,
  T.callback, T.pubSign, T.plaque,
  T.teacup2, T.seconds,
];

export const SCENE_NAMES = [
  'street', 'doorman', 'waveFar', 'waveRush',
  'dream', 'volcano', 'nightmare', 'year1814',
  'brewery', 'brewSign',
  'vatHall', 'vatGauge', 'business', 'ledger',
  'struck', 'hoopClose', 'snap', 'leak',
  'burst', 'smash', 'chain', 'cascade',
  'flood', 'floodRush',
  'door', 'tsunami',
  'hood', 'damage', 'surprise',
  'party', 'notParty',
  'serious', 'toll', 'destruction',
  'crews', 'mud',
  'press', 'headline',
  'strange', 'mapGB',
  'callback', 'pubSign', 'plaque',
  'teacup2', 'seconds',
];

/** Colour-swipe wipe on every cut (times = scene starts, skip t=0 + last). */
export const WIPES = SCENE_STARTS.slice(1, -1);

// paragraph-level chapters (tests: monotonic, inside duration)
export const CHAPTERS = [
  { name: 'THE IMPOSSIBLE OPENING', t: 0 },
  { name: 'THE GIANT BREWERY', t: T.brewery },
  { name: 'THE FAILURE', t: T.struck },
  { name: 'THE BEER WAVE', t: T.chain },
  { name: 'THE NEIGHBOURHOOD', t: T.hood },
  { name: 'A DEADLY DISASTER', t: T.serious },
  { name: 'THE LEGACY', t: T.press },
  { name: 'OUTRO', t: T.callback },
];

export function sceneAt(t) {
  let i = 0;
  while (i + 1 < SCENE_STARTS.length && t >= SCENE_STARTS[i + 1]) i++;
  return i;
}

export function chapterAt(t) {
  let i = 0;
  while (i + 1 < CHAPTERS.length && t >= CHAPTERS[i + 1].t) i++;
  return CHAPTERS[i];
}
