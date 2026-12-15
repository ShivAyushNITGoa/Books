/** Headless boot + render probes for robot-arm. */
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
  await page.goto(`${base}/projects/robot-arm/index.html`, { waitUntil: 'load', timeout: 30000 });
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
    { t: 1.0, expect: { _base: false, _gripper: false, _logo: false } },
    { t: 6.0, expect: { _base: true, _gripper: false } },
    { t: 45.0, expect: { _gripper: false, _forearm: true, _wrist: true } },
    { t: 56.0, expect: { _gripper: true, _controller: false } },
    { t: 69.0, expect: { _controller: true, _brain: true } },
    { t: 80.0, expect: { _battery: true, _brain: false } },
    { t: 100.0, expect: { _logo: false, _gripper: true, _boltHeld: true } },
    { t: 111.5, expect: { _logo: true } },
  ];
  out.vis = [];
  for (const c of visChecks) {
    const v = await page.evaluate((tt) => { window.setT(tt); return window.__sceneVis(); }, c.t);
    for (const [k, want] of Object.entries(c.expect)) {
      if (v[k] !== want) out.errors.push(`vis ${k}@${c.t} = ${v[k]}, want ${want}`);
    }
    out.vis.push({ t: c.t, sample: { ...c.expect } });
  }

  // fingers must be ON the gripper (regression: reveal() used to strand them)
  out.fingers = await page.evaluate(() => { window.setT(57); return window.__fingerWorld(); });

  // scrub-leak regression: jumping around must land on the same pose as a
  // clean approach to the same time (setT is order-independent)
  out.scrub = await page.evaluate(() => {
    const pairs = [[100, 30], [60, 20], [95, 45], [75, 52], [114, 5], [57, 40], [84, 25], [50, 48.5]];
    const bad = [];
    for (const [big, small] of pairs) {
      window.setT(big); window.setT(small);
      const a = JSON.stringify(window.__poseDump());
      window.setT(0); window.setT(small);
      const b = JSON.stringify(window.__poseDump());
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
  out.auditReveal = await page.evaluate(() => [96.6, 99, 102, 105, 108, 109.5].map((t) => {
    const a = window.auditCamera(t);
    return { t, inside: a.inside, probes: a.probes };
  }));

  // luminance probes on the composited film (gl + overlay)
  const probeTimes = [0.5, 6, 12, 20, 26, 34, 42, 49, 55, 63, 69, 75, 82, 87, 93, 97, 103, 108, 112];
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
  const capTimes = [0.5, 2.0, 5.0, 9.5, 12.0, 24.0, 33.0, 44.0, 58.0, 67.0, 73.0, 88.0, 97.0, 103.5, 110.5];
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
    window.setT(57.2 + 0.3); // SNAP! at 57.2
    const p = window.__overlay.debugPop();
    window.setT(97.9 + 0.3);
    const p2 = window.__overlay.debugPop();
    return { snap: p && p.text, title: p2 && p2.text };
  });
  out.wipeProbe = await page.evaluate(() => {
    window.setT(31.78 + 0.18);
    const w = window.__overlay.debugWipe();
    return w ? { i: w.i, u: +w.u.toFixed(2) } : null;
  });
  out.endCard = await page.evaluate(() => {
    window.setT(112.5);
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
    && out.wipeProbe !== null
    && out.endCard.end === true
    && out.fingers.every((f) => f.x > 1.2 && f.x < 3.4)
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
