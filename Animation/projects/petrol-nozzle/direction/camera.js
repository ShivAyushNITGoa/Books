import * as T from '../../../engine/vendor/three.module.js';
import {stateAt, DURATION} from './choreography.js';

export const FILM_FOV = 50;

/**
 * Protected half-extents per focus kind (portrait deliverable).
 * Like the ship films: protect the COMPLETE EXPLANATORY FEATURE the beat is
 * about — never the whole 17 m exhibit — so the fit-dolly stays a few metres.
 */
export const FOCUS_SIZE = {
  station: [3.8, 2.8, 4.2],
  car: [2.4, 1.5, 2.2],
  nozzle: [3.4, 2.4, 2.2],
  tip: [2.0, 1.5, 1.5],
  venturi: [1.7, 1.3, 1.3],
  neck: [2.4, 2.0, 2.2],
  mechanism: [2.6, 1.6, 1.5],
  valve: [1.6, 1.3, 1.3],
  demo: [2.4, 2.4, 2.2],
};

let track;
function orientationAt(time) {
  const rate = 60;
  if (!track) {
    track = [];
    const up = new T.Vector3(0, 1, 0), matrix = new T.Matrix4();
    const eyeV = new T.Vector3(), aimV = new T.Vector3(), target = new T.Vector3();
    const right = new T.Vector3(), camUp = new T.Vector3();
    for (let i = 0; i <= Math.ceil(DURATION * rate); i++) {
      const state = stateAt(i / rate);
      eyeV.set(...state.eye);
      aimV.set(...state.aim);
      // compositional bias: aim off the subject along the camera's own axes
      // so it sits on the thirds; two-pass lookAt keeps the horizon level.
      matrix.lookAt(eyeV, aimV, up);
      const q0 = new T.Quaternion().setFromRotationMatrix(matrix);
      right.set(1, 0, 0).applyQuaternion(q0);
      camUp.set(0, 1, 0).applyQuaternion(q0);
      target.copy(aimV)
        .addScaledVector(right, state.bias[0])
        .addScaledVector(camUp, state.bias[1]);
      matrix.lookAt(eyeV, target, up);
      const q = new T.Quaternion().setFromRotationMatrix(matrix);
      if (track.length && track.at(-1).dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
      track.push(q);
    }
  }
  const sum = new T.Vector4();
  for (let i = -12; i <= 12; i++) {
    const offset = i / 5;
    const index = Math.max(0, Math.min(track.length - 1, (time + offset) * rate));
    const a = Math.floor(index), b = Math.min(track.length - 1, a + 1);
    const q = track[a].clone().slerp(track[b], index - a);
    sum.addScaledVector(new T.Vector4(q.x, q.y, q.z, q.w), Math.exp(-0.5 * (offset / 0.9) ** 2));
  }
  return new T.Quaternion(sum.x, sum.y, sum.z, sum.w).normalize();
}

/**
 * One physical camera: authored position and aim, smoothed orientation,
 * and a smooth backward fit that protects the focus slice during settles.
 * It never orbits, recentres on its own or replaces the authored path.
 */
export function setCamera(camera, state) {
  if (camera.fov !== FILM_FOV) { camera.fov = FILM_FOV; camera.updateProjectionMatrix(); }
  camera.position.set(...state.eye);
  camera.quaternion.copy(orientationAt(state.t));
  camera.updateMatrixWorld(true);
  if (state.focusWeight > 0) {
    const tanY = Math.tan(camera.fov * Math.PI / 360), tanX = tanY * camera.aspect;
    const needs = [0];
    for (const point of focusPoints(state)) {
      const v = point.applyMatrix4(camera.matrixWorldInverse), depth = -v.z;
      needs.push(Math.abs(v.x) / (tanX * 0.88) - depth, (v.y >= 0 ? v.y / (tanY * 0.76) : -v.y / (tanY * 0.56)) - depth);
    }
    const max = Math.max(...needs);
    const dolly = max + Math.log(needs.reduce((n, v) => n + Math.exp((v - max) * 6), 0)) / 6;
    camera.position.addScaledVector(camera.getWorldDirection(new T.Vector3()), -dolly * state.focusWeight);
    camera.updateMatrixWorld(true);
  }
}

export function focusPoints(state) {
  const size = FOCUS_SIZE[state.focusKind] || FOCUS_SIZE.demo;
  const p = state.focus, points = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    points.push(new T.Vector3(p[0] + x * size[0], p[1] + y * size[1], p[2] + z * size[2]));
  }
  return points;
}

export function projectedEnvelope(points, camera) {
  const out = {min: [Infinity, Infinity], max: [-Infinity, -Infinity], inFront: true};
  for (const p of points) {
    const local = p.clone().applyMatrix4(camera.matrixWorldInverse);
    if (local.z >= -0.1) out.inFront = false;
    const ndc = p.clone().project(camera);
    for (let axis = 0; axis < 2; axis++) {
      const value = axis ? ndc.y : ndc.x;
      out.min[axis] = Math.min(out.min[axis], value);
      out.max[axis] = Math.max(out.max[axis], value);
    }
  }
  return out;
}
