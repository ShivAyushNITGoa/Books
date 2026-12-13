// Shared motion paths (world props and the camera rail both read these, so
// the camera always chases the real object). Times are narration seconds.
import * as T from '../../../engine/vendor/three.module.js';
import {clamp} from '../direction/math.js';
import {ZONES} from '../world/layout.js';

const R = ZONES.ramp;
/** Launch rail: start/end points (rail top + cradle). */
export const RAIL = {x0: R.x - 14, x1: R.x + 16, y0: 1.75, y1: 6.2, z: R.z};
export const railPoint = u => [RAIL.x0 + (RAIL.x1 - RAIL.x0) * u, RAIL.y0 + (RAIL.y1 - RAIL.y0) * u, RAIL.z];
export const RAIL_PITCH = Math.atan2(RAIL.y1 - RAIL.y0, RAIL.x1 - RAIL.x0);

function flight(points) {
  const c = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)), false, 'centripetal');
  c.arcLengthDivisions = 600; return c;
}

/* --- Chapter 1: launch from the ramp, over the base and range, into the ship. */
export const HOOK = {launch: 6.83, railEnd: 7.4, impact: 12.7};
const SHIP = ZONES.ship;
const hookCurve = flight([railPoint(1), [150, 15, 60], [300, 40, 46], [520, 58, 30], [730, 62, 22], [930, 52, 8], [1100, 30, -10], [SHIP.x - 40, 7, SHIP.z + 1], [SHIP.x - 4, 3.2, SHIP.z]]);
export const HOOK_LENGTH = hookCurve.getLength();

/** Pose of the hook missile: {p:[x,y,z], d:[dx,dy,dz], phase}. */
export function hookMissile(t) {
  if (t < HOOK.launch) return {p: railPoint(0), d: [Math.cos(RAIL_PITCH), Math.sin(RAIL_PITCH), 0], phase: 'rail'};
  if (t < HOOK.railEnd) {
    const u = ((t - HOOK.launch) / (HOOK.railEnd - HOOK.launch)) ** 2;
    return {p: railPoint(u), d: [Math.cos(RAIL_PITCH), Math.sin(RAIL_PITCH), 0], phase: 'launch'};
  }
  const tau = clamp((t - HOOK.railEnd) / (HOOK.impact - HOOK.railEnd));
  // Near-constant cruise (~230 m/s) so the chasing camera stays under 11 m/frame.
  const s = clamp(0.94 * tau + 0.06 * tau * tau);
  const p = hookCurve.getPointAt(s), d = hookCurve.getTangentAt(Math.min(s, 0.999));
  return {p: p.toArray(), d: d.toArray(), phase: tau >= 1 ? 'impact' : 'flight'};
}

/* --- Chapter 2: three bombers run in from the sea over the range. */
export const BOMB_RUN = {t0: 12.9, release: 15.05, fall: 1.9};
export function bomberPos(t, i) {
  const off = [[0, 0, 0], [-26, -4, 30], [-26, 3, -30]][i];
  const x = 1320 - 128 * (t - BOMB_RUN.t0);
  return [x + off[0] * -1, 110 + off[1], ZONES.range.z + 6 + off[2]];
}
/** Bomb impact points: deliberately wide of the bullseye. */
export const IMPACTS = [[-62, 44], [48, -58], [-104, -22], [92, 38], [-28, -96], [130, -12], [16, 84], [-146, 60], [70, 112], [-88, -118]]
  .map(([dx, dz], i) => ({x: ZONES.range.x + dx, z: ZONES.range.z + dz, t: BOMB_RUN.release + BOMB_RUN.fall + i * 0.16, bomber: i % 3}));
export function bombPos(t, b) {
  const tr = b.t - BOMB_RUN.fall, u = clamp((t - tr) / BOMB_RUN.fall);
  const start = bomberPos(tr, b.bomber);
  return [start[0] + (b.x - start[0]) * u, start[1] + (0.6 - start[1]) * u * u, start[2] + (b.z - start[2]) * u];
}

/* --- Chapter 7: demonstration launch while Skinner's screen tracks. */
export const DEMO = {launch: 86.6, railEnd: 87.15, end: 94.5};
const demoCurve = flight([railPoint(1), [140, 22, 58], [260, 60, 40], [480, 110, 10], [800, 150, -30], [1200, 160, -60]]);
export function demoMissile(t) {
  if (t < DEMO.launch) return {p: railPoint(0), d: [Math.cos(RAIL_PITCH), Math.sin(RAIL_PITCH), 0], phase: 'rail'};
  if (t < DEMO.railEnd) {
    const u = ((t - DEMO.launch) / (DEMO.railEnd - DEMO.launch)) ** 2;
    return {p: railPoint(u), d: [Math.cos(RAIL_PITCH), Math.sin(RAIL_PITCH), 0], phase: 'launch'};
  }
  const tau = clamp((t - DEMO.railEnd) / (DEMO.end - DEMO.railEnd));
  const s = clamp(0.3 * tau + 0.7 * tau * tau);
  return {p: demoCurve.getPointAt(s).toArray(), d: demoCurve.getTangentAt(Math.min(s, .999)).toArray(), phase: 'flight'};
}

/* --- Chapter 7: supply convoy along the base road. */
// Passes the workshop door (x 300) at ~83.1 s — "It received military support".
export const CONVOY = {t0: 81.0, t1: 88.0, x0: 420, x1: 30};
export const convoyX = (t, i) => CONVOY.x0 + (CONVOY.x1 - CONVOY.x0) * clamp((t - CONVOY.t0) / (CONVOY.t1 - CONVOY.t0)) + i * 14;
