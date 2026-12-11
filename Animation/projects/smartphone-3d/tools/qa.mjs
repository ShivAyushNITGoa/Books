#!/usr/bin/env node
// Contact-sheet QA harness for the documentary.
//
// Usage:
//   npm run qa                     # capture frames across the whole film
//   npm run qa -- --times 12,64,128 # capture specific timestamps (seconds)
//   npm run qa -- --url http://127.0.0.1:5173/   # target a dev server
//
// Frames are written to output/qa/ with a JSON report of console errors,
// failed network requests and frame timings. A browser is required:
//   npx playwright install chromium   (or install puppeteer + Chrome)
// The script exits with a clear message instead of silently passing when no
// browser is available — a smoke test is not the same as a rendered QA sweep.
import {existsSync, mkdirSync, writeFileSync, readFileSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'output/qa');

function parseArgs(argv) {
  const opts = {times: null, url: 'file://' + resolve(ROOT, 'dist/index.html'), step: 15};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--times') opts.times = argv[++i].split(',').map(Number);
    else if (a === '--url') opts.url = argv[++i];
    else if (a === '--step') opts.step = Number(argv[++i]);
    else if (a === '--help') opts.help = true;
  }
  return opts;
}

const opts = parseArgs(process.argv.slice(2));
if (opts.help) {
  console.log('Usage: npm run qa [-- --times 12,64,128] [--url <file|http>] [--step 15]');
  process.exit(0);
}

async function loadBrowser() {
  for (const name of ['playwright', 'playwright-core', 'puppeteer', 'puppeteer-core']) {
    try {
      const mod = await import(name);
      const chromium = mod.chromium ?? mod.default?.chromium;
      if (chromium) return chromium;
    } catch {}
  }
  return null;
}

const chromium = await loadBrowser();
if (!chromium) {
  console.error('QA blocked: no browser automation package found.');
  console.error('Install one with `npx playwright install chromium` (or `npm i -D puppeteer`),');
  console.error('then re-run `npm run qa`. No frames were captured, so this is not a pass.');
  process.exit(2);
}

const times = opts.times ?? (() => {
  const step = Math.max(1, opts.step);
  const out = [];
  for (let t = 0; t <= 1079; t += step) out.push(t);
  return out;
})();

mkdirSync(OUT, {recursive: true});
const browser = await chromium.launch({args: ['--force-color-profile=srgb', '--disable-lcd-text']});
const page = await browser.newPage({viewport: {width: 1280, height: 720}, deviceScaleFactor: 1});
const errors = [];
const failed = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('requestfailed', r => failed.push(`${r.method()} ${r.url()} :: ${r.failure()?.errorText}`));

await page.goto(opts.url, {waitUntil: 'load', timeout: 60000});
await page.waitForFunction(() => {
  const el = document.querySelector('audio');
  return el && Number.isFinite(el.duration) && el.duration > 0;
}, {timeout: 30000}).catch(() => {});
await page.waitForTimeout(2500); // let the WebGL composer settle

const report = {url: opts.url, startedAt: new Date().toISOString(), frames: [], consoleErrors: [], failedRequests: []};
const reportPath = resolve(OUT, 'report.json');
for (const t of times) {
  const meta = await page.evaluate(async (time) => {
    const el = document.querySelector('audio');
    if (el) {
      el.pause();
      el.currentTime = time;
      await new Promise(r => setTimeout(r, 120));
    }
    return {t: el ? el.currentTime : null, playing: el ? !el.paused : null};
  }, t);
  const file = resolve(OUT, `frame-${String(t).padStart(6, '0')}s.png`);
  await page.screenshot({path: file, type: 'png'});
  report.frames.push({time: t, file: file.replace(ROOT + '/', ''), seekedTo: meta.t});
  console.log(`frame ${t}s -> ${file.replace(ROOT + '/', '')} (audio at ${meta.t})`);
}

report.consoleErrors = [...new Set(errors)];
report.failedRequests = [...new Set(failed)];
writeFileSync(reportPath, JSON.stringify(report, null, 2));
await browser.close();

const errors2 = report.consoleErrors;
console.log(`\nQA sweep complete: ${report.frames.length} frames, ${errors2.length} console errors, ${report.failedRequests.length} failed requests.`);
if (errors2.length) {
  console.log('Console errors:');
  for (const e of errors2.slice(0, 12)) console.log('  - ' + e);
}
if (report.failedRequests.length) {
  console.log('Failed requests:');
  for (const f of report.failedRequests.slice(0, 12)) console.log('  - ' + f);
}
console.log(`Report: ${reportPath.replace(ROOT + '/', '')}`);
process.exit(errors2.length || report.failedRequests.length ? 1 : 0);
