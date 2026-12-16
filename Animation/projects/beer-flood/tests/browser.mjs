/** Headless boot + render probes for beer-flood. */
import { chromium } from 'playwright';
import { serve } from '../../../tools/server.mjs';

const { server, close } = await serve({ port: 0 });
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 900, height: 1400 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));

const out = { ok: false, errors, probes: [] };
try {
  await page.goto(`${base}/projects/beer-flood/index.html`, { waitUntil: 'load', timeout: 30000 });
  await page.waitForFunction('window.__filmReady === true', null, { timeout: 30000 });
  await page.evaluate(() => { window.__pauseLoop = true; }); // setT renders synchronously
  out.stats = await page.evaluate(() => window.worldStats());
  out.duration = await page.evaluate(() => window.filmDuration);

  // full sweep for runtime errors
  for (let t = 0; t <= out.duration; t += 1) {
    await page.evaluate((tt) => window.setT(tt), t);
  }

  // scene visibility contract (progressive build + logo)
  const visChecks = [
    { t: 1.0, expect: { _street: true, _walkers: true, _dream: false, _brewery: false } },
    { t: 2.0, expect: { _street: true, _wave: true, _party: false } },
    { t: 7.0, expect: { _street: false, _dream: true, _wave: false } },
    { t: 18.0, expect: { _brewery: true, _street: false, _news: false } },
    { t: 27.5, expect: { _brewery: true, _heroHoop: true } },
    { t: 33.0, expect: { _staves: true, _brewWave: true, _heroHoop: false } },
    { t: 43.0, expect: { _street: true, _flood: true, _float: true } },
    { t: 45.0, expect: { _street: true, _flood: true, _wave: true, _brewery: false } },
    { t: 57.0, expect: { _party: true, _damage: false, _hat: false } },
    { t: 58.5, expect: { _party: true, _hat: true } },
    { t: 62.0, expect: { _damage: true, _party: false, _cart: false, _candles: true } },
    { t: 67.0, expect: { _damage: true, _cart: true, _candles: false } },
    { t: 71.0, expect: { _news: true, _press: true, _street: false } },
    { t: 72.0, expect: { _news: true, _street: false, _strange: false } },
    { t: 76.0, expect: { _strange: true, _news: false } },
    { t: 85.0, expect: { _street: true, _flood: false, _wave: false } },
  ];
  out.vis = [];
  for (const c of visChecks) {
    const v = await page.evaluate((tt) => { window.setT(tt); return window.__sceneVis(); }, c.t);
    for (const [k, want] of Object.entries(c.expect)) {
      if (v[k] !== want) out.errors.push(`vis ${k}@${c.t} = ${v[k]}, want ${want}`);
    }
    out.vis.push({ t: c.t, sample: { ...c.expect } });
  }

  // scrub-order regression: jumping around must land on the same world state
  // as a clean approach to the same time (every value is pure f(t))
  out.scrub = await page.evaluate(() => {
    const pairs = [[80, 10], [33, 50], [60, 20], [88, 45], [75, 35], [57, 66], [90, 3], [44, 70]];
    const bad = [];
    for (const [big, small] of pairs) {
      window.setT(big); window.setT(small);
      const a = JSON.stringify(window.__stateDump());
      window.setT(0); window.setT(small);
      const b = JSON.stringify(window.__stateDump());
      if (a !== b) bad.push({ big, small, a, b });
    }
    return bad;
  });

  // camera audit through the window
  out.auditFails = await page.evaluate(() => {
    const fails = [];
    for (let t = 0; t < window.filmDuration; t += 0.3) {
      const a = window.auditCamera(t);
      if (!a.ok) fails.push({ t: +t.toFixed(2), scene: a.scene, inside: a.inside, probes: a.probes });
    }
    return fails;
  });
  out.auditReveal = await page.evaluate(() => [71, 72.5, 73.5, 75, 76.5, 77.5].map((t) => {
    const a = window.auditCamera(t);
    return { t, inside: a.inside, probes: a.probes };
  }));

  // luminance probes on the composited film (gl + overlay)
  const probeTimes = [0.5, 4, 7, 10, 14, 19, 23, 27, 30, 34, 38, 42, 46, 51, 57, 62, 67, 72, 76, 80, 85, 88];
  for (const t of probeTimes) {
    const r = await page.evaluate((tt) => {
      window.setT(tt);
      const gl = document.getElementById('glc');
      const ov = document.getElementById('ov');
      const c2 = document.createElement('canvas');
      c2.width = 72; c2.height = 128;
      const cx = c2.getContext('2d');
      cx.drawImage(gl, 0, 0, 72, 128);
      cx.drawImage(ov, 0, 0, 72, 128);
      const d = cx.getImageData(0, 0, 72, 128).data;
      let sum = 0, bright = 0, blown = 0;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        sum += lum;
        if (lum > 245) blown++;
        if (lum > 25) bright++;
      }
      const n = d.length / 4;
      return {
        mean: +(sum / n).toFixed(1),
        brightFraction: +(bright / n).toFixed(3),
        blownFraction: +(blown / n).toFixed(3),
        meshes: window.worldStats().meshes,
      };
    }, t);
    out.probes.push({ t, ...r });
  }

  // captions / pops / wipes through the overlay debug API
  out.captions = [];
  const capIssues = [];
  const capTimes = [0.5, 4.0, 9.0, 13.0, 18.0, 22.0, 28.0, 33.0, 40.0, 45.0, 52.0, 58.0, 63.0, 68.0, 72.0, 76.0, 80.0, 85.0];
  for (const t of capTimes) {
    const c = await page.evaluate((tt) => { window.setT(tt); return window.__overlay.debugCaption(); }, t);
    out.captions.push({ t, ...c });
    if (!c) { capIssues.push(`no caption @${t}`); continue; }
    const words = c.text.split(/\s+/).filter(Boolean);
    if (words.length < 2 || words.length > 3) capIssues.push(`word count ${words.length} @${t}: ${c.text}`);
    if (!c.word || c.word === 'undefined' || c.text.includes('undefined')) capIssues.push(`bad word @${t}`);
  }
  out.captionIssues = capIssues;

  out.popProbe = await page.evaluate(() => {
    window.setT(29.0 + 0.3); // SNAP! at 29.0 (word: broke)
    const p = window.__overlay.debugPop();
    window.setT(85.7 + 0.3);
    const p2 = window.__overlay.debugPop();
    return { snap: p && p.text, seconds: p2 && p2.text };
  });
  out.wipeProbe = await page.evaluate(() => {
    window.setT(12.75 + 0.18);
    const w = window.__overlay.debugWipe();
    return w ? { i: w.i, u: +w.u.toFixed(2) } : null;
  });
  out.endCard = await page.evaluate(() => {
    window.setT(88.5);
    const d = window.__overlay.debug;
    return { end: !!(d && d.end), t: d && d.t };
  });

  out.meshCount = (await page.evaluate(() => window.__meshDump())).length;
  out.texCount = (await page.evaluate(() => window.__texInfo())).length;

  const maxMeshes = Math.max(...out.probes.map((p) => p.meshes));
  out.ok = errors.length === 0
    && out.auditFails.length === 0
    && out.auditReveal.every((a) => a.inside === a.probes)
    && capIssues.length === 0
    && out.vis.length === visChecks.length
    && maxMeshes >= 40
    && out.probes.every((p) => p.brightFraction > 0.02 && p.blownFraction < 0.06)
    && out.popProbe.snap === 'SNAP!'
    && out.popProbe.seconds === 'NOBODY ORDERED SECONDS!'
    && out.wipeProbe !== null
    && out.endCard.end === true
    && out.scrub.length === 0
    && out.meshCount >= 40
    && out.texCount >= 8;
} catch (e) {
  out.errors.push(String(e));
} finally {
  await browser.close();
  await close();
}
console.log(JSON.stringify(out, null, 1));
