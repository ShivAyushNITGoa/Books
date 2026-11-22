/* Render zeigarnik-stick-demo: deterministic frames → MP4 + mixed VO/SFX audio.
 * Uses the Animation tools/server.mjs (dependency-free) and the Chromium that
 * ships with editing/three-demo's @sparticuz/chromium (already npm-installed).
 *   node Animation/projects/zeigarnik-stick-demo/render.mjs --stills
 *   node Animation/projects/zeigarnik-stick-demo/render.mjs
 */
import {createRequire} from 'module';
import {serve} from '../../tools/server.mjs';
import {spawn, execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {mkdir, rename, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import fs from 'node:fs';
import os from 'node:os';
import assert from 'node:assert/strict';

const here = path.dirname(new URL(import.meta.url).pathname);
const FPS = 30, DUR = 30, FRAMES = FPS * DUR;
const triRoot = path.resolve(here, '../../../editing/three-demo');
const req = createRequire(path.join(triRoot, 'render.mjs'));
const chromiumPkg = req('@sparticuz/chromium').default ?? req('@sparticuz/chromium');
const {chromium} = req('playwright-core');

// packaged Chromium shared libraries (same trick as editing/three-demo/render.mjs)
const libRoot = path.join(os.tmpdir(), 'tv12-chromium-libs');
fs.mkdirSync(libRoot, {recursive: true});
const archive = path.join(libRoot, 'libs.tar');
if (!fs.existsSync(path.join(libRoot, 'lib'))) {
  fs.writeFileSync(archive, zlib.brotliDecompressSync(fs.readFileSync(path.join(triRoot, 'node_modules/@sparticuz/chromium/bin/al2023.tar.br'))));
  execFileSync('tar', ['xf', archive, '-C', libRoot]);
}
process.env.LD_LIBRARY_PATH = path.join(libRoot, 'lib') + ':' + (process.env.LD_LIBRARY_PATH || '');

const outDir = path.join(here, 'output');
await mkdir(outDir, {recursive: true});
const stills = process.argv.includes('--stills');
const file = path.join(outDir, 'zeigarnik-stick-demo-30s.mp4');
const temp = path.join(outDir, 'render.part.mp4');
const audio = path.join(here, 'media/mix_30s.wav');

const bin = execFileSync('python3', ['-c', 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'], {encoding: 'utf8'}).trim();
const web = await serve({port: 0});
let browser, encoder, done;
try {
  const args = ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'];
  browser = await chromium.launch({executablePath: await chromiumPkg.executablePath(), args: [...chromiumPkg.args, ...args], headless: true});
  const page = await browser.newPage({viewport: {width: 540, height: 960}});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`http://127.0.0.1:${web.port}/projects/zeigarnik-stick-demo/index.html?export=1`, {waitUntil: 'networkidle'});
  await page.waitForFunction(() => window.ready, {}, {timeout: 60000});
  const grab = async t => page.evaluate(t => {
    window.setT(t);
    return document.querySelector('canvas').toDataURL('image/png').split(',')[1];
  }, t);

  if (stills) {
    for (const t of [1.0, 2.1, 2.8, 4.35, 5.1, 8.5, 9.05, 10.5, 12.0, 12.7, 14.8, 15.5, 16.2, 16.95, 17.8, 19.5, 20.4, 21.5, 22.35, 23.5, 25.0, 25.8, 26.5, 27.65, 28.3]) {
      const f = await grab(t);
      await writeFile(path.join(outDir, `review-${t}.png`), Buffer.from(f, 'base64'));
    }
    // deterministic out-of-order seek check
    const a = await grab(17.8); await grab(2.5); const b = await grab(17.8);
    assert.equal(a, b, 'deterministic seek mismatch');
    assert.deepEqual(errors, [], 'browser errors: ' + errors.join(' | '));
    console.log('Stills saved + deterministic seek OK');
  } else {
    assert.ok(fs.existsSync(audio), 'media/mix_30s.wav missing — run sfx_mix.py first');
    encoder = spawn(bin, ['-y', '-hide_banner', '-loglevel', 'warning',
      '-f', 'image2pipe', '-vcodec', 'png', '-framerate', String(FPS), '-i', 'pipe:0',
      '-i', audio,
      '-map', '0:v', '-map', '1:a', '-t', String(DUR),
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart',
      temp], {stdio: ['pipe', 'ignore', 'pipe']});
    let stderr = '', failure;
    encoder.stderr.on('data', b => stderr = (stderr + b).slice(-10000));
    encoder.stdin.on('error', () => {});
    done = new Promise((res, rej) => encoder.once('exit', code => code === 0 ? res() : rej(Error(stderr))));
    done.catch(e => { failure = e; });
    const started = Date.now();
    for (let i = 0; i < FRAMES; i++) {
      if (failure) throw failure;
      const data = await grab(i / FPS);
      if (!encoder.stdin.write(Buffer.from(data, 'base64'))) await Promise.race([once(encoder.stdin, 'drain'), done.then(() => { throw Error('Encoder ended early'); })]);
      if (i % 90 === 0) console.log(`${i}/${FRAMES} frames (${((Date.now() - started) / 1000).toFixed(1)}s)`);
      if (errors.length) throw new Error(errors.join('\n'));
    }
    encoder.stdin.end();
    await done;
    assert.deepEqual(errors, []);
    await rename(temp, file);
    // post: deterministic seek spot-check
    const a = await grab(17.8); await grab(2.5); const b = await grab(17.8);
    assert.equal(a, b, 'deterministic seek mismatch');
    await writeFile(path.join(outDir, 'frame-audit.json'), JSON.stringify({
      frames: FRAMES, fps: FPS, duration: DUR, errors, deterministicSeeking: true,
      audio: path.basename(audio), generated: new Date().toISOString(),
    }, null, 2));
    console.log('Saved', file, `(${((Date.now() - started) / 1000).toFixed(1)}s render)`);
  }
} finally {
  if (encoder && encoder.exitCode === null) encoder.kill();
  await done?.catch(() => {});
  await browser?.close();
  await web.close();
  await rm(temp, {force: true});
}
