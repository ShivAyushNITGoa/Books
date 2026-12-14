// Draw every scene at every framing and a few fractions; report failures.
// Usage: node tools/smoke.mjs [sceneKey...]   (default: all scheduled scenes)
import {readFileSync} from 'node:fs';
import {Renderer} from '../engine/render.js';
import * as SC from '../engine/scenes.js';

const plan = JSON.parse(readFileSync('render/shots.json', 'utf8'));
const scheduled = [...new Set(plan.shots.map(s => s.scene))];
const keys = process.argv.slice(2).length ? process.argv.slice(2) : scheduled;

const r = new Renderer('.', {captions: false});
const FRACS = [0.05, 0.35, 0.7, 0.95];
let tested = 0, failed = 0;
for (const name of keys) {
  const sc = SC[name];
  if (!sc || typeof sc.draw !== 'function') { console.log('SKIP (no draw)', name); continue; }
  const dur = Math.max(1, (sc.profile?.target ?? 3));
  for (let fi = 0; fi < sc.framings.length; fi++) {
    for (const frac of FRACS) {
      r.plan.shots = [{
        i: 0, scene: name, t0: 0, t1: dur, dur, frames: Math.round(dur * 24),
        framing: fi, cam: sc.framings[fi], driftX: 8, driftY: 4, dolly: 0.03,
        transition: 'cut', captions: [],
      }];
      r.shotAt = () => ({shot: r.plan.shots[0], idx: 0});
      r.errors = null;
      try {
        r.drawFrame(Math.round(dur * frac * 24));
      } catch (e) {
        r.errors = (r.errors || []).concat(String(e && e.stack || e));
      }
      tested++;
      if (r.errors) {
        failed++;
        console.log(`FAIL ${name} framing ${frac} frac:`, r.errors[0].split('\n')[0]);
      }
    }
  }
}
console.log(`smoke: ${tested} draws, ${failed} failures`);
process.exit(failed ? 1 : 0);
