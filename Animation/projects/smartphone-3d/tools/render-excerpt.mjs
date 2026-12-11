#!/usr/bin/env node
// Frame-exact excerpt renderer.
//
// Captures the first N seconds of the documentary from the running app (or from
// dist/index.html) at 30 fps and encodes them with ffmpeg. Seeking the audio
// element and waiting one composited frame per step keeps picture and voice
// locked, which is what the master prompt requires (no playback-rate tricks).
//
// Usage:
//   npm run render:excerpt -- --seconds 30 --out output/excerpt-30s.mp4
//   node tools/render-excerpt.mjs --dry-run
//
// Requires a browser with WebGL: `npx playwright install chromium` (or install
// puppeteer + Chrome). The script exits non-zero with a clear message otherwise —
// a black page is not a render.
import {existsSync, mkdirSync, rmSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FRAMES = resolve(ROOT, 'output/frames');

function parseArgs(argv) {
  const opts = {seconds: 30, fps: 30, width: 2560, height: 1440, url: null, out: resolve(ROOT, 'output/excerpt-30s.mp4'), start: 0, dryRun: false};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--seconds') opts.seconds = Number(argv[++i]);
    else if (a === '--fps') opts.fps = Number(argv[++i]);
    else if (a === '--width') opts.width = Number(argv[++i]);
    else if (a === '--height') opts.height = Number(argv[++i]);
    else if (a === '--out') opts.out = resolve(ROOT, argv[++i]);
    else if (a === '--url') opts.url = argv[++i];
    else if (a === '--start') opts.start = Number(argv[++i]);
    else if (a === '--dry-run') opts.dryRun = true;
  }
  return opts;
}

// Returns {launch, executablePath, label}. A bundled Chromium build (used when
// the Playwright CDN is unreachable) is preferred when it exists; otherwise a
// system/browser automation package is used and the user's own Chromium.
async function loadBrowser() {
  try {
    const mod = await import('@sparticuz/chromium');
    const Chromium = mod.Chromium ?? mod.default;
    const executablePath = await Chromium?.executablePath?.();
    if (existsSync(executablePath)) {
      const {chromium} = await import('playwright-core');
      return {launch: o => chromium.launch({...o, executablePath}), executablePath, label: '@sparticuz/chromium'};
    }
  } catch {}
  for (const name of ['playwright', 'playwright-core', 'puppeteer', 'puppeteer-core']) {
    try {
      const mod = await import(name);
      const chromium = mod.chromium ?? mod.default?.chromium;
      if (chromium) return {launch: o => chromium.launch(o), executablePath: null, label: name};
    } catch {}
  }
  return null;
}

function findFfmpeg() {
  const candidates = ['/usr/local/lib/python3.11/dist-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2', 'ffmpeg'];
  for (const c of candidates) if (!c.includes('/') || existsSync(c)) return c;
  return null;
}

const DEFAULT_URL = 'http://127.0.0.1:5175/';
const opts = parseArgs(process.argv.slice(2));
const frames = Math.round(opts.seconds * opts.fps);
const chromium = await loadBrowser();

if (opts.dryRun) {
  console.log(`dry run: ${opts.width}x${opts.height}, ${opts.fps} fps, ${opts.seconds}s from ${opts.start}s -> ${frames} frames`);
  console.log(`browser: ${chromium ? chromium.label : 'not installed (install playwright chromium)'}`);
  console.log(`ffmpeg: ${findFfmpeg() || 'not found'}`);
  console.log(`output: ${opts.out}`);
  process.exit(0);
}

if (!chromium) {
  console.error('Render blocked: no browser automation package found.');
  console.error('Install one with `npx playwright install chromium` (or `npm i -D puppeteer`), then re-run.');
  console.error('No frames were captured, so this is not a render.');
  process.exit(2);
}
const ffmpeg = findFfmpeg();
if (!ffmpeg) {
  console.error('Render blocked: no ffmpeg binary found.');
  process.exit(2);
}

const fileUrl = 'file://' + resolve(ROOT, 'dist/index.html');
const url = opts.url || DEFAULT_URL;
console.log(`render: ${url} -> ${opts.out} (${frames} frames)`);
mkdirSync(FRAMES, {recursive: true});
rmSync(FRAMES, {recursive: true, force: true});
mkdirSync(FRAMES, {recursive: true});
mkdirSync(dirname(opts.out), {recursive: true});

const env = {...process.env};
const libs = process.env.CHROMIUM_LIBS || '/tmp/al2023/lib';
if (existsSync(libs)) env.LD_LIBRARY_PATH = [env.LD_LIBRARY_PATH, libs].filter(Boolean).join(':');
const browser = await chromium.launch({
  executablePath: chromium.executablePath || undefined,
  env,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({viewport: {width: opts.width, height: opts.height}, deviceScaleFactor: 1});
const pageErrors = [];
page.on('pageerror', e => pageErrors.push(e.message));
let loaded = true;
try {
  await page.goto(url, {waitUntil: 'load', timeout: 30000});
} catch {
  loaded = false;
  await page.goto(fileUrl, {waitUntil: 'load', timeout: 30000});
  console.log('dev server unreachable; falling back to dist/index.html (audio may be blocked under file://)');
}
await page.waitForFunction(() => {
  const el = document.querySelector('audio');
  return el && Number.isFinite(el.duration) && el.duration > 0;
}, {timeout: 10000}).catch(() => {});
await page.waitForTimeout(1500);
// Capture the canvas element itself: full-viewport screenshots composite the
// page background around a letterboxed canvas at large viewports, which reads
// as a black frame even when the render is correct.
const canvas = await page.$('canvas');
if (!canvas) {
  console.error('Render blocked: the page exposed no canvas element.');
  await browser.close();
  process.exit(2);
}

for (let i = 0; i < frames; i++) {
  const t = opts.start + i / opts.fps;
  await page.evaluate((time) => {
    const el = document.querySelector('audio');
    if (!el) return;
    el.pause();
    el.currentTime = Math.min(time, Math.max(0, el.duration - 0.05));
    return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  }, t);
  await canvas.screenshot({path: resolve(FRAMES, `frame-${String(i).padStart(5, '0')}.png`)});
  if (i % 60 === 0) console.log(`  frame ${i}/${frames} @ ${t.toFixed(2)}s`);
}
await browser.close();
if (pageErrors.length) console.log(`page errors during capture: ${[...new Set(pageErrors)].slice(0, 5).join(' | ')}`);

const audio = resolve(ROOT, 'audio/vo-full.mp3');
const args = ['-y', '-framerate', String(opts.fps), '-i', resolve(FRAMES, 'frame-%05d.png')];
if (existsSync(audio)) args.push('-i', audio);
args.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart');
if (existsSync(audio)) args.push('-c:a', 'aac', '-b:a', '192k', '-shortest');
args.push(opts.out);
await new Promise((resolvePromise, reject) => {
  const child = spawn(ffmpeg, args, {stdio: ['ignore', 'ignore', 'inherit']});
  child.on('exit', code => (code === 0 ? resolvePromise() : reject(new Error(`ffmpeg exited ${code}`))));
});
console.log(`wrote ${opts.out}`);
console.log(`note: audio tracks from ${existsSync(audio) ? 'audio/vo-full.mp3' : 'none'} are muxed; verify sync before publishing.`);
