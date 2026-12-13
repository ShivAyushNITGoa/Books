// Pure-Function-of-Time Camera Choreography + auditCamera() (Project Pigeon standard)
import { SHOTS, DURATION } from '../story/shots.js?rev=5';
import { heightAt } from '../world/layout.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export function stateAt(t) {
  const time = clamp(t, 0, DURATION);
  let idx = SHOTS.findIndex(s => time < s.e);
  if (idx < 0) idx = SHOTS.length - 1;
  const shot = SHOTS[idx];
  const u = smooth(clamp((time - shot.s) / (shot.e - shot.s || 0.001)));

  let eye = lerp3(shot.aPos, shot.bPos, u);
  let aim = lerp3(shot.aLook, shot.bLook, u);

  // Smooth continuous transfer from previous shot
  const transferDur = Math.min(0.85, (shot.e - shot.s) * 0.3);
  const since = time - shot.s;
  if (idx > 0 && since < transferDur) {
    const prev = SHOTS[idx - 1];
    eye = lerp3(prev.bPos, eye, smooth(clamp(since / transferDur)));
    aim = lerp3(prev.bLook, aim, smooth(clamp(since / (transferDur * 0.7))));
  }

  const dusk = clamp((time - 68) / 12);
  return { t: time, shotId: idx, eye, aim, focus: aim, fov: shot.fov || 42, dusk };
}

export function auditCamera() {
  const issues = [];
  for (let f = 0; f <= Math.round(DURATION * 24); f++) {
    const st = stateAt(f / 24);
    if (![...st.eye, ...st.aim].every(Number.isFinite)) issues.push({ f, err: 'nonfinite' });
    if (st.eye[1] < heightAt(st.eye[0], st.eye[2]) + 0.3) issues.push({ f, err: 'terrain-clip', y: st.eye[1] });
  }
  return { samples: Math.round(DURATION * 24) + 1, issues };
}
