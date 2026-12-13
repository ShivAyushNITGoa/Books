#!/usr/bin/env node
// Temporal flicker / glitch scan over every delivered frame (captions off).
// A pixel "spikes" at frame f when it jumps away from BOTH neighbours while the neighbours agree:
//   |f - f-1| > T  and  |f - f+1| > T  and  |f+1 - f-1| < T/2  and the two jumps have the same sign.
// Camera motion does not trigger it (neighbours disagree too); z-fighting, shadow acne, popping,
// one-frame visibility glitches and texture shimmer do.
//   W=216 FROM=0 TO=87.3 OUT=output/qa/flicker node projects/honeycomb-hexagons/tools/flicker-scan.mjs
import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';
import {serve} from '../../../tools/server.mjs';
const width = Number(process.env.W || 216), out = process.env.OUT || 'output/qa/flicker';
const from = Number(process.env.FROM || 0), to = Number(process.env.TO || 87.29), T = Number(process.env.T || 22);
await mkdir(out, {recursive: true});
const web = await serve({port: 0, host: '127.0.0.1'});
const args = ['--no-sandbox', '--enable-unsafe-swiftshader', '--single-process', '--no-zygote', '--in-process-gpu', '--use-gl=angle', '--use-angle=swiftshader'];
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/tmp/chromium', args});
try {
  const page = await browser.newPage();
  page.on('pageerror', e => console.error('pageerror', e.message));
  await page.goto(`http://127.0.0.1:${web.port}/projects/honeycomb-hexagons/index.html?width=${width}&captions=off`, {waitUntil: 'load'});
  await page.waitForFunction(() => window.renderSafe || window.renderError, {}, {timeout: 240000});
  const fps = await page.evaluate(() => window.filmFps);
  const f0 = Math.round(from * fps), f1 = Math.min(Math.round(to * fps), Math.round(87.2917 * fps) - 1);
  // Frames are differenced inside the page (no pixel transfer); camera speed is recorded so
  // fast pans (aliasing / strobing) can be told apart from true flicker on a slow camera.
  await page.evaluate(T => { window.__fs = {T, a: null, b: null, bInfo: null}; }, T);
  const step = f => page.evaluate(t => {
    window.setT(t); const c = document.querySelector('#film'), W = c.width, H = c.height;
    const d = c.getContext('2d').getImageData(0, 0, W, H).data, g = new Uint8Array(W * H);
    for (let i = 0; i < g.length; i++) g[i] = (d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8;
    const s = window.__fs, info = {shot: window.frameInfo.shot, cam: window.frameInfo.camera, aim: window.frameInfo.aim, settled: window.frameInfo.settled};
    let r = null;
    if (s.a) {
      const a = s.a, b = s.b, T = s.T; let n = 0, x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let i = 0; i < W * H; i++) {
        const d1 = b[i] - a[i], d2 = b[i] - g[i];
        if ((d1 > T && d2 > T || d1 < -T && d2 < -T) && Math.abs(g[i] - a[i]) < T / 2) {
          n++; const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      r = {spikes: n, box: n ? [x0, y0, x1, y1] : null, info: s.bInfo, W, H};
    }
    s.a = s.b; s.b = g; s.bInfo = info; return r;
  }, f / fps);
  await step(f0); await step(f0 + 1);
  const rows = [], t0 = Date.now(); let W = 0, H = 0, prev = null;
  for (let f = f0 + 1; f < f1; f++) {
    const r = await step(f + 1); W = r.W; H = r.H;
    const cam = r.info.cam, aim = r.info.aim;
    const dir = [aim[0] - cam[0], aim[1] - cam[1], aim[2] - cam[2]], L = Math.hypot(...dir), u = dir.map(v => v / L);
    const turn = prev ? Math.acos(Math.min(1, u[0] * prev.u[0] + u[1] * prev.u[1] + u[2] * prev.u[2])) * 180 / Math.PI : 0;
    const move = prev ? Math.hypot(cam[0] - prev.cam[0], cam[1] - prev.cam[1], cam[2] - prev.cam[2]) / L : 0;
    prev = {u, cam};
    rows.push({f, t: +(f / fps).toFixed(3), shot: r.info.shot, settled: r.info.settled, spikes: r.spikes, frac: +(r.spikes / (W * H) * 1000).toFixed(2), box: r.box,
      turnDeg: +turn.toFixed(2), relMove: +move.toFixed(4)});
    if (f % 240 === 0) console.log(`${f}/${f1} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  rows.sort((p, q) => q.spikes - p.spikes);
  await writeFile(path.join(out, 'scan.json'), JSON.stringify({width, T, frames: rows.length, top: rows.slice(0, 80), all: rows.sort((p, q) => p.f - q.f)}, null, 1));
  const byShot = {};
  for (const r of rows) { const s = byShot[r.shot] ||= {n: 0, sum: 0, max: 0, over: 0}; s.n++; s.sum += r.spikes; s.max = Math.max(s.max, r.spikes); if (r.frac > 2) s.over++; }
  console.log('shot            mean  max  frames>2‰');
  for (const [k, s] of Object.entries(byShot)) console.log(k.padEnd(14), (s.sum / s.n).toFixed(1).padStart(6), String(s.max).padStart(5), String(s.over).padStart(5));
  console.log('worst:', [...rows].sort((p, q) => q.spikes - p.spikes).slice(0, 25).map(r => `${r.t}(${r.shot}:${r.spikes})`).join(' '));
} finally { await browser.close(); await web.close(); }
