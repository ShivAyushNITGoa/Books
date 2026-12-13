/** Browser gate: loads the real page, runs the per-frame audit, checks pixels. */
import {writeFileSync, mkdirSync} from 'node:fs';
import {chromium} from 'playwright';
import {serve} from '../../../tools/server.mjs';

const times = [1.5, 11, 18, 28, 40, 48, 58, 64.4, 69, 74, 79.5, 85];
const {server, close} = await serve({port: 0});
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/tmp/chromium',
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  env: {...process.env,
    LD_LIBRARY_PATH: '/tmp/al2023/lib' + (process.env.LD_LIBRARY_PATH ? ':' + process.env.LD_LIBRARY_PATH : '')},
});
const page = await browser.newPage({viewport: {width: 520, height: 940}});
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto(`${base}/projects/petrol-nozzle/index.html`, {waitUntil: 'load'});
await page.waitForFunction(() => window.renderSafe || window.renderError, null, {timeout: 90000});
const boot = await page.evaluate(() => ({safe: !!window.renderSafe, error: window.renderError || null}));
if (!boot.safe) {
  console.error('BOOT FAIL', boot.error, errors);
  await browser.close(); close();
  process.exit(1);
}

const audit = await page.evaluate(() => window.auditCamera());
const stats = await page.evaluate(() => window.worldStats);
const duration = await page.evaluate(() => window.filmDuration);

const poses = [];
for (const t of times) {
  await page.evaluate(t => window.setT(t), t);
  poses.push(await page.evaluate(() => {
    const f = window.frameInfo;
    return {t: f.time, drawCalls: f.drawCalls, clearance: f.terrainClearance,
            inside: !!f.insideSolid, settled: f.settled, kind: f.kind};
  }));
}

const pixels = [];
for (const t of [1.5, 11, 18, 28, 40, 48, 58, 64.4, 69, 74, 79.5, 85]) {
  await page.evaluate(t => window.setT(t), t);
  const stat = await page.evaluate(() => {
    const c = document.querySelector('#film');
    const g = c.getContext('2d');
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let bright = 0, blown = 0, total = 0;
    for (let i = 0; i < d.length; i += 16) {
      total++;
      if (d[i] + d[i + 1] + d[i + 2] > 90) bright++;
      // day scene: the failure mode is clipped white, not darkness
      if (d[i] > 240 && d[i + 1] > 240 && d[i + 2] > 240) blown++;
    }
    return {brightFraction: bright / total, blownFraction: blown / total};
  });
  pixels.push({t, ...stat});
}

const result = {
  boot, duration,
  audit: {frames: audit.frames, issues: audit.issues, settledBounds: audit.settledBounds,
          maxAngle: audit.maximumOrientationStep, maxStep: audit.maximumPositionStep,
          minClearance: audit.minimumTerrainClearance, bearingRanges: audit.bearingRanges,
          repeatedOrbits: audit.repeatedOrbits},
  world: stats, poses, pixels, consoleErrors: errors,
  pass: boot.safe
    && audit.issues.length === 0
    && audit.settledBounds.length === 0
    && !audit.repeatedOrbits
    && errors.length === 0
    && poses.every(p => p.drawCalls > 0 && p.clearance > 0.7 && !p.inside)
    && pixels.every(p => p.brightFraction > 0.02 && p.blownFraction < 0.04),
};
mkdirSync('output/petrol-nozzle', {recursive: true});
writeFileSync('output/petrol-nozzle/browser-test.json', JSON.stringify(result, null, 1));
console.log(JSON.stringify({pass: result.pass, issues: audit.issues.length,
  settledBounds: audit.settledBounds.length, maxAngle: +audit.maximumOrientationStep.toFixed(2),
  maxStep: +audit.maximumPositionStep.toFixed(2), repeatedOrbits: audit.repeatedOrbits,
  world: {cutaways: stats.cutaways, mechanismParts: stats.mechanismParts, meshes: stats.meshes},
  bright: pixels.map(p => +p.brightFraction.toFixed(2)),
  blown: pixels.map(p => +p.blownFraction.toFixed(3)), errors: errors.slice(0, 3)}, null, 1));
await browser.close();
close();
process.exit(result.pass ? 0 : 1);
