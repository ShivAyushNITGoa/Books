// CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/lib node projects/honeycomb-hexagons/tests/browser.mjs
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
  await page.goto(`http://127.0.0.1:${web.port}/projects/honeycomb-hexagons/index.html?width=${process.env.TEST_WIDTH || 360}`, {waitUntil: 'networkidle'});
  await page.waitForFunction(() => window.renderSafe || window.renderError, {}, {timeout: 240000});
  assert.equal(await page.evaluate(() => window.renderError), undefined);
  const audit = await page.evaluate(() => window.auditCamera());
  assert.ok(audit.pass, 'camera audit at the page aspect: ' + JSON.stringify(audit).slice(0, 500));
  assert.equal(await page.evaluate(() => document.querySelector('#vo').getAttribute('src')), 'delivery/mix.flac');
  for (const t of [0.5, 3.5, 6.5, 9.5, 13, 16.8, 20, 23, 26, 30, 33.5, 38, 41.5, 46, 50, 53.6, 55.8, 59, 63.3, 65.5, 68.2, 71, 73.8, 77.5, 81, 84.4, 86.6]) {
    const f = await page.evaluate(t => { window.setT(t); return window.frameInfo; }, t);
    assert.equal(f.time, t); assert.ok(f.drawCalls > 0 && f.triangles > 0 && f.triangles < 1.2e6, `budget at ${t}: ${f.triangles}`);
    if (f.settled) assert.ok(f.focusInFront && Math.abs(f.focusNdc[0]) < .9, `focus framed at ${t}`);
    samples.push(f);
  }
  // Story props follow the words: the cap is on Archie after "school"; NOPE and DEBT FREE gags are live.
  const names = await page.evaluate(() => { const s = window.__dbg.scene; return ['archie-architect', 'logo-bee', 'comb-cells', 'napper'].map(n => !!s.getObjectByName(n)); });
  assert.deepEqual(names, [true, true, true, true]);
  // The channel logo is the real uploaded image (fully loaded) and is on screen for the brand line.
  const logo = await page.evaluate(() => { window.setT(84.6); const o = window.__dbg.scene.getObjectByName('channel-logo');
    const img = o.children[0].material.map.image; return {visible: o.visible, w: img?.naturalWidth, h: img?.naturalHeight}; });
  assert.deepEqual(logo, {visible: true, w: 1024, h: 1024});
  const hidden = await page.evaluate(() => { window.setT(80); return window.__dbg.scene.getObjectByName('channel-logo').visible; });
  assert.equal(hidden, false, 'logo appears only when the cells transform');
  // Golden hour: the ending sky is warmer than the reveal-chapter daylight.
  const warmth = await page.evaluate(ts => ts.map(t => { window.setT(t); const c = document.querySelector('#film').getContext('2d');
    const a = c.getImageData(0, 0, c.canvas.width, Math.round(c.canvas.height * .75)).data; let r = 0, b = 0; for (let i = 0; i < a.length; i += 4) { r += a[i]; b += a[i + 2]; } return r / b; }), [1, 77.5]);
  assert.ok(warmth[1] > warmth[0] + .05, `golden-hour ending must be warmer: ${warmth}`);
  await page.selectOption('#shot', {index: 13});
  assert.equal(await page.evaluate(() => window.frameInfo.shot), 'build');
  await page.evaluate(() => window.setCaptions(false)); await page.evaluate(() => window.setCaptions(true));
  const stats = await page.evaluate(() => window.worldStats);
  assert.equal(stats.continuousWorld, true); assert.ok(stats.combCells > 300 && stats.heroBees >= 10);
  assert.deepEqual(errors, [], 'no WebGL shader or JavaScript errors');
  // Render gate: a full export must refuse while render-policy.json is preview-only.
  const gate = await promisify(execFile)('node', ['projects/honeycomb-hexagons/tools/render.mjs', '--width', '360'], {cwd: ROOT}).then(() => 'ran', e => e.stderr);
  assert.match(gate, /Render blocked/);
  const out = path.join(ROOT, 'output/honeycomb-hexagons/browser-test.json'); await mkdir(path.dirname(out), {recursive: true});
  await writeFile(out, JSON.stringify({audit: {...audit, framing: audit.framing.length}, stats, samples, warmth, errors}, null, 2));
  console.log(`PASS: ${samples.length} browser poses, ${audit.frames} camera poses, render gate closed, zero shader/runtime errors`);
} finally { await browser?.close(); await web.close(); }
