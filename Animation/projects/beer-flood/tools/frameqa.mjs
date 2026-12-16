/**
 * Frame-by-frame QA: walks EVERY frame of the delivery (2708 @30fps) headless and checks:
 *  A. camera audit (auditCamera) per frame
 *  B. luminance stats (near-black / blown-out frames, wipe frames exempt)
 *  C. frozen frames (consecutive canvas diff ~ 0; endcard hold exempt)
 *  D. overlay state vs expectation on every frame: wipe windows, pop windows,
 *     caption presence (from narration.json), endcard gate
 *  E. caption band ink at each caption midpoint (text actually rendered)
 *  F. scene coverage: every scene has wipe-free content frames
 * Run: CHROMIUM_PATH=... LD_LIBRARY_PATH=... node projects/beer-flood/tools/frameqa.mjs
 * Output: tools/frameqa.json + stdout summary.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from '../../../tools/server.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const proj = path.join(here, '..');
const FPS = 30;
const narration = JSON.parse(await readFile(path.join(proj, 'narration.json'), 'utf8'));
const captions = narration.captions;

// expected pop windows (mirror of direction/shots.js popAt)
const POPS = [
  [3.1, 'A WAVE?!'], [6.0, 'DREAM JOB!'], [10.75, '1814!'], [21.9, 'IMPORTANT BUSINESS!'],
  [23.2, 'SIGN HERE!'], [29.0, 'SNAP!'], [30.7, 'SPLASH ZONE!'], [31.8, 'BURST!'],
  [36.4, 'CHAIN REACTION!'], [47.55, 'TSUNAMI!'], [56.6, 'UNBELIEVABLE!'],
  [58.1, 'NOT A PARTY!'], [72.2, 'FRONT PAGE!'], [85.7, 'NOBODY ORDERED SECONDS!'],
];
function expectedPop(t) {
  for (const [pt, text] of POPS) {
    const age = t - pt;
    if (age >= 0 && age <= 1.15) return text;
  }
  return null;
}
// wipe windows: mirror of ui/overlay.js drawWipe (dur 0.36, WIPES from timing.js)
const { WIPES, SCENE_STARTS, SCENE_NAMES, DURATION } = await import('../direction/timing.js');
const WIPE_DUR = 0.36;
const inWipe = (t) => WIPES.some((w) => t >= w && t <= w + WIPE_DUR);
const activeCaption = (t) => {
  if (t >= 86.66) return null;
  // 5ms epsilon: adjacent VAD chunks share boundaries (end 7.833 / next 7.834)
  for (const c of captions) if (t >= c.start - 0.005 && t <= c.end + 0.005) return c.text;
  return null;
};

const web = await serve({ port: 0, entry: '/projects/beer-flood/index.html' });
const base = `http://127.0.0.1:${web.port}`;
let browser;
const problems = [];
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 2640 } });
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') pageErrors.push(m.text()); });
  await page.goto(`${base}/projects/beer-flood/index.html`, { waitUntil: 'load', timeout: 30000 });
  await page.waitForFunction('window.__filmReady === true', null, { timeout: 30000 });
  const dur = await page.evaluate(() => window.filmDuration);
  if (typeof dur !== 'number') problems.push(`filmDuration not a number: ${dur}`);
  const frames = Math.ceil(dur * FPS);
  await page.evaluate(() => { window.__pauseLoop = true; });

  // in-page QA harness: choreography for audit + half-res FBO so setT renders
  // off-screen (screen readback stalls ~2s/frame in headless swiftshader)
  await page.evaluate(async () => {
    const m = await import('/projects/beer-flood/direction/choreography.js');
    const THREE = await import('/engine/vendor/three.module.js');
    const { renderer } = window.__dbg();
    const rt = new THREE.WebGLRenderTarget(720, 1280, {
      minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
    });
    rt.texture.colorSpace = THREE.SRGBColorSpace;
    renderer.setRenderTarget(rt);
    const comp = document.createElement('canvas');
    comp.width = 72; comp.height = 128;
    const cx = comp.getContext('2d', { willReadFrequently: true });
    const ocomp = document.createElement('canvas');
    ocomp.width = 72; ocomp.height = 128;
    const ocx = ocomp.getContext('2d', { willReadFrequently: true });
    const buf = new Uint8Array(720 * 1280 * 4);
    const small = new Uint8Array(72 * 128 * 3);
    const osmall = new Uint8Array(72 * 128 * 3);
    window.__qa = { stateAt: m.stateAt, auditCamera: m.auditCamera, rt, renderer, cx, ocx, buf, small, osmall, prev3: null, prevO: null };
  });

  const chunk = 45;
  const MAXF = Number(process.env.MAXF || 0);
  const limit = MAXF ? Math.min(frames, MAXF) : frames;
  const rows = [];
  const tStart = Date.now();
  for (let f0 = 0; f0 < limit; f0 += chunk) {
    const times = [];
    for (let f = f0; f < Math.min(frames, f0 + chunk); f++) times.push(f / FPS);
    const part = await page.evaluate(async (ts) => {
      const Q = window.__qa;
      const out = [];
      const canvases = [...document.querySelectorAll('#film canvas')];
      const ov = canvases[canvases.length - 1];
      const { renderer, rt, cx, ocx, buf, small, osmall } = Q;
      const W = 72, H = 128, SW = 720, SH = 1280;
      const statsOf = (s, prev) => {
        let sum = 0, bright = 0, blown = 0;
        for (let i = 0, j = 0; i < s.length; i += 3, j++) {
          const lum = 0.2126 * s[i] + 0.7152 * s[i + 1] + 0.0722 * s[i + 2];
          sum += lum;
          if (lum > 25) bright++;
          if (lum > 245) blown++;
        }
        const n = W * H;
        let diff = -1;
        if (prev) {
          let acc = 0;
          for (let k = 0; k < s.length; k++) acc += Math.abs(s[k] - prev[k]);
          diff = +(acc / n).toFixed(3);
        }
        return { mean: +(sum / n).toFixed(1), bright: +(bright / n).toFixed(3), blown: +(blown / n).toFixed(4), diff };
      };
      for (const t of ts) {
        window.setT(t); // world update + overlay draw + render into Q.rt
        renderer.readRenderTargetPixels(rt, 0, 0, SW, SH, buf);
        // nearest-neighbour downsample to 72x128
        for (let y = 0; y < H; y++) {
          const row = (y * 10) * SW * 4;
          for (let x = 0; x < W; x++) {
            const si = row + x * 10 * 4, di = (y * W + x) * 3;
            small[di] = buf[si]; small[di + 1] = buf[si + 1]; small[di + 2] = buf[si + 2];
          }
        }
        const s3 = statsOf(small, Q.prev3);
        Q.prev3 = small.slice();
        // overlay layer stats (captions/pops/wipes live here)
        ocx.clearRect(0, 0, W, H);
        ocx.drawImage(ov, 0, 0, W, H);
        const od = ocx.getImageData(0, 0, W, H).data;
        for (let i = 0, j = 0; i < od.length; i += 4, j += 3) {
          osmall[j] = od[i]; osmall[j + 1] = od[i + 1]; osmall[j + 2] = od[i + 2];
        }
        const so = statsOf(osmall, Q.prevO);
        Q.prevO = osmall.slice();
        const st = window.__qa.stateAt(t);
        const a = window.__qa.auditCamera(t);
        const dbg = window.__overlay.debug || {};
        out.push({
          t: +t.toFixed(4),
          mean: s3.mean, bright: s3.bright, blown: s3.blown,
          oMean: so.mean,
          diff: Math.max(s3.diff < 0 ? -1 : s3.diff, so.diff < 0 ? -1 : so.diff),
          scene: st.scene,
          sceneName: st.sceneName,
          audit: a.ok ? 0 : 1,
          wipe: !!dbg.wipe,
          pop: dbg.pop ? dbg.pop.text : null,
          cap: !!dbg.cap,
          end: !!dbg.end,
        });
      }
      return out;
    }, times);
    rows.push(...part);
    console.log(`frame ${f0 + part.length}/${limit} chunk=${((Date.now() - tStart) / 1000).toFixed(1)}s`);
  }

  // ---- caption band ink at midpoints ----
  const inkChecks = [];
  if (!MAXF) {
  for (const c of captions) {
    const tm = +((c.start + c.end) / 2).toFixed(3);
    if (inWipe(tm)) { inkChecks.push({ t: tm, skip: 'wipe' }); continue; }
    const ink = await page.evaluate(async (t) => {
      window.setT(t);
      const ov = [...document.querySelectorAll('#film canvas')].pop();
      const band = ov.getContext('2d').getImageData(0, Math.round(2560 * 0.855), 1440, Math.round(2560 * 0.12)).data;
      let gold = 0, cream = 0;
      for (let i = 0; i < band.length; i += 4) {
        const r = band[i], g = band[i + 1], b = band[i + 2];
        if (r > 190 && g > 130 && g < 220 && b < 120) gold++;
        if (r > 230 && g > 220 && b > 195) cream++;
      }
      return gold + cream;
    }, tm);
    inkChecks.push({ t: tm, text: c.text, ink });
    if (ink < 40) problems.push(`caption ink low t=${tm} ink=${ink} "${c.text}"`);
  }
  }

  // ---- aggregate ----
  // D: per-frame state vs expectation
  for (const r of rows) {
    if (r.audit !== 0) problems.push(`audit fails t=${r.t} n=${r.audit}`);
    const ew = inWipe(r.t);
    if (ew !== r.wipe) problems.push(`wipe mismatch t=${r.t} expected=${ew} actual=${r.wipe}`);
    const ep = r.t >= 86.66 ? null : expectedPop(r.t); // endcard legitimately suppresses the pop tail
    if (ep !== r.pop) problems.push(`pop mismatch t=${r.t} expected=${ep} actual=${r.pop}`);
    const ec = activeCaption(r.t);
    const capOk = r.end ? ec === null : (!!ec === r.cap);
    if (!capOk) problems.push(`caption mismatch t=${r.t} expected=${ec ? 'shown' : 'none'} actual=${r.cap ? 'shown' : 'none'}`);
    if (r.end !== (r.t >= 86.66)) problems.push(`endcard gate t=${r.t} actual=${r.end}`);
    // B: brightness (wipe/endcard exempt: slabs + navy card are flat by design)
    if (!ew && !r.end) {
      if (r.mean < 6) problems.push(`near-black t=${r.t} mean=${r.mean}`);
      if (r.blown > 0.5) problems.push(`blown-out t=${r.t} blown=${r.blown}`);
    }
  }
  // C: frozen runs (>=5 consecutive frames with diff<0.03, endcard hold exempt)
  let run = [];
  const flushRun = () => {
    if (run.length >= 5) problems.push(`frozen ${run.length} frames t=${run[0]}..${run[run.length - 1]}`);
    run = [];
  };
  for (const r of rows) {
    const exempt = r.end && r.t >= 87.3;
    if (!exempt && r.diff >= 0 && r.diff < 0.03) run.push(r.t);
    else flushRun();
  }
  flushRun();
  // F: scene coverage
  const cov = {};
  for (const r of rows) {
    if (inWipe(r.t)) continue;
    cov[r.sceneName] = (cov[r.sceneName] || 0) + 1;
  }
  for (const name of SCENE_NAMES) {
    if (!cov[name]) problems.push(`scene has no content frames: ${name}`);
  }

  const out = { frames, dur, problems, pageErrors, cov, inkLow: inkChecks.filter((c) => c.ink != null && c.ink < 40) };
  if (pageErrors.length) problems.push(...pageErrors.map((e) => `pageError: ${e}`));
  await writeFile(path.join(here, 'frameqa.json'), JSON.stringify({ ...out, rows }, null, 1));
  console.log(JSON.stringify({ frames, problems: problems.length, first: problems.slice(0, 25) }, null, 1));
  process.exitCode = problems.length ? 1 : 0;
} finally {
  await browser?.close();
  await web.close();
}
