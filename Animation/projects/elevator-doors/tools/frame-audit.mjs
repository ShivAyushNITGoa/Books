#!/usr/bin/env node
// Frame-by-frame audit of the DELIVERED film (speed.js time map: frame f shows narration time f*SPEED/fps).
// For every output frame it renders a small picture and records, per frame:
//   diff   mean |Δluma| vs the previous frame (0..255)      → hard pops / cuts while the camera is calm
//   spike  ‰ pixels that jump one frame and come back        → flicker / shimmer
//   black  mean luma (blank or black frames)                 → render failures
//   turn   camera rotation since the previous frame (deg), move = eye travel (m)
// and flags frames whose picture change is out of proportion to the camera motion.
//   W=144 FROM=0 TO=172.55 OUT=output/qa/elevator-frame-audit node projects/elevator-doors/tools/frame-audit.mjs
import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';
import {serve, ROOT} from '../../../tools/server.mjs';
import {SPEED} from '../speed.js';
const width = Number(process.env.W || 144), out = path.resolve(ROOT, process.env.OUT || 'output/qa/elevator-frame-audit');
const from = Number(process.env.FROM || 0), to = Number(process.env.TO || 1e9), T = 22;
await mkdir(out, {recursive: true});
const web = await serve({port: 0, host: '127.0.0.1'});
const args = ['--no-sandbox', '--enable-unsafe-swiftshader', '--single-process', '--no-zygote', '--in-process-gpu', '--use-gl=angle', '--use-angle=swiftshader'];
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/tmp/chromium', args});
const errors = [];
try {
  const page = await browser.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
  await page.goto(`http://127.0.0.1:${web.port}/projects/elevator-doors/index.html?width=${width}&captions=on`, {waitUntil: 'load'});
  await page.waitForFunction(() => window.renderSafe || window.renderError, {}, {timeout: 240000});
  const fps = await page.evaluate(() => window.filmFps), dur = await page.evaluate(() => window.filmDuration);
  const F = Math.round(dur * fps / SPEED), f0 = Math.max(0, Math.round(from * fps)), f1 = Math.min(F - 1, Math.round(to * fps));
  const rows = [];
  const CH = 400;
  for (let a = f0; a <= f1; a += CH) {
    const b = Math.min(f1, a + CH - 1);
    const part = await page.evaluate(([a, b, fps, SPEED, dur, T]) => {
      const c = document.querySelector('#film'), W = c.width, H = c.height, ctx = c.getContext('2d');
      const cam = window.__dbg.camera, res = [];
      const st = window.__auditState || (window.__auditState = {});
      for (let f = a; f <= b; f++) {
        const t = Math.min(dur, f * SPEED / fps); window.setT(t);
        const d = ctx.getImageData(0, 0, W, H).data, g = new Uint8Array(W * H); let sum = 0;
        for (let i = 0; i < g.length; i++) { g[i] = (d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8; sum += g[i]; }
        let diff = 0, spike = 0;
        if (st.p1) {
          for (let i = 0; i < g.length; i++) diff += Math.abs(g[i] - st.p1[i]);
          if (st.p0) for (let i = 0; i < g.length; i++) { const d1 = st.p1[i] - st.p0[i], d2 = st.p1[i] - g[i]; if ((d1 > T && d2 > T || d1 < -T && d2 < -T) && Math.abs(g[i] - st.p0[i]) < T / 2) spike++; }
        }
        const q = cam.quaternion.clone(), p = cam.position.clone();
        const turn = st.q ? st.q.angleTo(q) * 180 / Math.PI : 0, move = st.p ? st.p.distanceTo(p) : 0;
        st.p0 = st.p1; st.p1 = g; st.q = q; st.p = p;
        const fi = window.frameInfo;
        res.push({f, t: +t.toFixed(3), shot: fi.shot, settled: fi.settled, diff: +(diff / g.length).toFixed(2), spike: +(spike / g.length * 1000).toFixed(2),
          luma: +(sum / g.length).toFixed(1), turn: +turn.toFixed(2), move: +move.toFixed(3), calls: fi.drawCalls});
      }
      return res;
    }, [a, b, fps, SPEED, dur, T]);
    rows.push(...part);
    console.log(`${b + 1}/${F} frames · ${part.at(-1).shot}`);
  }
  await writeFile(path.join(out, 'frames.json'), JSON.stringify({speed: SPEED, fps, frames: rows, errors}));
  console.log('saved', path.join(out, 'frames.json'), 'errors', errors.length);
} finally { await browser.close(); await web.close(); }
