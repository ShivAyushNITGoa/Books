// Delivery speed (user request 2026-11-22: "speed up narration to 1.17x of original").
// The film stays AUTHORED on the original voice clock (beats, doors, words, SFX cues = narration seconds);
// playback and export run that clock 1.17x faster: the player plays the mix at playbackRate SPEED
// (pitch preserved), the renderer samples narration time f*SPEED/fps per output frame, and finish.py
// applies atempo=SPEED to the voice + SFX mix.
export const SPEED = 1.17;
export const toVideoTime = narrationTime => narrationTime / SPEED;
export const videoFrames = narrationFrames => Math.round(narrationFrames / SPEED);
