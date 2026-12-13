#!/usr/bin/env node
/**
 * Frame-accurate uncropped full-map video renderer for World History Atlas.
 * Usage:
 *   node Animation/projects/world-history/render.mjs --duration 12 --fps 24 --width 1920 --height 1080
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../../node_modules/playwright/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const animRoot = path.resolve(__dirname, '../..');
const outDir = path.join(animRoot, 'output');
fs.mkdirSync(outDir, { recursive: true });

const args = process.argv.slice(2);
const getArg = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};

const width = Number(getArg('width', 2560));
const height = Number(getArg('height', 1440));
const fps = Number(getArg('fps', 24));
const duration = Number(getArg('duration', 12));
const isFilm = args.includes('--film');
const defaultUrl = isFilm ? 'http://127.0.0.1:8080/film.html?render=1' : 'http://127.0.0.1:8080/?render=1';
const url = getArg('url', defaultUrl);
const outMp4 = path.join(outDir, getArg('out', isFilm ? 'world-history-documentary.mp4' : 'world-history-full-map-preview.mp4'));
const outStill = path.join(outDir, 'world-history-full-map-check.png');
const withVo = args.includes('--with-vo');
const audioDir = path.join(__dirname, 'audio');
const voListPath = path.join(outDir, 'vo-concat-list.txt');

const totalFrames = Math.max(1, Math.round(duration * fps));
const ffmpegBin = process.env.FFMPEG_PATH || 'ffmpeg';

const launchOpts = { headless: true };
if (process.env.CHROMIUM_PATH) launchOpts.executablePath = process.env.CHROMIUM_PATH;

console.log(`Rendering ${totalFrames} frames (${width}x${height} @ ${fps}fps) -> ${outMp4}`);

const browser = await chromium.launch(launchOpts);
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForFunction(() => typeof window.atlasReady === 'function' && window.atlasReady(), { timeout: 30000 });

// Save verification still at Classical peak (t = 0.46)
await page.evaluate(() => window.setTimeline(0.46, 1.0));
await page.screenshot({ path: outStill });
console.log(`Saved uncropped verification still: ${outStill}`);

const ffArgs = [
  '-y', '-hide_banner', '-loglevel', 'error',
  '-f', 'image2pipe', '-vcodec', 'png', '-r', String(fps), '-i', '-'
];
if (withVo && fs.existsSync(audioDir)) {
  const clips = fs.readdirSync(audioDir).filter(f => /^vo-\d+\.mp3$/.test(f)).sort();
  if (clips.length) {
    fs.writeFileSync(voListPath, clips.map(f => `file '${path.join(audioDir, f)}'`).join('\n') + '\n');
    ffArgs.push('-f', 'concat', '-safe', '0', '-i', voListPath, '-c:a', 'aac', '-b:a', '192k', '-shortest');
    console.log(`Muxing ${clips.length} VO clips into final MP4.`);
  }
}
ffArgs.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outMp4);

const ff = spawn(ffmpegBin, ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });

for (let f = 0; f < totalFrames; f++) {
  const t = totalFrames > 1 ? f / (totalFrames - 1) : 0;
  await page.evaluate(({ t, phase }) => window.setTimeline(t, phase), { t, phase: f / fps });
  const buf = await page.screenshot({ type: 'png' });
  if (!ff.stdin.write(buf)) {
    await new Promise(r => ff.stdin.once('drain', r));
  }
}
ff.stdin.end();
await new Promise((resolve, reject) => {
  ff.on('exit', code => code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)));
});

await browser.close();
const sizeMb = (fs.statSync(outMp4).size / 1e6).toFixed(2);
console.log(`DONE: ${outMp4} (${sizeMb} MB)`);
