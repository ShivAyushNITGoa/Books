// Pure kinematics of one lockstitch cycle. Everything is a function of S = stitches sewn (a real number from
// story/stitch.js); φ = S − floor(S) is the phase inside the current stitch, φ = 0 with the needle at the top.
//
//   φ 0.00   needle at top dead centre, take-up lever at the top (last stitch pulled tight)
//   φ 0.175  needle point enters the fabric (thread is carried down through the cloth)
//   φ 0.50   bottom of the stroke
//   φ 0.50–0.60  needle rises ~2.3 mm: friction holds the thread, a LOOP forms on the scarf side
//   φ 0.60   rotary hook point passes the scarf and enters the loop (hook turns 2× per stitch)
//   φ 0.60–0.88  hook carries the loop around the bobbin case (≈200°), take-up lever low = slack
//   φ 0.88–0.98  loop slips off, take-up lever rises and pulls the interlock up into the fabric
//   φ 0.74–1.22  feed dogs: rise (0.74–0.84), carry the fabric one stitch (0.84–1.15, after the needle leaves the cloth at 0.83), drop, return
import {N, BED_Y, SHAFT_Y, CRANK, NEEDLE, FAB, HOOK, TAKEUP, DOGS} from './layout.js';

export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = v => { const u = clamp(v); return u * u * (3 - 2 * u); };
export const frac = x => x - Math.floor(x);
export const PH = {pierce: .175, bottom: .5, loop0: .505, loop1: .585, catch: .6, release: .878, done: .98, feed0: .84, feed1: 1.15, rise: .74, drop: 1.22};

/** needle-bar crank: pin on a 12 mm crank, 70 mm link to the needle-bar stud (true slider-crank motion) */
export function needle(S) {
  const psi = TAU * frac(S);
  const pinY = SHAFT_Y + CRANK.r * Math.cos(psi), pinZ = CRANK.r * Math.sin(psi);
  const stud = pinY - Math.sqrt(CRANK.link * CRANK.link - pinZ * pinZ);
  const tip = stud - NEEDLE.offset;
  return {psi, pin: [CRANK.x - .008, pinY, pinZ], stud, tip, eye: tip + NEEDLE.eye, clamp: tip + NEEDLE.len};
}
// take-up lever eye height 0..1 (monotone keys, shape-preserving)
const TU = [[0, 1], [.06, 1], [.3, .32], [.52, .04], [.6, 0], [.86, .03], [.975, 1], [1, 1]];
function mono(keys, x) {
  let i = 0; while (i < keys.length - 2 && x > keys[i + 1][0]) i++;
  const [x0, y0] = keys[i], [x1, y1] = keys[i + 1], h = x1 - x0, u = clamp((x - x0) / h);
  const sl = j => { if (j <= 0 || j >= keys.length - 1) return 0; const l = (keys[j][1] - keys[j - 1][1]) / (keys[j][0] - keys[j - 1][0]), r = (keys[j + 1][1] - keys[j][1]) / (keys[j + 1][0] - keys[j][0]); return l * r <= 0 ? 0 : 2 * l * r / (l + r); };
  const m0 = sl(i) * h, m1 = sl(i + 1) * h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * y1 + (u3 - u2) * m1;
}
export const takeUpY = S => TAKEUP.y0 + (TAKEUP.y1 - TAKEUP.y0) * mono(TU, frac(S));
/** rotary hook: point passes the needle (angle π/2) at φ = 0.6, two turns per stitch */
export const hookAngle = S => Math.PI / 2 + HOOK.ratio * TAU * (S - PH.catch);
export const hookPoint = S => { const a = hookAngle(S); return [HOOK.cx + HOOK.R * Math.cos(a), HOOK.pointY, HOOK.cz + HOOK.R * Math.sin(a)]; };
/** fabric feed: G(S) stitch lengths moved so far (eased inside the feed window, needle out of the cloth) */
export function feedCount(S) {
  const u = S - PH.feed0, n = Math.floor(u), r = u - n;
  return n + smooth(r / (PH.feed1 - PH.feed0));
}
export const fabricOffset = S => -FAB.L * feedCount(S);
/** feed dogs: lift 0..1 and z offset (m) — the advance matches the fabric exactly */
export function dogs(S) {
  const u = frac(S - PH.rise), up = PH.feed0 - PH.rise, carry = PH.feed1 - PH.rise, down = PH.drop - PH.rise;
  let lift, dz;
  if (u < up) { lift = smooth(u / up); dz = FAB.L / 2; }
  else if (u < carry) { lift = 1; dz = FAB.L / 2 - FAB.L * smooth((u - up) / (carry - up)); }
  else if (u < down) { lift = 1 - smooth((u - carry) / (down - carry)); dz = -FAB.L / 2; }
  else { lift = 0; dz = -FAB.L / 2 + FAB.L * smooth((u - down) / (1 - down)); }
  return {lift, dz, y: DOGS.rest + DOGS.lift * lift};
}
/** which part of the cycle is happening (for highlights, HUD and sound) */
export function stage(S) {
  const p = frac(S);
  if (p < PH.pierce) return 'down';
  if (p < PH.loop0) return 'pierce';
  if (p < PH.catch) return 'loop';
  if (p < PH.release) return 'hook';
  if (p < PH.done) return 'tighten';
  return 'feed';
}
export const doneCount = S => Math.floor(S - PH.done);     // index of the last finished stitch
export const holeZ = (j, S) => FAB.L * j + fabricOffset(S); // world z of the hole of stitch j
export {N, BED_Y};
