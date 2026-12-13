// Peck contact check: every aimed pigeon's beak tip must land on its target image at
// the strike, and point at it between strikes. Samples every frame of each peck window
// (authored time). Run from Animation/:
//   CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/lib node projects/pigeon-missile/tests/peck-contact.mjs
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {writeFile, mkdir} from 'node:fs/promises';
import {serve, ROOT} from '../../../tools/server.mjs';
import path from 'node:path';
const WINDOWS = [[3.2, 12.4, 'hook missile'], [30, 46, 'lab training'], [51, 76, 'guidance mock-up'], [84.9, 94, 'demo simulator'], [110.8, 112.6, 'pay screen']];
const web = await serve({port: 0});
const args = ['--no-sandbox', '--enable-unsafe-swiftshader'];
if (process.env.CHROMIUM_PATH === '/tmp/chromium') args.push('--single-process', '--no-zygote', '--in-process-gpu', '--use-gl=angle', '--use-angle=swiftshader');
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined, args});
let report;
try {
  const page = await browser.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${web.port}/projects/pigeon-missile/index.html?width=270`, {waitUntil: 'networkidle'});
  await page.waitForFunction(() => window.renderSafe || window.renderError, null, {timeout: 180000});
  assert.equal(await page.evaluate(() => window.renderError || null), null);
  report = await page.evaluate(async windows => {
    const {PIGEONS} = await import('/projects/pigeon-missile/world/pigeon.js');
    const {stateAt} = await import('/projects/pigeon-missile/direction/choreography.js');
    const {world, camera} = window.__dbg;  // world update only (no GPU render) — fast
    const out = [];
    for (const [a, b, name] of windows) {
      const r = {name, frames: 0, strikes: 0, maxStrikeError: 0, maxRestAngle: 0, maxExt: 0, minExt: 0, leanRange: [9, -9], birds: new Set()};
      for (let t = a; t <= b; t += 1 / 24) {
        world.update(stateAt(t), camera);
        r.frames++;
        for (const p of PIGEONS) {
          if (!p.reach.aimed || Math.abs(p.reach.t - t) > 1e-9) continue;
          let v = p.root, shown = true; while (v) { if (!v.visible) { shown = false; break; } v = v.parent; }
          if (!shown) continue;
          r.birds.add(p.root.name);
          const B = (r.per ??= {})[p.root.name] ??= {maxExt: -9, minExt: 9, lean: [9, -9]};
          B.maxExt = Math.max(B.maxExt, p.reach.ext); B.minExt = Math.min(B.minExt, p.reach.ext); B.lean = [Math.min(B.lean[0], p.reach.lean), Math.max(B.lean[1], p.reach.lean)];
          const tip = p.beakTip(), tgt = p.reach.target;
          r.maxExt = Math.max(r.maxExt, p.reach.ext); r.minExt = Math.min(r.minExt, p.reach.ext);
          r.leanRange = [Math.min(r.leanRange[0], p.reach.lean), Math.max(r.leanRange[1], p.reach.lean)];
          if (p.reach.peck > 0.999) { r.strikes++; r.maxStrikeError = Math.max(r.maxStrikeError, tip.distanceTo(tgt)); }
          if (p.reach.peck < 0.001) {  // at rest the beak must point at the target
            p.head.updateWorldMatrix(true, false);
            const pivot = p.head.getWorldPosition(new tip.constructor()), d1 = tip.clone().sub(pivot).normalize(), d2 = tgt.clone().sub(pivot).normalize();
            r.maxRestAngle = Math.max(r.maxRestAngle, Math.acos(Math.min(1, d1.dot(d2))) * 180 / Math.PI);
          }
        }
      }
      r.birds = [...r.birds]; out.push(r);
    }
    return out;
  }, WINDOWS);
  for (const r of report) { console.log(r.name, r.frames, 'frames', r.strikes, 'strikes, max strike err', r.maxStrikeError.toExponential(1), 'rest angle', r.maxRestAngle.toFixed(4)); for (const [n, b] of Object.entries(r.per || {})) console.log('   ', n.padEnd(24), 'neck', b.minExt.toFixed(3), '..', b.maxExt.toFixed(3), 'lean', b.lean.map(v => v.toFixed(2)).join('..')); }
  for (const r of report) {
    assert.ok(r.birds.length > 0, `${r.name}: no aimed birds`);
    assert.ok(r.maxStrikeError < 0.004, `${r.name}: beak misses the image by ${r.maxStrikeError} m`);
    assert.ok(r.maxRestAngle < 2, `${r.name}: beak not pointed at target (${r.maxRestAngle}°)`);
    assert.ok(r.maxExt < 0.06 && r.minExt > -0.06, `${r.name}: neck stretch ${r.minExt}..${r.maxExt} m`);
  }
  assert.deepEqual(errors, []);
  console.log('PASS peck contact');
} finally {
  if (report) { await mkdir(path.join(ROOT, 'output/pigeon-missile'), {recursive: true}); await writeFile(path.join(ROOT, 'output/pigeon-missile/peck-contact.json'), JSON.stringify(report, null, 1)); }
  await browser.close(); web.close?.(); process.exit(process.exitCode ?? 0);
}
