// 2K Vertical (1440x2560, 24fps) Offline Renderer for Honeycomb Hexagons v2
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const OUT_DIR = path.resolve('out');
fs.mkdirSync(OUT_DIR, { recursive: true });
const OUT_MP4 = path.join(OUT_DIR, 'honeycomb-hexagons-2k.mp4');
const AUDIO = path.resolve('audio/full-vo.mp3');

const W = 1440, H = 2560, FPS = 24, DURATION = 82.155;
const TOTAL = Math.ceil(DURATION * FPS); // 1972 frames

console.log(`Starting 2K (${W}x${H} @ ${FPS}fps, ${TOTAL} frames) render -> ${OUT_MP4}`);

const ff = spawn('ffmpeg', [
  '-y',
  '-f', 'image2pipe', '-vcodec', 'png', '-r', String(FPS), '-i', 'pipe:0',
  '-i', AUDIO,
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '192k', '-shortest',
  '-movflags', '+faststart',
  OUT_MP4,
], { stdio: ['pipe', 'inherit', 'inherit'] });

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
await page.goto(`http://127.0.0.1:8087/?render=1&w=${W}&h=${H}`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.renderSafe === true && typeof window.setT === 'function', { timeout: 30000 });

const t0 = Date.now();
for (let f = 0; f < TOTAL; f++) {
  const t = Math.min(DURATION, f / FPS);
  const dataUrl = await page.evaluate(time => {
    window.setT(time);
    return document.getElementById('film').toDataURL('image/png');
  }, t);
  const buf = Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (f % 100 === 0 || f === TOTAL - 1) {
    const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
    console.log(`Frame ${f + 1}/${TOTAL} (${((f + 1) / TOTAL * 100).toFixed(1)}%) — ${elapsed}s elapsed`);
  }
}

ff.stdin.end();
await new Promise((res, rej) => ff.on('close', code => code === 0 ? res() : rej(new Error(`ffmpeg exited ${code}`))));
await browser.close();
console.log(`DONE! Rendered 2K video: ${OUT_MP4} (${(fs.statSync(OUT_MP4).size / 1048576).toFixed(2)} MB)`);
