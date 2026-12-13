// Pure-function-of-time camera choreography (pigeon-missile house grammar):
// One continuous take, subject-space spherical coordinates, portrait lift,
// lens leads every transfer, zero cuts, deterministic stateAt(t).

import { SHOTS, DURATION } from '../story/shots.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// Convert subject-space [distance, bearingDeg, elevDeg, lift] to world-space {eye, aim}
function subjectToWorld(focus, key) {
  const [, dist, bearDeg, elevDeg, lift = -0.4] = key;
  const b = (bearDeg * Math.PI) / 180;
  const e = (elevDeg * Math.PI) / 180;
  const horiz = dist * Math.cos(e);
  const eye = [
    focus[0] + Math.sin(b) * horiz,
    focus[1] + Math.sin(e) * dist,
    focus[2] + Math.cos(b) * horiz,
  ];
  // Portrait lift: aim slightly below subject so subject reads cleanly above captions
  const aim = [focus[0], focus[1] + lift, focus[2]];
  return { eye, aim };
}

export function stateAt(t) {
  const time = clamp(t, 0, DURATION);
  let idx = SHOTS.findIndex(s => time < s.end);
  if (idx < 0) idx = SHOTS.length - 1;
  const shot = SHOTS[idx];

  const k0 = shot.keys[0];
  const k1 = shot.keys[shot.keys.length - 1];
  const u = clamp((time - shot.start) / (shot.end - shot.start || 0.001));

  // Fast eased transfer at the start of each shot (0.85s blend from previous shot's end)
  const transferDur = Math.min(0.95, (shot.end - shot.start) * 0.35);
  const sinceStart = time - shot.start;

  const curPose = subjectToWorld(shot.focus, [
    time,
    lerp(k0[1], k1[1], smooth(u)),
    lerp(k0[2], k1[2], smooth(u)),
    lerp(k0[3], k1[3], smooth(u)),
    lerp(k0[4] ?? -0.4, k1[4] ?? -0.4, smooth(u)),
  ]);

  let eye = curPose.eye;
  let aim = curPose.aim;

  if (idx > 0 && sinceStart < transferDur) {
    const prev = SHOTS[idx - 1];
    const prevEnd = subjectToWorld(prev.focus, prev.keys[prev.keys.length - 1]);
    const blend = smooth(clamp(sinceStart / transferDur));
    // Lens leads the transfer: aim swings onto next subject faster than eye arrives
    const aimBlend = smooth(clamp(sinceStart / (transferDur * 0.65)));
    eye = lerp3(prevEnd.eye, curPose.eye, blend);
    aim = lerp3(prevEnd.aim, curPose.aim, aimBlend);
  }

  // Dynamic portrait FOV: wide 52° valley establishing, 42° close-ups, 46° standard
  const fov = shot.id === 'valley' ? lerp(52, 46, u)
    : (shot.id === 'bee1' || shot.id === 'gradcap' || shot.id === 'wax2' ? 42 : 46);

  return { time, shotId: shot.id, eye, aim, fov };
}
