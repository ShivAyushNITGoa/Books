// CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/lib node projects/elevator-doors/tests/browser.mjs
import {chromium} from 'playwright';
import {mkdir, writeFile} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import assert from 'node:assert/strict';
import path from 'node:path';
import {serve, ROOT} from '../../../tools/server.mjs';
const web = await serve({port: 0, host: '127.0.0.1'}); let browser;
const errors = [], samples = [];
try {
  const args = ['--no-sandbox', '--enable-unsafe-swiftshader'];
  if (process.env.CHROMIUM_PATH === '/tmp/chromium') args.push('--single-process', '--no-zygote', '--in-process-gpu', '--use-gl=angle', '--use-angle=swiftshader');
  browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined, args});
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', e => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${web.port}/projects/elevator-doors/index.html?width=${process.env.TEST_WIDTH || 360}`, {waitUntil: 'networkidle'});
  await page.waitForFunction(() => window.renderSafe || window.renderError, {}, {timeout: 240000});
  assert.equal(await page.evaluate(() => window.renderError), undefined);
  const audit = await page.evaluate(() => window.auditCamera());
  assert.ok(audit.pass, 'camera audit at the page aspect: ' + JSON.stringify(audit).slice(0, 500));
  assert.equal(await page.evaluate(() => document.querySelector('#vo').getAttribute('src')), 'delivery/mix.flac');
  for (const t of [0.5, 4.5, 8, 11, 16, 24, 27.8, 31, 34, 40, 49.5, 54, 58, 62.6, 66, 71, 73.8, 76.4, 78.3, 83.2, 91, 98, 109, 117, 122, 126.5,
    133, 137.5, 142.5, 146, 153, 158.8, 165, 169, 173, 178, 183, 188, 194, 200, 201.8]) {
    const f = await page.evaluate(t => { window.setT(t); return window.frameInfo; }, t);
    assert.equal(f.time, t); assert.ok(f.drawCalls > 0 && f.triangles > 0 && f.triangles < 1.2e6, `budget at ${t}: ${f.triangles}`);
    if (f.settled) assert.ok(f.focusInFront && Math.abs(f.focusNdc[0]) < .9, `focus framed at ${t}`);
    samples.push(f);
  }
  // The world: four elevators, the cast, the gag props.
  const names = await page.evaluate(() => { const s = window.__dbg.scene; return ['elevator-A', 'elevator-B', 'elevator-C', 'elevator-D', 'lobby', 'person:hero', 'person:guard', 'person:shopper', 'person:ghost'].map(n => !!s.getObjectByName(n)); });
  assert.deepEqual(names, names.map(() => true));
  // Beams break on the body: A's beams hit the hero in the doorway; B detects the twelve bags.
  const hits = await page.evaluate(() => { const r = []; for (const t of [50, 83.1]) { window.setT(t); r.push(window.__dbg.world.ui && t, ...['A', 'B'].map(id => window.__dbg.world.elevators[id].beams.filter(b => b.hit.visible).length)); } return r; });
  assert.ok(hits[1] >= 3, `A beams broken by the body: ${hits}`); assert.ok(hits[5] >= 8, `B curtain catches the bags: ${hits}`);
  // Speech bubbles for the gags.
  const bubbles = await page.evaluate(() => [16.5, 53.5, 137].map(t => { window.setT(t); return window.__dbg.world.ui.bubbles.map(b => b.text).join('|'); }));
  assert.match(bubbles[0], /EXCUSE ME/); assert.match(bubbles[1], /WAIT/); assert.match(bubbles[2], /NOT TODAY, HUMAN!/);
  // The channel logo is the real uploaded image (fully loaded), shown only for the sign-off.
  const logo = await page.evaluate(() => [150, 200].map(t => { window.setT(t); const m = window.__dbg.scene.getObjectByName('elevator-A').children.find(o => o.material?.map?.image?.naturalWidth); return m ? [m.visible, m.material.map.image.naturalWidth] : null; }));
  assert.deepEqual(logo, [[false, 1024], [true, 1024]]);
  await page.selectOption('#shot', {index: 24});
  assert.equal(await page.evaluate(() => window.frameInfo.shot), 'keys');
  await page.evaluate(() => window.setCaptions(false)); await page.evaluate(() => window.setCaptions(true));
  const stats = await page.evaluate(() => window.worldStats);
  assert.equal(stats.continuousWorld, true); assert.equal(stats.elevators, 4); assert.equal(stats.bags, 12); assert.ok(stats.people >= 12 && stats.beams >= 50);
  assert.deepEqual(errors, [], 'no WebGL shader or JavaScript errors');
  // Render gate: a full export must refuse while render-policy.json is preview-only.
  const gate = await promisify(execFile)('node', ['projects/elevator-doors/tools/render.mjs', '--width', '360'], {cwd: ROOT}).then(() => 'ran', e => e.stderr);
  assert.match(gate, /Render blocked/);
  const out = path.join(ROOT, 'output/elevator-doors/browser-test.json'); await mkdir(path.dirname(out), {recursive: true});
  await writeFile(out, JSON.stringify({audit: {...audit, framing: audit.framing.length}, stats, samples, hits, errors}, null, 2));
  console.log(`PASS: ${samples.length} browser poses, ${audit.frames} camera poses, render gate closed, zero shader/runtime errors`);
} finally { await browser?.close(); await web.close(); }
