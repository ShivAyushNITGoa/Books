#!/usr/bin/env node
// QA stills: TIMES="1 2.5 7" W=360 OUT=/tmp/qa CC=off node projects/pigeon-missile/tools/qa-frames.mjs
// Writes OUT/<t>.jpg (narration seconds) from the live film page.
import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';
import {serve} from '../../../tools/server.mjs';

const times = (process.env.TIMES || '0').trim().split(/[\s,]+/).map(Number);
const width = Number(process.env.W || 360), height = Math.round(width * 16 / 9);
const out = process.env.OUT || '/tmp/qa';
await mkdir(out, {recursive: true});
const web = await serve({port: 0, host: '127.0.0.1'});
const args = ['--no-sandbox', '--enable-unsafe-swiftshader', '--single-process', '--no-zygote', '--in-process-gpu', '--use-gl=angle', '--use-angle=swiftshader'];
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/tmp/chromium', args});
try {
  const page = await browser.newPage();
  page.on('pageerror', e => console.error('pageerror', e.message));
  await page.goto(`http://127.0.0.1:${web.port}/projects/pigeon-missile/index.html?width=${width}&height=${height}&captions=${process.env.CC || 'on'}`, {waitUntil: 'networkidle'});
  await page.waitForFunction(() => window.renderSafe || window.renderError, {}, {timeout: 180000});
  for (const t of times) {
    const r = await page.evaluate(t => new Promise(resolve => {
      window.setT(t);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const src = document.querySelector('#film'), c = document.createElement('canvas');
        c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0);
        resolve({img: c.toDataURL('image/jpeg', .9).split(',')[1], info: window.frameInfo});
      }));
    }), t);
    await writeFile(path.join(out, `f${t.toFixed(2).padStart(6, "0")}.jpg`), Buffer.from(r.img, 'base64'));
    console.log(t, r.info?.shot ?? r.info?.chapter);
  }
} finally { await browser.close(); await web.close(); }
