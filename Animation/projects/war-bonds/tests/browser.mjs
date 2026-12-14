/** Headless boot + render probes for war-bonds. */
import {chromium} from 'playwright';
import {serve} from '../../../tools/server.mjs';

const {server, close} = await serve({port: 0});
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader'],
});
const page = await browser.newPage({viewport: {width: 900, height: 1400}});
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', e => errors.push(String(e)));

const out = {ok: false, errors, probes: []};
try {
  await page.goto(`${base}/projects/war-bonds/index.html`, {waitUntil: 'load', timeout: 20000});
  await page.waitForFunction('window.__filmReady === true', null, {timeout: 20000});
  out.stats = await page.evaluate(() => window.worldStats());
  out.duration = await page.evaluate(() => window.filmDuration());
  out.audit = await page.evaluate(() => window.auditCamera());

  const probeTimes = [0.5, 6, 10, 17, 27, 35, 45, 56, 64, 72, 80, 88, 97, 103, 107, 112, 114.5];
  for (const t of probeTimes) {
    const r = await page.evaluate((tt) => {
      window.setT(tt);
      const film = document.getElementById('film');
      const c2 = document.createElement('canvas');
      c2.width = 72; c2.height = 128;
      const cx = c2.getContext('2d');
      cx.drawImage(film, 0, 0, 72, 128);
      const d = cx.getImageData(0, 0, 72, 128).data;
      let sum = 0, bright = 0, blown = 0;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        sum += lum;
        if (lum > 245) blown++;
        if (lum > 25) bright++;
      }
      const n = d.length / 4;
      return {mean: +(sum / n).toFixed(1), brightFraction: +(bright / n).toFixed(3),
        blownFraction: +(blown / n).toFixed(3), meshes: window.worldStats().meshes};
    }, t);
    out.probes.push({t, ...r});
  }
  // caption canary: every cue word must resolve to real text (not 'undefined')
  await page.waitForFunction(() => window.__overlay && window.__overlay.debugCaption(1).ready, null, {timeout: 8000});
  out.captions = [];
  const capTimes = [0.5, 2.0, 5.0, 9.5, 12.0, 24.0, 33.0, 44.0, 58.0, 67.0, 73.0, 88.0, 97.0, 103.5, 111.0];
  for (const t of capTimes) {
    const c = await page.evaluate(tt => window.__overlay.debugCaption(tt), t);
    out.captions.push({t, ...c});
  }
  const capIssues = [];
  for (const c of out.captions) {
    if (!c.ready) { capIssues.push(`narration not ready @${c.t}`); continue; }
    if (!c.cue) continue; // gap between cues is fine
    if (c.items.length < 3 || c.items.length > 4) capIssues.push(`word count ${c.items.length} @${c.t}`);
    for (const it of c.items) {
      if (!it.text || it.text === 'undefined' || it.text.includes('undefined')) {
        capIssues.push(`bad word "${it.text}" @${c.t}`);
      }
    }
    if (c.activeIdx < 0 || c.activeIdx >= c.items.length) capIssues.push(`no active word @${c.t}`);
  }
  out.captionIssues = capIssues;

  const maxMeshes = Math.max(...out.probes.map(p => p.meshes));
  out.maxMeshes = maxMeshes;
  out.ok = errors.length === 0 && out.audit.ok && maxMeshes >= 6 && capIssues.length === 0 &&
    out.probes.every(p => p.brightFraction > 0.05 && p.blownFraction < 0.05);
} catch (e) {
  out.errors.push(String(e));
} finally {
  await browser.close();
  await close();
}
console.log(JSON.stringify(out, null, 1));
process.exit(out.ok ? 0 : 1);
