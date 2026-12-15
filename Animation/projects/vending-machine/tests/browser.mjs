// CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/lib node projects/vending-machine/tests/browser.mjs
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
  await page.goto(`http://127.0.0.1:${web.port}/projects/vending-machine/index.html?width=${process.env.TEST_WIDTH || 360}`, {waitUntil: 'networkidle'});
  await page.waitForFunction(() => window.renderSafe || window.renderError, {}, {timeout: 240000});
  assert.equal(await page.evaluate(() => window.renderError), undefined);
  const audit = await page.evaluate(() => window.auditCamera());
  assert.ok(audit.pass, 'camera audit at the page aspect: ' + JSON.stringify(audit).slice(0, 500));
  assert.equal(await page.evaluate(() => document.querySelector('#vo').getAttribute('src')), 'delivery/mix.flac');
  for (const t of [0.5, 1.8, 3, 4.2, 5.3, 7, 10, 14, 15, 18, 21.5, 22.4, 24, 26.5, 30, 34, 37, 40, 41.5, 43.7, 46, 48, 49.5, 52, 54.6, 56.9, 58.5,
    60.5, 64, 67.5, 69, 71.4, 74.9, 77, 79.5, 81, 84.5, 87.5, 91, 94.8, 98, 101, 103.6, 106.5, 109.4]) {
    const f = await page.evaluate(t => { window.setT(t); return window.frameInfo; }, t);
    assert.equal(f.time, t); assert.ok(f.drawCalls > 0 && f.triangles > 0 && f.triangles < 1.2e6, `budget at ${t}: ${f.triangles}`);
    if (f.settled) assert.ok(f.focusInFront && Math.abs(f.focusNdc[0]) < .9, `focus framed at ${t}`);
    samples.push(f);
  }
  // The world: break room, the machine, the cast.
  const names = await page.evaluate(() => { const s = window.__dbg.scene; return ['room', 'machine', 'person:customer', 'person:coworker'].map(n => !!s.getObjectByName(n)); });
  assert.deepEqual(names, names.map(() => true));
  // Gags on their words: rejected coin, the manager's order, the stuck snack, the parachute.
  const bubbles = await page.evaluate(() => [22.4, 39.8, 77.5, 56.8].map(t => { window.setT(t); return window.__dbg.ui.bubbles.map(b => b.text).join('|'); }));
  assert.match(bubbles[0], /I'M LEGIT/); assert.match(bubbles[1], /SPIN/); assert.match(bubbles[2], /HOLD ON/); assert.match(bubbles[3], /WHEEEE/);
  // The channel logo is the real AnimationJsx badge (fully loaded) on the sign-off.
  const logo = await page.evaluate(() => { window.setT(107); let w = 0; window.__dbg.scene.traverse(o => { const im = o.material?.map?.image; if (im?.naturalWidth && /animationjsx/.test(im.src || '')) w = im.naturalWidth; }); return w; });
  assert.equal(logo, 1024);
  await page.selectOption('#shot', {index: 20});
  assert.equal(await page.evaluate(() => window.frameInfo.shot), 'fall');
  await page.evaluate(() => window.setCaptions(false)); await page.evaluate(() => window.setCaptions(true));
  const stats = await page.evaluate(() => window.worldStats);
  assert.ok(stats.heroEvents && stats.heroEvents.beam > 56 && stats.heroEvents.beam < 58, JSON.stringify(stats));
  assert.deepEqual(errors, [], 'no WebGL shader or JavaScript errors');
  // Render gate: a full export must refuse while render-policy.json is preview-only.
  const gate = await promisify(execFile)('node', ['projects/vending-machine/tools/render.mjs', '--width', '360'], {cwd: ROOT}).then(() => 'ran', e => e.stderr);
  assert.match(gate, /Render blocked/);
  const out = path.join(ROOT, 'output/vending-machine/browser-test.json'); await mkdir(path.dirname(out), {recursive: true});
  await writeFile(out, JSON.stringify({audit: {...audit, framing: audit.framing.length}, stats, samples, errors}, null, 2));
  console.log(`PASS: ${samples.length} browser poses, ${audit.frames} camera poses, render gate closed, zero shader/runtime errors`);
} finally { await browser?.close(); await web.close(); }
