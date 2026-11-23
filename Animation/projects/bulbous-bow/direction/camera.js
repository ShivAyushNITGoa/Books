import * as T from '../../../engine/vendor/three.module.js';
import {bulbSurfacePoints} from '../assets/ship.js';
import {stateAt, DURATION} from './choreography.js';

export const FILM_FOV = 50;
const RATE = 60;
let track, eyeTrack, dollyTrack;
function gaussSmooth(values, sigma) {
  const radius = Math.ceil(sigma * RATE * 3), out = new Float64Array(values.length);
  for (let i = 0; i < values.length; i++) {
    let wsum = 0, sum = 0;
    for (let j = -radius; j <= radius; j++) {
      const w = Math.exp(-0.5 * (j / (sigma * RATE)) ** 2);
      wsum += w; sum += values[Math.max(0, Math.min(values.length - 1, i + j))] * w;
    }
    out[i] = sum / wsum;
  }
  return out;
}
function rawDollyAt(time) {
  const state = stateAt(time);
  const c = new T.PerspectiveCamera(FILM_FOV, 9 / 16, .15, 13000);
  c.position.set(...smoothedEye(time));
  c.quaternion.copy(orientationAt(time));
  c.updateMatrixWorld(true);
  const tanY = Math.tan(c.fov * Math.PI / 360), tanX = tanY * c.aspect;
  const needs = [0];
  for (const point of focusPoints(state)) {
    const v = point.applyMatrix4(c.matrixWorldInverse), depth = -v.z;
    needs.push(Math.abs(v.x)/(tanX*.84)-depth, (v.y>=0?v.y/(tanY*.71):-v.y/(tanY*.56))-depth);
  }
  const max = Math.max(...needs);
  // Product with the focus weight is smoothed as ONE signal so window ramps
  // and fit changes round together (the value is ~0 outside windows, so the
  // application below needs no gate that could cliff at a window edge).
  return (max + Math.log(needs.reduce((n,v)=>n+Math.exp((v-max)*6),0))/6) * state.focusWeight;
}
function buildTracks() {
  track = [];
  const up = new T.Vector3(0, 1, 0), matrix = new T.Matrix4();
  const raw = [];
  for (let i = 0; i <= Math.ceil(DURATION * RATE); i++) {
    const state = stateAt(i / RATE);
    raw.push(state.eye);
    matrix.lookAt(new T.Vector3(...state.eye), new T.Vector3(...state.aim), up);
    const q = new T.Quaternion().setFromRotationMatrix(matrix);
    if (track.length && track.at(-1).dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
    track.push(q);
  }
  // Gaussian-smoothed position track: removes C1 tangent kinks at keys so the
  // rendered eye glides through every corner instead of ticking between slopes.
  const SIGMA = 0.5, radius = 15;
  eyeTrack = new Float64Array(raw.length * 3);
  for (let i = 0; i < raw.length; i++) {
    let wsum = 0, x = 0, y = 0, z = 0;
    for (let j = -radius; j <= radius; j++) {
      const k = Math.max(0, Math.min(raw.length - 1, i + j));
      const w = Math.exp(-0.5 * (j / (SIGMA * RATE)) ** 2);
      wsum += w; x += raw[k][0] * w; y += raw[k][1] * w; z += raw[k][2] * w;
    }
    eyeTrack[i * 3] = x / wsum; eyeTrack[i * 3 + 1] = y / wsum; eyeTrack[i * 3 + 2] = z / wsum;
  }
  // The portrait dolly is smoothed in time as well: releasing tens of metres
  // of backoff inside a 0.8 s focus fade produced acceleration spikes. The
  // smoothed track keeps the plateau exact (constant target) and rounds only
  // the ramps.
  const rawDolly = new Float64Array(track.length);
  for (let i = 0; i < track.length; i++) rawDolly[i] = rawDollyAt(i / RATE);
  dollyTrack = gaussSmooth(rawDolly, 0.18);
}
function sampleTrack(values, time) {
  const index = Math.max(0, Math.min(values.length - 1, time * RATE));
  const a = Math.floor(index), b = Math.min(values.length - 1, a + 1), u = index - a;
  return values[a] * (1 - u) + values[b] * u;
}
function smoothedEye(time) {
  if (!eyeTrack) buildTracks();
  const index = Math.max(0, Math.min(eyeTrack.length / 3 - 1, time * RATE));
  const a = Math.floor(index), b = Math.min(eyeTrack.length / 3 - 1, a + 1), u = index - a;
  return [0, 1, 2].map(axis => eyeTrack[a * 3 + axis] * (1 - u) + eyeTrack[b * 3 + axis] * u);
}
function orientationAt(time) {
  if (!track) buildTracks();
  const sum = new T.Vector4();
  for (let i = -18; i <= 18; i++) {
    const offset = i / 6;
    const index = Math.max(0, Math.min(track.length - 1, (time + offset) * RATE));
    const a = Math.floor(index), b = Math.min(track.length - 1, a + 1);
    const q = track[a].clone().slerp(track[b], index - a);
    sum.addScaledVector(new T.Vector4(q.x, q.y, q.z, q.w), Math.exp(-0.5 * (offset / 1.1) ** 2));
  }
  return new T.Quaternion(sum.x, sum.y, sum.z, sum.w).normalize();
}

/** One physical camera: no turntable, object-centred orbit or replacement rig. */
export function setCamera(camera, state) {
  if(camera.fov!==FILM_FOV){camera.fov=FILM_FOV;camera.updateProjectionMatrix();}
  camera.position.set(...smoothedEye(state.t));
  camera.quaternion.copy(orientationAt(state.t));
  camera.updateMatrixWorld(true);
  // Portrait composition protects the COMPLETE explanatory feature, not the
  // whole 132 m hull during a close-up. Smooth backward fitting never orbits
  // or automatically recentres the object, and fades out before transitions.
  const dolly = sampleTrack(dollyTrack, state.t);
  if (dolly > 0) {
    camera.position.addScaledVector(camera.getWorldDirection(new T.Vector3()), -dolly);
    camera.updateMatrixWorld(true);
  }
}
export function projectedEnvelope(points, camera) {
  const out = {min: [Infinity, Infinity], max: [-Infinity, -Infinity], inFront: true};
  for (const p of points) {
    const local = p.clone().applyMatrix4(camera.matrixWorldInverse);
    if (local.z >= -0.1) out.inFront = false;
    const ndc = p.clone().project(camera);
    for (let axis = 0; axis < 2; axis++) {
      const value = axis ? ndc.y : ndc.x;
      out.min[axis] = Math.min(out.min[axis], value); out.max[axis] = Math.max(out.max[axis], value);
    }
  }
  return out;
}
export function focusPoints(state) {
  const p = state.focus;
  if (['dry-bulb', 'sea-bulb'].includes(state.focusKind) || state.focusKind==='final-voyage' && state.t>200) {
    const origin = state.focusKind==='dry-bulb' ? [-420,0,0] : state.ship;
    return bulbSurfacePoints().filter(v=>v[2]<-63.8).map(v=>new T.Vector3(v[0]+origin[0],v[1]+origin[1],v[2]+origin[2]));
  }
  const size = ['dry-bulb', 'sea-bulb'].includes(state.focusKind) ? [3.2, 3.3, 6.3]
    : state.focusKind === 'tank-model' ? [0.9, 0.8, 4.2]
    : state.focusKind === 'design-model' ? [1.2, 1.6, 6]
    : state.focusKind === 'pond' ? [10, 0.5, 6] : [3.5, 2.5, 6.5];
  const points = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    points.push(new T.Vector3(p[0] + x * size[0], p[1] + y * size[1], p[2] + z * size[2]));
  }
  return points;
}
