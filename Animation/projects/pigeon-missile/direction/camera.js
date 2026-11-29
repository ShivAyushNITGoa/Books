import * as T from '../../../engine/vendor/three.module.js';
import {stateAt, DURATION, FOCUS_WINDOWS} from './choreography.js';

const WIDTH = 720, HEIGHT = 1280, ASPECT = WIDTH / HEIGHT;
const FPS = 24, RATE = 60;
const TAN_Y = Math.tan(46 * Math.PI / 360), TAN_X = TAN_Y * ASPECT;
// Portrait aspect makes the horizontal frame NARROW: a wide scene feature needs
// the camera much farther back than a landscape shot would. Sizes below are the
// protected slice of each feature; the dolly pulls back until the slice fits.
const FOCUS_SIZE = {
  missile: [14, 7, 14],
  range: [26, 5, 26],
  lab: [30, 12, 22],
  training: [5, 4, 4],
  nosecone: [20, 10, 12],
  signals: [20, 10, 12],
  bays: [12, 6, 8],
  engineer: [6, 6, 5],
  demo: [18, 10, 18],
  cancel: [5.8, 3.5, 3.5],
  lot: [24, 10, 24],
  pigeon: [4, 3.5, 4],
};
const FOVEDGE = 0.94;

const ramp = (a, b, t) => {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

export function focusPoints(state) {
  const size = FOCUS_SIZE[state.focusKind] || [24, 12, 24];
  const focus = new T.Vector3(...state.focus);
  return [new T.Vector3(focus.x - size[0], focus.y - size[1], focus.z - size[2]),
    new T.Vector3(focus.x + size[0], focus.y + size[1], focus.z + size[2])];
}

function envelope(min, max, camera) {
  const bounds = {min: [Infinity, Infinity], max: [-Infinity, -Infinity], inFront: true};
  const matrix = camera.matrixWorldInverse;
  for (const point of [min, max,
    new T.Vector3(min.x, max.y, min.z), new T.Vector3(max.x, min.y, min.z),
    new T.Vector3(min.x, min.y, max.z), new T.Vector3(max.x, max.y, max.z),
    new T.Vector3(min.x, max.y, max.z), new T.Vector3(max.x, min.y, max.z)]) {
    point.applyMatrix4(matrix);
    if (point.z > -0.5) { bounds.inFront = false; continue; }
    const x = -point.x / (point.z * TAN_X), y = -point.y / (point.z * TAN_Y);
    bounds.min = [Math.min(bounds.min[0], x), Math.min(bounds.min[1], y)];
    bounds.max = [Math.max(bounds.max[0], x), Math.max(bounds.max[1], y)];
  }
  return bounds;
}

function fitDepth(focus, size, camera) {
  const needs = [0];
  const corners = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    corners.push(new T.Vector3(focus[0] + x * size[0], focus[1] + y * size[1], focus[2] + z * size[2]));
  }
  for (const v of corners) {
    v.applyMatrix4(camera.matrixWorldInverse);
    const depth = -v.z;
    if (depth < 0) continue;
    needs.push(
      Math.abs(v.x) / (TAN_X * 0.84) - depth,
      Math.abs(v.y) / (TAN_Y * 0.71) - depth,
      Math.abs(v.y) / (TAN_Y * 0.56) - depth);
  }
  const max = Math.max(...needs);
  return max + Math.log(needs.reduce((n, v) => n + Math.exp((v - max) * 6), 0)) / 6;
}

// ——— 60 Hz render tracks, Gaussian-smoothed in index space ———
// Mirrors the bulbous-bow rig: sample stateAt at RATE, smooth position and
// orientation (quaternion sign continuity), then a smoothed focus-weighted
// dolly so portrait framing never clips the protected feature.
const RAW = [];
for (let i = 0; i <= Math.ceil(DURATION * RATE); i++) {
  const state = stateAt(i / RATE);
  const matrix = new T.Matrix4().lookAt(
    new T.Vector3(...state.eye), new T.Vector3(...state.aim), new T.Vector3(0, 1, 0));
  const q = new T.Quaternion().setFromRotationMatrix(matrix);
  if (RAW.length && RAW.at(-1).q.dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
  RAW.push({eye: state.eye.slice(), aim:state.aim.slice(), q, focus: state.focus, weight: state.focusWeight, kind: state.focusKind});
}

const SIGMA = 0.82, RADIUS = Math.ceil(SIGMA * RATE * 3);
function gaussAt(getter, comps, index, sigma = SIGMA) {
  const radius = Math.ceil(sigma * RATE * 3);
  let wsum = 0; const acc = new Array(comps).fill(0);
  for (let j = -radius; j <= radius; j++) {
    const k = Math.max(0, Math.min(RAW.length - 1, index + j));
    const w = Math.exp(-0.5 * (j / (sigma * RATE)) ** 2);
    const v = getter(RAW[k]);
    for (let c = 0; c < comps; c++) acc[c] += v[c] * w;
    wsum += w;
  }
  return acc.map(v => v / wsum);
}
const eyeTrack = RAW.map((_, i) => gaussAt(r => r.eye, 3, i));
const quatTrack = RAW.map((_, i) => {
  const s = gaussAt(r => [r.q.x, r.q.y, r.q.z, r.q.w], 4, i, 1.02);
  const q = new T.Quaternion(s[0], s[1], s[2], s[3]).normalize();
  // An explanatory close-up must not aim at its NEXT destination. Re-anchor
  // the office eyeline to the smoothed eye until the sentence finishes, then
  // release it continuously before the forward journey to the lot.
  const t=i/RATE,hold=.95*ramp(93.6,94.6,t)*(1-ramp(100.45,103.2,t));
  if(hold>0){
    const locked=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(
      new T.Vector3(...eyeTrack[Math.min(i,Math.round(100.4*RATE))]),new T.Vector3(...RAW[Math.min(i,Math.round(100.4*RATE))].aim),new T.Vector3(0,1,0)));
    q.slerp(locked,hold);
  }
  // Quaternion averaging may introduce roll even when every authored key is
  // level. Reconstruct from the filtered direction and a fixed world up.
  const forward = new T.Vector3(0, 0, -1).applyQuaternion(q);
  const level = new T.Matrix4().lookAt(new T.Vector3(), forward, new T.Vector3(0, 1, 0));
  q.setFromRotationMatrix(level);
  return [q.x, q.y, q.z, q.w];
});
// Full-fit portrait dolly, Gaussian-smoothed in time; the focus weight is
// applied at sample time so settled frames always carry the exact fit (the
// plateau must not be dragged down by the neighbouring window ramps).
const fitCamera = new T.PerspectiveCamera(46, ASPECT, 0.15, 13000);
const rawDolly = RAW.map((r, i) => {
  // Fixed-point solve: an oblique corner's depth grows by only dolly·cosθ, so a
  // single fit step undershoots; re-evaluate at the backed-off pose until the
  // residual need is ~0 (3 iterations converge well inside the 0.94 edge).
  const size = FOCUS_SIZE[r.kind] || [24, 12, 24];
  let d = 0;
  for (let k = 0; k < 3; k++) {
    fitCamera.position.set(...eyeTrack[i]);
    fitCamera.quaternion.set(...quatTrack[i]);
    fitCamera.updateMatrixWorld(true);
    if (d > 0) {
      const dir = fitCamera.getWorldDirection(new T.Vector3());
      fitCamera.position.addScaledVector(dir, -d);
      fitCamera.updateMatrixWorld(true);
    }
    const need = fitDepth(r.focus, size, fitCamera);
    if (!(need > 0)) break;
    d += need;
  }
  // Hard cap: legitimate fits stay ≤ 50 m for this film's shot distances; a
  // box viewed edge-on during an aim swing can demand absurd backoffs, which
  // must not leak into the track.
  d = Math.min(d, 100);
  const t = i / RATE;
  let gate = 0;
  for (const [start, end] of FOCUS_WINDOWS) {
    gate = Math.max(gate, ramp(start - 3, start, t) * (1 - ramp(end, end + 0.5, t)));
  }
  return d * gate;
});
// The fit is gated (3 s lead-in, 1 s tail) BEFORE the Gaussian so travel-leg
// fits never pollute a window plateau and releases stay gentle; the envelope
// window's own 0.8 s ramp sits well inside the gate's plateau.
const dollyTrack = RAW.map((_, i) => {
  let wsum = 0, sum = 0;
  for (let j = -RADIUS; j <= RADIUS; j++) {
    const k = Math.max(0, Math.min(RAW.length - 1, i + j));
    const w = Math.exp(-0.5 * (j / (SIGMA * RATE)) ** 2);
    wsum += w; sum += rawDolly[k] * w;
  }
  return sum / wsum;
});

function sampleScalar(values, time) {
  const index = Math.max(0, Math.min(values.length - 1, time * RATE));
  const a = Math.floor(index), b = Math.min(values.length - 1, a + 1), u = index - a;
  return values[a] * (1 - u) + values[b] * u;
}
function sampleVec(values, time, comps) {
  // Interpolate the two neighbouring samples directly: no per-frame 7,000
  // element allocations, which previously caused GC judder in live playback.
  const index = Math.max(0, Math.min(values.length - 1, time * RATE));
  const a = Math.floor(index), b = Math.min(values.length - 1, a + 1), u = index - a;
  return Array.from({length: comps}, (_, c) => values[a][c] * (1-u) + values[b][c] * u);
}

export function setCamera(camera, state) {
  camera.aspect = ASPECT;
  camera.updateProjectionMatrix();
  const eye = sampleVec(eyeTrack, state.t, 3);
  camera.position.set(eye[0], eye[1], eye[2]);
  const qs = sampleVec(quatTrack, state.t, 4);
  camera.quaternion.set(qs[0], qs[1], qs[2], qs[3]).normalize();
  camera.updateMatrixWorld(true);
  const dolly = sampleScalar(dollyTrack, state.t);
  if (dolly > 0) {
    // Positive dolly is BACKOFF: pull away along the view direction so the
    // protected portrait feature fits the narrow frame.
    const dir = camera.getWorldDirection(new T.Vector3());
    camera.position.addScaledVector(dir, -dolly);
  }
  camera.updateMatrixWorld(true);
  return dolly;
}

export function projectedEnvelope(points, camera) {
  camera.updateMatrixWorld(true);
  let min = [Infinity, Infinity], max = [-Infinity, -Infinity], inFront = true;
  for (const point of points) {
    const projected = point.clone().project(camera);
    if (projected.z > 1) { inFront = false; continue; }
    min = [Math.min(min[0], projected.x), Math.min(min[1], projected.y)];
    max = [Math.max(max[0], projected.x), Math.max(max[1], projected.y)];
  }
  return {min, max, inFront};
}

export function envelopeBounds(focus, size, camera) {
  camera.updateMatrixWorld(true);
  return envelope(new T.Vector3(focus[0] - size[0], focus[1] - size[1], focus[2] - size[2]),
    new T.Vector3(focus[0] + size[0], focus[1] + size[1], focus[2] + size[2]), camera);
}
export {FOVEDGE};
