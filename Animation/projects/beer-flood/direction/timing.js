/** Delivery clock: the VO is already sped 1.1x; everything keys off it. */
export const FPS = 30;
export const VO_SECONDS = 86.664;
export const TAIL = 3.6;                 // end-card tail after the last word
export const DURATION = VO_SECONDS + TAIL;
export const FRAMES = Math.round(DURATION * FPS);

/** Scene starts — one cut per narration beat (22 scenes, fast pace). */
export const T = {
  street: 0, wave: 3.0, dream: 5.9, nightmare: 8.5,
  brewery: 12.75, vats: 16.76, business: 21.13, struck: 24.48,
  hoop: 26.98, leak: 29.68, burst: 31.64, chain: 36.05,
  flood: 39.5, door: 44.3, hood: 49.13, party: 56.05,
  serious: 59.62, aftermath: 65.37, headline: 70.62,
  strange: 74.29, callback: 78.14, seconds: 84.0,
  end: DURATION,
};

export const SCENE_STARTS = [
  T.street, T.wave, T.dream, T.nightmare, T.brewery, T.vats,
  T.business, T.struck, T.hoop, T.leak, T.burst, T.chain,
  T.flood, T.door, T.hood, T.party, T.serious, T.aftermath,
  T.headline, T.strange, T.callback, T.seconds,
];

export const SCENE_NAMES = [
  'street', 'wave', 'dream', 'nightmare', 'brewery', 'vats',
  'business', 'struck', 'hoop', 'leak', 'burst', 'chain',
  'flood', 'door', 'hood', 'party', 'serious', 'aftermath',
  'headline', 'strange', 'callback', 'seconds',
];

/** Colour-swipe wipe on every cut (times = scene starts, skip t=0). */
export const WIPES = SCENE_STARTS.slice(1, -1);

// paragraph-level chapters (tests: monotonic, inside duration)
export const CHAPTERS = [
  { name: 'THE IMPOSSIBLE OPENING', t: 0 },
  { name: 'THE GIANT BREWERY', t: T.brewery },
  { name: 'THE FAILURE', t: T.struck },
  { name: 'THE BEER WAVE', t: T.chain },
  { name: 'THE NEIGHBOURHOOD', t: T.hood },
  { name: 'A DEADLY DISASTER', t: T.serious },
  { name: 'THE LEGACY', t: T.headline },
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
