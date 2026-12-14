/** Capture delivery frames for PIL analysis. */
import {chromium} from 'playwright';
import {serve} from '../../../tools/server.mjs';
import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../output/scan');
fs.rmSync(outDir, {recursive: true, force: true});
fs.mkdirSync(outDir, {recursive: true});

const {server, close} = await serve({port: 0});
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader'],
});
const page = await browser.newPage({viewport: {width: 760, height: 1360}, deviceScaleFactor: 1});
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));

await page.goto(`${base}/projects/war-bonds/index.html`, {waitUntil: 'load'});
await page.waitForFunction('window.__filmReady === true', null, {timeout: 20000});
const DUR = (await page.evaluate(() => window.filmDuration())).duration;
const frame = page.locator('#frame');

const N = 58;
const times = [];
const timesList = Array.from({length: N}, (_, i) => +(0.4 + i * (DUR - 1.0) / (N - 1)).toFixed(2));
let n = 0;
for (const t of timesList) {
  await page.evaluate(tt => window.setT(tt), t);
  await frame.screenshot({path: path.join(outDir, `f${String(n).padStart(3, '0')}_${t.toFixed(2)}.png`)});
  n++;
}
console.log(JSON.stringify({frames: n, duration: DUR, errors}));
await browser.close();
await close();
