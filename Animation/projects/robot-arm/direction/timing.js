// robot-arm — timing contract. Source of truth: narration.json + scene plan.
// VO 110.961 s @1.1x, TAIL 3.6 s -> DURATION 114.56 s / 3437 frames @30 fps.

export const FPS = 30;
export const VO_SECONDS = 110.961;
export const TAIL = 3.6;
export const DURATION = 114.56;
export const FRAMES = 3437;
export const REVEAL_T = 94.86;      // pull-back starts: full arm may enter frame
export const TITLE_T = 96.45;       // "Here it is" — reveal + BUILT FROM SCRATCH title

export const SCENE_NAMES = [
  'hook', 'base', 'paperweight', 'joint', 'shoulder', 'frame', 'motors', 'elbow',
  'noodle', 'forearm', 'gears', 'wrist', 'wristDemo', 'angles', 'grabFail',
  'gripper', 'pinch', 'controller', 'wires', 'brain', 'power', 'covers', 'grown',
  'test', 'cuts', 'reach', 'pull', 'reveal', 'recap', 'logo', 'end',
];

export const SCENE_STARTS = [
  0, 3.08, 4.46, 9.24, 13.17, 14.86, 17.06, 19.69, 24.28, 27.91, 31.78,
  37.6, 38.95, 43.83, 47.02, 50.05, 54.97, 58.53, 61.05, 67.5, 71.37,
  74.01, 79.64, 84.12, 86.37, 91.16, 94.86, 96.45, 104.13, 109.7, 110.96,
];

// color-swipe wipes only at real silences (>= 0.11 s between spoken words)
export const WIPES = [31.78, 37.6, 50.05, 104.13, 110.96];

// paragraph-level chapters (tests: monotonic, inside duration)
export const CHAPTERS = [
  { name: 'HOOK', t: 0 },
  { name: 'SHOULDER & ELBOW', t: 9.24 },
  { name: 'FOREARM & WRIST', t: 27.91 },
  { name: 'GRIPPER', t: 47.02 },
  { name: 'BRAIN & POWER', t: 58.53 },
  { name: 'FINAL TEST', t: 79.64 },
  { name: 'REVEAL', t: 96.45 },
  { name: 'OUTRO', t: 109.7 },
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
