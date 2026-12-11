import * as THREE from 'three';
import {clamp, lerp, smooth} from './gfx.js';

const v = (x, y, z) => new THREE.Vector3(x, y, z);

export function frame(poi, {az = -0.55, el = 1.35, dist = 2.4, fov = 38} = {}) {
  const c = v(...poi.c);
  const ce = Math.cos(el), se = Math.sin(el);
  const p = c.clone().add(v(Math.sin(az) * ce * dist, se * dist, Math.cos(az) * ce * dist));
  return {p: p.toArray(), target: c.toArray(), fov};
}

export class Rig {
  constructor(keys) {
    this.keys = keys.slice().sort((a, b) => a.t - b.t);
    this.t0 = this.keys[0].t;
    this.t1 = this.keys[this.keys.length - 1].t;
    const pos = this.keys.map(k => v(...k.p));
    const tgt = this.keys.map(k => v(...k.target));
    this.posCurve = this.keys.length === 1 ? null : new THREE.CatmullRomCurve3(pos, false, 'catmullrom', 0.25);
    this.tgtCurve = this.keys.length === 1 ? null : new THREE.CatmullRomCurve3(tgt, false, 'catmullrom', 0.25);
    this.fovCurve = this.keys.length === 1 ? null : new THREE.CatmullRomCurve3(
      this.keys.map(k => v(k.t, k.fov, 0)), false, 'catmullrom', 0.25
    );
  }

  apply(t, camera) {
    const u = clamp((t - this.t0) / Math.max(1e-4, this.t1 - this.t0));
    const e = smooth(u);
    if (this.posCurve) {
      camera.position.copy(this.posCurve.getPointAt(e));
      camera.lookAt(this.tgtCurve.getPointAt(e));
      const f = this.fovCurve.getPointAt(e);
      camera.fov = f.y;
    } else {
      const k = this.keys[0];
      camera.position.set(...k.p);
      camera.lookAt(k.target);
      camera.fov = k.fov;
    }
    camera.updateProjectionMatrix();
  }
}

export function shotRig(poi, move = 'hold', dur = 4, opts = {}) {
  const base = frame(poi);
  const keys = [];
  const add = (t, az, el, dist, fov) => {
    const f = frame(poi, {az, el, dist, fov});
    keys.push({t, p: f.p, target: f.target, fov});
  };
  const t0 = opts.t0 ?? 0;
  const t1 = opts.t1 ?? dur;
  const az0 = opts.az ?? base.az ?? -0.55;
  const el0 = opts.el ?? 1.35;
  const d0 = opts.dist ?? poi.r ?? 2.35;
  const f0 = opts.fov ?? poi.fov ?? 38;
  if (move === 'hold') {
    // A static shot still needs a readable, level-ish three-quarter view; the
    // generic frame() elevation (1.35 rad) looks straight down at empty floor
    // for wide POIs and produces a near-black frame.
    add(t0, az0, Math.min(el0, 0.85), d0 * 1.12, f0);
  } else if (move === 'push' || move === 'dolly') {
    add(t0, az0, el0, d0, f0);
    add(t0 + (t1 - t0) * 0.55, az0, el0, d0 * 0.72, f0 + 1.5);
    add(t1, az0, el0, d0 * 0.46, f0 + 3);
  } else if (move === 'pull' || move === 'reveal') {
    add(t0, az0, el0, d0 * 0.48, f0 + 3);
    add(t0 + (t1 - t0) * 0.45, az0, el0, d0 * 0.74, f0 + 1.5);
    add(t1, az0, el0, d0, f0);
  } else if (move === 'orbit' || move === 'orbitR') {
    const dir = move === 'orbit' ? 1 : -1;
    add(t0, az0, el0, d0, f0);
    add(t0 + (t1 - t0) * 0.5, az0 + dir * 0.55, el0 + 0.08, d0 * 0.92, f0 + 1);
    add(t1, az0 + dir * 1.05, el0, d0, f0);
  } else if (move === 'crane') {
    add(t0, az0, el0 - 0.35, d0 * 1.05, f0);
    add(t0 + (t1 - t0) * 0.55, az0 + 0.12, el0 + 0.05, d0 * 0.9, f0 + 1);
    add(t1, az0 + 0.25, el0 + 0.42, d0 * 0.95, f0 + 2);
  } else if (move === 'top') {
    add(t0, az0, 1.95, d0 * 1.25, f0 + 4);
    add(t0 + (t1 - t0) * 0.55, az0 + 0.18, 1.72, d0 * 1.12, f0 + 2);
    add(t1, az0 + 0.3, 1.55, d0, f0 + 1);
  } else if (move === 'low') {
    add(t0, az0 - 0.1, 0.32, d0 * 1.1, f0 + 2);
    add(t0 + (t1 - t0) * 0.55, az0 + 0.08, 0.48, d0 * 0.95, f0);
    add(t1, az0 + 0.16, 0.72, d0, f0 - 1);
  } else if (move === 'macro') {
    add(t0, az0, el0, d0 * 0.55, f0 + 8);
    add(t0 + (t1 - t0) * 0.6, az0 + 0.04, el0 + 0.02, d0 * 0.42, f0 + 10);
    add(t1, az0 + 0.08, el0, d0 * 0.36, f0 + 12);
  } else if (move === 'track') {
    add(t0, az0, el0, d0, f0);
    add(t0 + (t1 - t0) * 0.55, az0 + 0.16, el0 + 0.06, d0 * 0.82, f0 + 1);
    add(t1, az0 + 0.32, el0, d0 * 0.7, f0 + 2);
  } else if (move === 'whip') {
    add(t0, az0, el0, d0 * 1.05, f0 + 2);
    add(t0 + (t1 - t0) * 0.32, az0 + 0.85, el0 + 0.08, d0 * 0.92, f0 + 1);
    add(t1, az0 + 1.0, el0, d0, f0);
  } else {
    add(t0, az0, el0, d0, f0);
    add(t1, az0, el0, d0 * 0.85, f0 + 1);
  }
  return new Rig(keys);
}

export function addHandheldDrift(rig, amp = 0.012, freq = 0.7) {
  // deterministic micro-drift is intentionally omitted; the shot rigs already
  // use curved Catmull-Rom paths, which read as motivated camera movement.
  return rig;
}
