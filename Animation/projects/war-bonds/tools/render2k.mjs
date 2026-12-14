#!/usr/bin/env node
/**
 * Approved 2K export of the war-bonds film (render-policy.json mode=approved).
 *
 * Loads the custom film page at ?width=1440 (→ 1440×2560), walks every frame
 * with setT(), composites the film + overlay canvases to JPEG, pipes them to
 * ffmpeg (mjpeg → libx264) and muxes delivery/mix.m4a.
 *
 * Usage (from Animation/):
 *   CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/al2023/lib \
 *     node projects/war-bonds/tools/render2k.mjs
 * Env: CRF (default 17), LIMIT (smoke test: first N frames → *-smoke.mp4).
 */
import path from 'node:path';
import {readFile, mkdir, rename, rm, stat} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {serve, ROOT} from '../../../tools/server.mjs';
import {ffmpegPath} from '../../../tools/media.mjs';

const WIDTH = 1440;
const HEIGHT = 2560;
const FPS = 30;
const CRF = Number(process.env.CRF ?? 17);

const here = path.dirname(new URL(import.meta.url).pathname);
const policy = JSON.parse(await readFile(path.join(here, '../render-policy.json'), 'utf8'));
if (policy.mode !== 'approved' || policy.render !== 'allowed') {
  throw new Error(`render-policy.json does not allow export (mode=${policy.mode}, render=${policy.render})`);
}
if (policy.fps !== FPS) throw new Error(`policy fps ${policy.fps} != ${FPS}`);

const limit = process.env.LIMIT ? Number(process.env.LIMIT) : null;
const output = path.join(ROOT, 'output', limit ? 'war-bonds-2k-smoke.mp4' : 'war-bonds-2k.mp4');
if (!output.startsWith(path.join(ROOT, 'output') + path.sep)) throw new Error('Output must live in Animation/output');
const temporary = output + `.${process.pid}.part.mp4`;
const audio = path.join(ROOT, 'projects/war-bonds/delivery/mix.m4a');

const web = await serve({port: 0, entry: '/projects/war-bonds/index.html'});
let browser, encoder, done;
try {
  const {chromium} = await import('playwright');
  const args = ['--no-sandbox', '--enable-unsafe-swiftshader'];
  if (process.env.CHROMIUM_PATH === '/tmp/chromium') {
    args.push('--single-process', '--no-zygote', '--in-process-gpu', '--use-gl=angle', '--use-angle=swiftshader');
  }
  browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined, args});
  const page = await browser.newPage({viewport: {width: WIDTH, height: HEIGHT}, deviceScaleFactor: 1});
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(`http://127.0.0.1:${web.port}/projects/war-bonds/index.html?width=${WIDTH}`, {waitUntil: 'load'});
  await page.waitForFunction(() => window.__filmReady === true, null, {timeout: 60000});
  const dur = (await page.evaluate(() => window.filmDuration())).duration;
  const total = Math.ceil(dur * FPS);
  const frames = limit ? Math.min(limit, total) : total;
  console.log(`render ${WIDTH}x${HEIGHT} @${FPS}fps, ${frames}/${total} frames, crf=${CRF}`);

  const ffargs = [
    '-y', '-hide_banner', '-loglevel', 'warning',
    '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', String(FPS), '-i', 'pipe:0',
    '-i', audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k',
    '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', String(CRF),
    '-t', String(frames / FPS), '-movflags', '+faststart', temporary,
  ];
  encoder = spawn(await ffmpegPath(), ffargs, {stdio: ['pipe', 'ignore', 'pipe']});
  let failure, stderr = '';
  encoder.stderr.on('data', b => { stderr = (stderr + b).slice(-12000); });
  encoder.stdin.on('error', () => {});
  done = new Promise((resolve, reject) => {
    encoder.once('error', e => { failure = e; reject(e); });
    encoder.once('exit', code => {
      if (code !== 0) { failure = new Error(`ffmpeg exit ${code}: ${stderr}`); reject(failure); } else resolve();
    });
  });
  done.catch(() => {});

  await mkdir(path.dirname(output), {recursive: true});
  const t0 = Date.now();
  for (let frame = 0; frame < frames; frame++) {
    if (failure) throw failure;
    const jpg = await page.evaluate(t => {
      window.setT(t);
      const film = document.querySelector('#film');
      const overlay = document.querySelector('#frame canvas:not(#film)');
      const c = document.createElement('canvas');
      c.width = film.width; c.height = film.height;
      const x = c.getContext('2d');
      x.drawImage(film, 0, 0);
      if (overlay) x.drawImage(overlay, 0, 0);
      return c.toDataURL('image/jpeg', 0.95).split(',')[1];
    }, frame / FPS);
    if (!encoder.stdin.write(Buffer.from(jpg, 'base64'))) {
      await Promise.race([
        once(encoder.stdin, 'drain'),
        done.then(() => { throw new Error('Encoder exited before all frames'); }),
      ]);
    }
    if (frame % 60 === 0 || frame === frames - 1) {
      const el = (Date.now() - t0) / 1000;
      const eta = Math.round((el / (frame + 1)) * (frames - frame - 1));
      console.log(`frame ${frame + 1}/${frames} (${(((frame + 1) / frames) * 100).toFixed(1)}%) elapsed ${Math.round(el)}s eta ${eta}s`);
    }
  }
  encoder.stdin.end();
  await done;
  if (errors.length) throw new Error(`page errors: ${errors.join('; ')}`);
  await rename(temporary, output);
  const info = await stat(output);
  console.log(JSON.stringify({saved: path.relative(ROOT, output), frames, duration: dur, width: WIDTH, height: HEIGHT, bytes: info.size}));
} finally {
  if (encoder && encoder.exitCode === null) encoder.kill();
  await done?.catch(() => {});
  await browser?.close();
  await web.close();
  await rm(temporary, {force: true});
}
