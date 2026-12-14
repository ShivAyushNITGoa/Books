// Cartoon-eye blinks (seconds) while each elevator's face is showing in a non-heart mode.
// Shared by the picture (world.js → elevator face) and the sound design (sfx-cues → add_sfx).
export const BLINK_LEN = .16;
export const BLINKS = {
  A: [10.95, 12.2, 53.55, 55.25, 182.9, 184.55],
  B: [83.45, 84.75],
  D: [137.25, 138.45, 139.3],
};
/** 0 = open, 1 = shut. */
export function blinkAt(id, t) {
  for (const b of BLINKS[id] || []) { const u = (t - b) / BLINK_LEN; if (u > 0 && u < 1) return Math.sin(Math.PI * u); }
  return 0;
}
