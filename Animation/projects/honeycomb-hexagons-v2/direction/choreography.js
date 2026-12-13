// Pure-Function-of-Time Camera Choreography + auditCamera() (Project Pigeon standard)
import { SHOTS, DURATION } from '../story/shots.js';
import { heightAt } from '../world/layout.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

function subjectToWorld(focus, key) {
  const [, dist, bearDeg, elevDeg, lift = -0.3] = key;
  const b = (bearDeg * Math.PI) / 180;
  const e = (elevDeg * Math.PI) / 180;
  const h = dist * Math.cos(e);
  return {
    eye: [focus[0] + Math.sin(b) * h, focus[1] + Math.sin(e) * dist, focus[2] + Math.cos(b) * h],
    aim: [focus[0], focus[1] + lift, focus[2]],
  };
}

export function stateAt(t) {
  const time = clamp(t, 0, DURATION);
  let idx = SHOTS.findIndex(s => time < s.end);
  if (idx < 0) idx = SHOTS.length - 1;
  const shot = SHOTS[idx];
  const k0 = shot.keys[0], k1 = shot.keys[shot.keys.length - 1];
  const u = clamp((time - shot.start) / (shot.end - shot.start || 0.001));
  const cur = subjectToWorld(shot.focus, [time, lerp(k0[1], k1[1], smooth(u)), lerp(k0[2], k1[2], smooth(u)), lerp(k0[3], k1[3], smooth(u)), lerp(k0[4], k1[4], smooth(u))]);

  let eye = cur.eye, aim = cur.aim;
  const transferDur = Math.min(1.1, (shot.end - shot.start) * 0.35);
  const since = time - shot.start;
  if (idx > 0 && since < transferDur) {
    const prev = SHOTS[idx - 1];
    const prevEnd = subjectToWorld(prev.focus, prev.keys[prev.keys.length - 1]);
    eye = lerp3(prevEnd.eye, cur.eye, smooth(clamp(since / transferDur)));
    aim = lerp3(prevEnd.aim, cur.aim, smooth(clamp(since / (transferDur * 0.65))));
  }
  const dusk = clamp((time - 68) / 12);
  return { t: time, shotId: shot.id, eye, aim, focus: shot.focus, dusk };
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
