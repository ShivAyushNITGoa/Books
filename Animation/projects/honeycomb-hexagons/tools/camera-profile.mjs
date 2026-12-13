#!/usr/bin/env node
// Per-transfer camera speed profile: peak turn (deg/frame) and peak image travel
// (eye step / distance to aim, deg/frame). Strobing at 24 fps shows up above ~3 deg/f turn
// or ~8 deg/f travel.   node projects/honeycomb-hexagons/tools/camera-profile.mjs [--all]
import * as T from '../../../engine/vendor/three.module.js';
import {stateAt} from '../direction/choreography.js';
import {setCamera, FOV} from '../direction/camera.js';
import {DURATION, FPS} from '../story/words.js';
export function profile() {
  const c = new T.PerspectiveCamera(FOV, 9 / 16, .05, 20000); let prev = null, pp = null, cur = null; const segs = [];
  let maxTurn = 0, maxTravel = 0;
  for (let f = 0; f < Math.round(DURATION * FPS); f++) {
    const s = stateAt(f / FPS); setCamera(c, s);
    if (prev) {
      const turn = c.quaternion.angleTo(prev) * 180 / Math.PI, d = c.position.distanceTo(new T.Vector3(...s.aim));
      const travel = c.position.distanceTo(pp) / d * 180 / Math.PI;
      maxTurn = Math.max(maxTurn, turn); maxTravel = Math.max(maxTravel, travel);
      if (turn > 1.2 || travel > 2.5) { cur ||= {a: f / FPS, turn: 0, travel: 0, shot: s.shot}; cur.b = f / FPS; cur.turn = Math.max(cur.turn, turn); cur.travel = Math.max(cur.travel, travel); }
      else if (cur) { segs.push(cur); cur = null; }
    }
    prev = c.quaternion.clone(); pp = c.position.clone();
  }
  return {segs, maxTurn, maxTravel};
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const {segs, maxTurn, maxTravel} = profile();
  for (const s of segs) console.log(s.a.toFixed(2), '-', s.b.toFixed(2), s.shot.padEnd(10), 'turn', s.turn.toFixed(2), ' travel', s.travel.toFixed(2));
  console.log('MAX turn', maxTurn.toFixed(2), 'deg/f  travel', maxTravel.toFixed(2), 'deg/f');
}
