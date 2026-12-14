// Lens + camera placement + the camera audit (run before any render).
import * as T from '../../../engine/vendor/three.module.js';
import {stateAt, DURATION, FPS, WINDOWS} from './choreography.js';
import {SOLIDS, heightAt} from '../world/layout.js';

export const FOV = 46;
export function setCamera(camera, state) {
  camera.position.set(...state.eye);
  camera.up.set(0, 1, 0);
  camera.lookAt(...state.aim);
  camera.updateMatrixWorld(true);
}
export function project(point, camera) {
  const v = new T.Vector3(...point).project(camera);
  const inFront = new T.Vector3(...point).applyMatrix4(camera.matrixWorldInverse).z < 0;
  return {x: v.x, y: v.y, inFront};
}
/** Every frame: terrain/solid clearance, orientation step, focus framing while settled. */
export function auditCamera(aspect = 9 / 16, speed = 1) {   // audits the DELIVERED frames (narration time f*speed/FPS)
  const c = new T.PerspectiveCamera(FOV, aspect, .05, 20000);
  const frames = Math.round(DURATION * FPS / speed), issues = [], framing = [];
  let prev = null, maxAngle = 0, maxStep = 0, minClear = Infinity;
  for (let f = 0; f < frames; f++) {
    const s = stateAt(Math.min(DURATION, f * speed / FPS)); setCamera(c, s);
    const p = c.position;
    minClear = Math.min(minClear, p.y - heightAt(p.x, p.z));
    for (const b of SOLIDS) if (!(b.holes || []).some(([h0, h1, top]) => p.x > h0 && p.x < h1 && p.y < top) && p.x > b.x1 && p.x < b.x2 && p.y > b.y1 && p.y < b.y2 && p.z > b.z1 && p.z < b.z2) issues.push({t: s.t, problem: b.name});
    if (prev) { maxAngle = Math.max(maxAngle, c.quaternion.angleTo(prev.q) * 180 / Math.PI); maxStep = Math.max(maxStep, p.distanceTo(prev.p)); }
    prev = {q: c.quaternion.clone(), p: p.clone()};
    if (s.settled) {
      const q = project(s.focus, c);
      if (!q.inFront || Math.abs(q.x) > .9 || q.y < -.6 || q.y > .8) framing.push({t: +s.t.toFixed(3), shot: s.shot, x: +q.x.toFixed(2), y: +q.y.toFixed(2)});
    }
    if (![...p.toArray(), ...s.aim].every(Number.isFinite)) issues.push({t: s.t, problem: 'non-finite pose'});
  }
  return {frames, speed, issues, framing, maximumOrientationStep: maxAngle, maximumPositionStep: maxStep, minimumClearance: minClear,
    pass: !issues.length && !framing.length && maxAngle <= 4.5};
}
