// CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/lib node projects/sewing-machine/tests/browser.mjs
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
  await page.goto(`http://127.0.0.1:${web.port}/projects/sewing-machine/index.html?width=${process.env.TEST_WIDTH || 360}`, {waitUntil: 'networkidle'});
  await page.waitForFunction(() => window.renderSafe || window.renderError, {}, {timeout: 240000});
  assert.equal(await page.evaluate(() => window.renderError), undefined);
  const audit = await page.evaluate(() => window.auditCamera());
  assert.ok(audit.pass, 'camera audit at the page aspect: ' + JSON.stringify(audit).slice(0, 500));
  assert.equal(await page.evaluate(() => document.querySelector('#vo').getAttribute('src')), 'delivery/mix.flac');
  for (const t of [0.5, 2, 4, 6, 8, 10, 12, 14.5, 16.5, 18.5, 21, 23, 25, 26.5, 28, 29.5, 31, 33, 35, 36.8, 38, 39.5, 41.5, 44, 46.5, 48.5, 50.5, 52, 53.2, 54.5,
    56, 57.2, 59, 61, 63.5, 65.5, 68, 70.5, 72, 74, 76, 78.5, 81, 83, 85, 87, 89, 91, 93, 95, 97, 99, 100.5, 102.5, 104.55]) {
    const f = await page.evaluate(t => { window.setT(t); return window.frameInfo; }, t);
    assert.equal(f.time, t); assert.ok(f.drawCalls > 0 && f.triangles > 0 && f.triangles < 1.2e6, `budget at ${t}: ${f.triangles}`);
    if (f.settled) assert.ok(f.focusInFront && Math.abs(f.focusNdc[0]) < .9, `focus framed at ${t}`);
    samples.push(f);
  }
  // The world: craft room, the machine and its systems, the fabric.
  const names = await page.evaluate(() => { const s = window.__dbg.scene; return ['room', 'machine', 'upper', 'lower', 'drive', 'fabric', 'pedal'].map(n => !!s.getObjectByName(n)); });
  assert.deepEqual(names, names.map(() => true));
  // Gags on their words: the threads introduce themselves, GOTCHA!, the feed dogs walk.
  const bubbles = await page.evaluate(() => [22.5, 53.5, 72.5, 37.5].map(t => { window.setT(t); return window.__dbg.ui.bubbles.map(b => b.text).join('|'); }));
  assert.match(bubbles[0], /RED/); assert.match(bubbles[1], /GOTCHA/); assert.match(bubbles[2], /WOOF/); assert.match(bubbles[3], /A-ONE/);
  // The channel logo is the real AnimationJsx badge (fully loaded) on the sign-off.
  const logo = await page.evaluate(() => { window.setT(102); let w = 0; window.__dbg.scene.traverse(o => { const im = o.material?.map?.image; if (im?.naturalWidth && /animationjsx/.test(im.src || '')) w = im.naturalWidth; }); return w; });
  assert.equal(logo, 1024);
  await page.selectOption('#shot', {index: 18});
  assert.equal(await page.evaluate(() => window.frameInfo.shot), 'catch');
  await page.evaluate(() => window.setCaptions(false)); await page.evaluate(() => window.setCaptions(true));
  const stats = await page.evaluate(() => window.worldStats);
  assert.ok(stats.hero === 89 && typeof stats.S === 'number', JSON.stringify(stats));
  assert.deepEqual(errors, [], 'no WebGL shader or JavaScript errors');
  // Render gate: a full export must refuse while render-policy.json is preview-only.
  const gate = await promisify(execFile)('node', ['projects/sewing-machine/tools/render.mjs', '--width', '360'], {cwd: ROOT}).then(() => 'ran', e => e.stderr);
  assert.match(gate, /Render blocked/);
  const out = path.join(ROOT, 'output/sewing-machine/browser-test.json'); await mkdir(path.dirname(out), {recursive: true});
  await writeFile(out, JSON.stringify({audit: {...audit, framing: audit.framing.length}, stats, samples, errors}, null, 2));
  console.log(`PASS: ${samples.length} browser poses, ${audit.frames} camera poses, render gate closed, zero shader/runtime errors`);
} finally { await browser?.close(); await web.close(); }
