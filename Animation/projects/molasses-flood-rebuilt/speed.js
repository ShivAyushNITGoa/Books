/**
 * Delivery playback rate: narration seconds per second of final video.
 * The shared voiceover is played/sped by this factor; every authored
 * timeline (beats, captions, camera keys, world events) stays in
 * narration time and is sampled faster by render.mjs, so visual/audio
 * sync is preserved exactly. Single source of truth: film.js (player),
 * render.mjs (frame sampling), finalize.py (mux atempo + assertions)
 * and the tests all read this value.
 */
export const SPEED=1.2;

/** Narration time → final-video time. */
export const toVideoTime = (narrationTime) => narrationTime / SPEED;

/** Narration frames → final-video frame count at 24 fps. */
export const videoFrames = (narrationFrames) => Math.round(narrationFrames / SPEED);
