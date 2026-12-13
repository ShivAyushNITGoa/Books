// Pure-Function-of-Time Dynamic Camera Choreography + Parabolic Zone-Swoop Transitions + auditCamera()
import { SHOTS, DURATION } from '../story/shots.js?rev=8';
import { heightAt } from '../world/layout.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = t => t * t * (3 - 2 * t);
const easeCubic = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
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
  let fov = shot.fov || 42;

  // Dynamic redesigned transitions:
  // - Cross-zone transitions get a sweeping parabolic crane swoop (+altitude arc + wide FOV breath)
  // - Intra-zone cuts get a crisp, snappy cubic whip-glide (0.42s)
  if (idx > 0) {
    const prev = SHOTS[idx - 1];
    const isCrossZone = prev.zone !== shot.zone;
    const transferDur = isCrossZone ? 1.15 : 0.42;
    const since = time - shot.s;
    if (since < transferDur) {
      const p = clamp(since / transferDur);
      const k = easeCubic(p);
      eye = lerp3(prev.bPos, eye, k);
      aim = lerp3(prev.bLook, aim, easeCubic(clamp(p * 1.15)));
      if (isCrossZone) {
        const arc = Math.sin(p * Math.PI);
        eye[1] += arc * 4.8; // sweeping aerial crane arc between sets!
        eye[2] += arc * 3.5; // pull back slightly so the whole sunlit campus flows past
        fov = lerp(prev.fov || 42, fov, k) + arc * 6.0;
      } else {
        fov = lerp(prev.fov || 42, fov, k);
      }
    }
  }

  const dusk = clamp((time - 68) / 12);
  return { t: time, shotId: idx, eye, aim, focus: aim, fov, dusk };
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
