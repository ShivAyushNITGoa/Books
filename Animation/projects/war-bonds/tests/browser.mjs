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
  const maxMeshes = Math.max(...out.probes.map(p => p.meshes));
  out.maxMeshes = maxMeshes;
  out.ok = errors.length === 0 && out.audit.ok && maxMeshes >= 6 &&
    out.probes.every(p => p.brightFraction > 0.05 && p.blownFraction < 0.05);
} catch (e) {
  out.errors.push(String(e));
} finally {
  await browser.close();
  await close();
}
console.log(JSON.stringify(out, null, 1));
process.exit(out.ok ? 0 : 1);
