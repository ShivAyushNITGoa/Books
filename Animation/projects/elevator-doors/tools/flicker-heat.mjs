#!/usr/bin/env node
// Flicker heat map: accumulates temporal one-frame outliers ("spikes", same rule as
// flicker-scan.mjs) per pixel over short segments and writes, for each segment, the
// middle frame plus the heat map so the shimmering OBJECT can be identified.
//   SEGS="45.6-47.6 69.7-71.7" W=360 OUT=/tmp/heat node projects/elevator-doors/tools/flicker-heat.mjs
import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';
import {serve} from '../../../tools/server.mjs';
const width = Number(process.env.W || 360), out = process.env.OUT || '/tmp/heat', T = Number(process.env.T || 22);
const segs = (process.env.SEGS || '45.6-47.6').split(/\s+/).filter(Boolean).map(s => s.split('-').map(Number));
await mkdir(out, {recursive: true});
const web = await serve({port: 0, host: '127.0.0.1'});
const args = ['--no-sandbox', '--enable-unsafe-swiftshader', '--single-process', '--no-zygote', '--in-process-gpu', '--use-gl=angle', '--use-angle=swiftshader'];
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/tmp/chromium', args});
try {
  const page = await browser.newPage();
  page.on('pageerror', e => console.error('pageerror', e.message));
  await page.goto(`http://127.0.0.1:${web.port}/projects/elevator-doors/index.html?width=${width}&captions=off`, {waitUntil: 'load'});
  await page.waitForFunction(() => window.renderSafe || window.renderError, {}, {timeout: 240000});
  if (process.env.PRE) await page.evaluate(process.env.PRE);   // experiment hook (e.g. disable shadows)
  const summary = [];
  for (const [a, b] of segs) {
    const res = await page.evaluate(([a, b, T]) => {
      const fps = window.filmFps, c = document.querySelector('#film'), W = c.width, H = c.height;
      const grab = t => { window.setT(t); const d = c.getContext('2d').getImageData(0, 0, W, H).data, g = new Int16Array(W * H); for (let i = 0; i < g.length; i++) g[i] = (d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8; return g; };
      const heat = new Uint16Array(W * H); let p0 = grab(a), p1 = grab(a + 1 / fps), n = 0, frames = 0;
      for (let f = Math.round(a * fps) + 2; f <= Math.round(b * fps); f++) {
        const p2 = grab(f / fps);
        for (let i = 0; i < heat.length; i++) { const d1 = p1[i] - p0[i], d2 = p1[i] - p2[i]; if ((d1 > T && d2 > T || d1 < -T && d2 < -T) && Math.abs(p2[i] - p0[i]) < T / 2) { heat[i]++; n++; } }
        p0 = p1; p1 = p2; frames++;
      }
      window.setT((a + b) / 2);
      return {W, H, frames, n, heat: Array.from(heat), png: c.toDataURL('image/png')};
    }, [a, b, T]);
    const tag = `${a.toFixed(2)}-${b.toFixed(2)}`;
    await writeFile(path.join(out, `frame-${tag}.png`), Buffer.from(res.png.split(',')[1], 'base64'));
    await writeFile(path.join(out, `heat-${tag}.json`), JSON.stringify({W: res.W, H: res.H, frames: res.frames, heat: res.heat}));
    const permille = res.n / (res.W * res.H * res.frames) * 1000;
    summary.push({seg: tag, frames: res.frames, permille: +permille.toFixed(2)});
    console.log(tag, 'spike permille/frame', permille.toFixed(2));
  }
  await writeFile(path.join(out, 'summary.json'), JSON.stringify(summary, null, 1));
} finally { await browser.close(); await web.close(); }
