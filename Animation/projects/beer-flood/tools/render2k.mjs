// Offline 2K export of the beer-flood film (render-policy.json mode=approved).
// Recipe inherited from war-bonds/tools/render2k.mjs: serve the page headless, walk
// the timeline with setT(), capture the film + overlay canvases per frame, pipe JPEGs
// into ffmpeg (libx264 crf 17) and mux delivery/mix.m4a under the video track.
// Run:  node projects/beer-flood/tools/render2k.mjs        (full export)
//       LIMIT=30 node projects/beer-flood/tools/render2k.mjs   (smoke: first 30 frames)
//       CRF=15 node projects/beer-flood/tools/render2k.mjs     (quality override)
// Output: Animation/output/beer-flood-2k.mp4 (or beer-flood-2k-smoke.mp4).
// Sharding: START=<frame> END=<exclusive-frame> SHARD=<name> for parallel parts.
import {once} from 'node:events';
import {spawn} from 'node:child_process';
import {mkdir, readFile, rename, rm, stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import {serve, ROOT} from '../../../tools/server.mjs';

const WIDTH = 1440;
const HEIGHT = 2560; // the page's film canvas is hard-sized to this portrait frame
const FPS = 30;
const CRF = Number(process.env.CRF ?? 17);
const LIMIT = Number(process.env.LIMIT ?? 0);

const here = path.dirname(fileURLToPath(import.meta.url));
const policy = JSON.parse(await readFile(path.join(here, '../render-policy.json'), 'utf8'));
if (policy.mode !== 'approved' || policy.render !== 'allowed') {
  throw new Error(`render-policy.json does not allow export (mode=${policy.mode}, render=${policy.render})`);
}
if (policy.fps !== FPS) throw new Error(`policy fps ${policy.fps} != ${FPS}`);

const START = Number(process.env.START ?? 0);
const END = Number(process.env.END ?? 0); // exclusive; 0 = through last frame
const SHARD = process.env.SHARD || '';
const output = path.join(ROOT, 'output', SHARD ? `beer-flood-2k-${SHARD}.mp4`
  : LIMIT ? 'beer-flood-2k-smoke.mp4' : 'beer-flood-2k.mp4');
if (!output.startsWith(path.join(ROOT, 'output') + path.sep)) throw new Error('Output must live in Animation/output');
const audio = path.join(ROOT, 'projects/beer-flood/delivery/mix.m4a');

const web = await serve({port: 0, entry: '/projects/beer-flood/index.html'});
let browser;
let encoder;
let done;
const errors = [];
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({viewport: {width: WIDTH, height: HEIGHT}, deviceScaleFactor: 1});
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`http://127.0.0.1:${web.server.address().port}/projects/beer-flood/index.html`, {waitUntil: 'load', timeout: 30000});
  await page.waitForFunction('window.__filmReady === true', null, {timeout: 30000});
  const dur = await page.evaluate(() => window.filmDuration);
  const totalFrames = Math.ceil(dur * FPS);
  const lastFrame = END ? Math.min(END, totalFrames) : totalFrames;
  const frames = Math.min(LIMIT || Infinity, lastFrame - START);

  await mkdir(path.dirname(output), {recursive: true});
  const temporary = output.replace(/\.mp4$/, '.part.mp4');
  await rm(temporary, {force: true});
  const ffBin = process.env.FFMPEG_PATH || (() => {
    const p = path.join(ROOT, 'node_modules/@ffmpeg-installer/linux-x64/ffmpeg');
    return p;
  })();
  encoder = spawn(ffBin, [
    '-y', '-hide_banner', '-loglevel', 'error', '-nostdin',
    '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', String(FPS), '-i', '-',
    '-i', audio,
    '-map', '0:v:0', '-map', '1:a:0',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', String(CRF), '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '192k',
    '-t', String(frames / FPS), '-movflags', '+faststart',
    temporary,
  ], {stdio: ['pipe', 'ignore', 'pipe']});
  let fferr = '';
  encoder.stderr.on('data', b => { fferr = (fferr + b).slice(-4000); });
  encoder.on('error', e => { fferr = `${fferr}\nspawn error: ${e.message}`; });
  done = once(encoder, 'close');
  encoder.stdin.on('error', () => {});

  const t0 = Date.now();
  for (let frame = 0; frame < frames; frame++) {
    if (errors.length) throw new Error(`page errors: ${errors.join('; ')}`);
    const jpg = await page.evaluate(t => {
      window.setT(t);
      const canvases = [...document.querySelectorAll('#film canvas')];
      const c = document.createElement('canvas');
      c.width = canvases[0].width; c.height = canvases[0].height;
      const x = c.getContext('2d');
      for (const src of canvases) x.drawImage(src, 0, 0);
      return c.toDataURL('image/jpeg', 0.95).split(',')[1];
    }, (START + frame) / FPS);
    if (!encoder.stdin.write(Buffer.from(jpg, 'base64'))) {
      await Promise.race([
        once(encoder.stdin, 'drain'),
        done.then(() => { throw new Error('Encoder exited before all frames'); }),
      ]);
    }
    if (frame % 30 === 0 || frame === frames - 1) {
      const el = (Date.now() - t0) / 1000;
      const eta = Math.round((el / (frame + 1)) * (frames - frame - 1));
      console.log(`frame ${START + frame + 1}/${totalFrames} (${((((START + frame) + 1) / totalFrames) * 100).toFixed(1)}%) elapsed ${Math.round(el)}s eta ${eta}s`);
    }
  }
  encoder.stdin.end();
  const [code] = await done;
  if (code !== 0) throw new Error(`ffmpeg exit ${code}: ${fferr}`);
  if (errors.length) throw new Error(`page errors: ${errors.join('; ')}`);
  await rename(temporary, output);
  const info = await stat(output);
  console.log(JSON.stringify({saved: path.relative(ROOT, output), start: START, frames, duration: dur, width: WIDTH, height: HEIGHT, crf: CRF, bytes: info.size}));
} finally {
  if (encoder && encoder.exitCode === null) encoder.kill();
  await done?.catch(() => {});
  await browser?.close();
  await web.close();
  await rm(output.replace(/\.mp4$/, '.part.mp4'), {force: true});
}
