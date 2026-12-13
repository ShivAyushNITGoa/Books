#!/usr/bin/env node
/** Renders the deliverable — but ONLY when render-policy.json says so.
 *  `--still T` and `--review` are QA tools and stay available in preview-only mode. */
import {spawn} from 'node:child_process';
import {mkdirSync, readFileSync, writeFileSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {serve} from '../../../tools/server.mjs';

const project = fileURLToPath(new URL('..', import.meta.url));
const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = argv.indexOf(name);
  return i === -1 ? fallback : argv[i + 1];
};
const has = name => argv.includes(name);
const policy = JSON.parse(readFileSync(new URL('../render-policy.json', import.meta.url), 'utf8'));
const mode = policy.mode || 'preview-only';
const still = has('--still') ? Number(flag('--still', 0)) : null;
const review = has('--review');
if (mode !== 'authorized-full-2k' && !has('--still') && !review) {
  console.error(`render: locked (render-policy.json mode="${mode}").`);
  console.error('Switch the policy to "authorized-full-2k" only when the user explicitly asks for the render.');
  process.exit(1);
}

// serve from the repository root so the film's ../../engine imports resolve
const {server, close} = await serve({port: 0});
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/tmp/chromium',
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  env: {...process.env,
    LD_LIBRARY_PATH: '/tmp/al2023/lib' + (process.env.LD_LIBRARY_PATH ? ':' + process.env.LD_LIBRARY_PATH : '')},
});
const fps = Number(flag('--fps', 30));
const width = Number(flag('--width', 1080));
const page = await browser.newPage({viewport: {width: 520, height: 940}});
await page.goto(`${base}/projects/petrol-nozzle/index.html?width=${width}`, {waitUntil: 'load'});
await page.waitForFunction(() => window.renderSafe || window.renderError, null, {timeout: 90000});
const audit = await page.evaluate(() => window.auditCamera());
const duration = await page.evaluate(() => window.filmDuration);
const blocking = (audit.issues?.length || 0) > 0 || (audit.settledBounds?.length || 0) > 0 || audit.repeatedOrbits;
if (blocking) {
  console.error('render: auditCamera blocked the render:');
  console.error(JSON.stringify({issues: audit.issues.slice(0, 10),
    settledBounds: audit.settledBounds.slice(0, 6), repeatedOrbits: audit.repeatedOrbits}, null, 1));
  await browser.close(); close();
  process.exit(1);
}
console.log(`audit OK: ${audit.frames} frames, maxStep ${audit.maximumPositionStep.toFixed(2)} m/frame, min clearance ${audit.minimumTerrainClearance.toFixed(2)} m`);

const outDir = new URL('../output/', import.meta.url).pathname;
mkdirSync(outDir, {recursive: true});

async function grab(t) {
  // toDataURL returns the canvas at native render size regardless of CSS scaling
  const dataUrl = await page.evaluate(t => {
    window.setT(t);
    return document.querySelector('#film').toDataURL('image/png');
  }, t);
  return Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
}
// QA sheet: settles AND lens-led transfer midpoints (guide: review transitions)
const reviewTimes = [0.5, 7.8, 11, 18, 24.5, 31.5, 37, 44.9, 48.5, 54.9, 57, 62.8,
  64.4, 66, 68.5, 72.5, 76.6, 79.5, 84.5];

if (still !== null) {
  const png = await grab(still);
  const out = flag('--out', `${outDir}still-${still}.png`);
  writeFileSync(out, png);
  console.log(`wrote ${out}`);
} else if (review) {
  for (const t of reviewTimes) {
    const out = `${outDir}qa-${String(t).replace('.', '_')}.png`;
    writeFileSync(out, await grab(t));
    console.log(`wrote ${out}`);
  }
} else {
  const ffmpeg = process.env.FFMPEG_PATH;
  if (!ffmpeg || !existsSync(ffmpeg)) {
    console.error('render: FFMPEG_PATH does not point at an ffmpeg binary');
    await browser.close(); close();
    process.exit(1);
  }
  const frames = Math.round(duration * fps);
  const out = flag('--out', `${outDir}petrol-nozzle-clean-1080p.mp4`);
  await page.evaluate(() => window.setCaptions(false));
  // size check: deliver at the requested width (default 1080×1920)
  const child = spawn(ffmpeg, [
    '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-i', new URL('../delivery/voiceover.wav', import.meta.url).pathname,
    '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '160k', '-ar', '48000',
    '-shortest', '-movflags', '+faststart', out,
  ], {stdio: ['pipe', 'inherit', 'inherit']});
  for (let f = 0; f < frames; f++) {
    const png = await grab(f / fps);
    if (!child.stdin.write(png)) await new Promise(r => child.stdin.once('drain', r));
    if (f % 300 === 0) console.log(`frame ${f}/${frames}`);
  }
  child.stdin.end();
  await new Promise(res => child.on('exit', res));
  writeFileSync(`${outDir}audit.json`, JSON.stringify(audit, null, 1));
  console.log(`wrote ${out} + audit.json`);
}
await browser.close();
close();
