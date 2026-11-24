export const SPEED = 1.15;
export const toVideoTime = narrationTime => narrationTime / SPEED;
export const videoFrames = narrationFrames => Math.round(narrationFrames / SPEED);
