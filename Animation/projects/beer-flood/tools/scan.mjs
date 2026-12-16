/** Frame scan for beer-flood: screenshots across the delivery for PIL QA. */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { serve } from '../../../tools/server.mjs';

const OUT = path.resolve('projects/beer-flood/output/scan');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const { server, close } = await serve({ port: 0 });
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 2640 } }); // room for the player bar; film stays 1:1
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));

await page.goto(`${base}/projects/beer-flood/index.html`, { waitUntil: 'load', timeout: 30000 });
await page.waitForFunction('window.__filmReady === true', null, { timeout: 30000 });

// sample: every scene mid-point + wipe/pop/reveal/end-card key moments
const sceneStarts = await page.evaluate(async () => {
  const m = await import('./direction/timing.js');
  return m.SCENE_STARTS;
});
const DUR = await page.evaluate(() => window.filmDuration);
const times = new Set();
for (const s of sceneStarts) {
  const mid = Math.min(DUR - 0.3, s + 1.4);
  times.add(+mid.toFixed(2));
  if (s > 0) times.add(+(s + 0.18).toFixed(2)); // just after boundary (wipe/cut)
}
for (const t of [8.9 + 0.35, 21.9 + 0.35, 28.7 + 0.35, 36.4 + 0.35, 47.6 + 0.35, 56.6 + 0.35, 85.7 + 0.35, 73.6, 88.5]) {
  if (t < DUR) times.add(+t.toFixed(2));
}
const list = [...times].sort((a, b) => a - b);

// pause the render loop: setT renders synchronously, captures stay deterministic
await page.evaluate(() => { window.__pauseLoop = true; });

// hide fixed UI so frames contain only the film
await page.evaluate(() => {
  for (const id of ['player', 'hud']) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  }
  for (const el of document.querySelectorAll('.hint')) el.style.display = 'none';
});
const box = await page.locator('#film').boundingBox();

let i = 0;
for (const t of list) {
  await page.evaluate((tt) => window.setT(tt), t);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const name = `f-${String(i).padStart(2, '0')}-t${t.toFixed(2).replace('.', '_')}.png`;
  await page.screenshot({
    path: path.join(OUT, name),
    clip: { x: box.x, y: box.y, width: box.width, height: box.height },
  });
  i++;
}

await browser.close();
await close();
console.log(JSON.stringify({ frames: i, out: OUT, errors }, null, 1));
