// Delivery speed (user request for the vending-machine Short: "speed up the VO to 1.1x of the original").
// The film stays AUTHORED on the original voice clock (beats, words, SFX cues = narration seconds);
// playback and export run that clock 1.1x faster: the player plays the mix at playbackRate SPEED
// (pitch preserved), the renderer samples narration time f*SPEED/fps per output frame, and finish.py
// applies atempo=SPEED to the voice + SFX mix (SOUND_DESIGN_GUIDE: atempo=1.10).
export const SPEED = 1.1;
export const toVideoTime = narrationTime => narrationTime / SPEED;
export const videoFrames = narrationFrames => Math.round(narrationFrames / SPEED);
