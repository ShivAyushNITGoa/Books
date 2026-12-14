// Pop / jump detector: steps every frame of the film (no rendering), tracks every
// person rig, gag prop and cartoon face, and flags frames where something visible on
// screen appears, vanishes, swaps rig or jumps in a single frame while the camera is
// steady. Intended pops (scale-in from zero) do not trigger: they grow over frames.
// CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/lib node projects/elevator-doors/tools/pop-scan.mjs
import {chromium} from 'playwright';
import {writeFile, mkdir} from 'node:fs/promises';
import path from 'node:path';
import {serve, ROOT} from '../../../tools/server.mjs';

const FROM = Number(process.env.FROM || 0), TO = Number(process.env.TO || 201.875);
const web = await serve({port: 0, host: '127.0.0.1'}); let browser;
try {
  const args = ['--no-sandbox', '--enable-unsafe-swiftshader'];
  if (process.env.CHROMIUM_PATH === '/tmp/chromium') args.push('--single-process', '--no-zygote', '--in-process-gpu', '--use-gl=angle', '--use-angle=swiftshader');
  browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined, args});
  const page = await browser.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${web.port}/projects/elevator-doors/index.html?width=360`, {waitUntil: 'networkidle'});
  await page.waitForFunction(() => window.renderSafe || window.renderError, {}, {timeout: 240000});
  const res = await page.evaluate(async ([FROM, TO]) => {
    const {setCamera} = await import('/projects/elevator-doors/direction/camera.js');
    const {scene, camera, world, stateAt} = window.__dbg;
    const tracked = [];
    for (const p of world.people) for (const [k, r] of [['walk', p.walkRig], ['stand', p.standRig]]) if (r) tracked.push({name: p.id + ':' + k, obj: r.root, person: p.id, rig: r});
    const props = scene.getObjectByName('props');
    props.children.forEach((o, i) => { if (!o.isInstancedMesh) tracked.push({name: 'prop' + i + (o.name ? ':' + o.name : ''), obj: o}); });
    for (const [id, e] of Object.entries(world.elevators)) { tracked.push({name: 'face' + id, obj: e.face}); }
    const V = camera.position.constructor, v = new V(), corners = Array.from({length: 8}, () => new V());
    const effVis = o => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
    // world AABB from mesh geometry bounding boxes
    const aabb = (o, out) => {
      out.min.set(Infinity, Infinity, Infinity); out.max.set(-Infinity, -Infinity, -Infinity);
      o.traverseVisible(m => { if (!m.isMesh || !m.geometry) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        const b = m.geometry.boundingBox; for (let i = 0; i < 8; i++) { v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrixWorld); out.min.min(v); out.max.max(v); } });
      return out.min.x <= out.max.x;
    };
    const B = {min: new V(), max: new V()};
    const out = [], q0 = camera.quaternion.clone();
    const N = Math.round(TO * 24);
    for (let f = Math.round(FROM * 24); f <= N; f++) {
      const t = f / 24, st = stateAt(t); setCamera(camera, st); world.update(st, camera);
      scene.updateMatrixWorld(true); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
      const turn = q0.angleTo(camera.quaternion) * 180 / Math.PI; q0.copy(camera.quaternion);
      const row = {f, t: +t.toFixed(3), turn: +turn.toFixed(3), shot: st.shot, o: {}};
      for (const tr of tracked) {
        if (!effVis(tr.obj) || !aabb(tr.obj, B)) continue;
        const wc = [(B.min.x + B.max.x) / 2, (B.min.y + B.max.y) / 2, (B.min.z + B.max.z) / 2].map(x => +x.toFixed(3));
        let x0 = 9, x1 = -9, y0 = 9, y1 = -9, behind = 0;
        for (let i = 0; i < 8; i++) { v.set(i & 1 ? B.max.x : B.min.x, i & 2 ? B.max.y : B.min.y, i & 4 ? B.max.z : B.min.z);
          const d = v.clone().applyMatrix4(camera.matrixWorldInverse); if (d.z > -.05) { behind++; continue; }
          v.project(camera); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
        if (behind === 8) { row.o[tr.name] = [0, 0, 0, ...wc, 0]; continue; }
        if (behind) { row.o[tr.name] = [0, 0, 0, ...wc, 0]; continue; }   // straddles the camera plane: unreliable, record as off-screen
        const cx0 = Math.max(-1, x0), cx1 = Math.min(1, x1), cy0 = Math.max(-1, y0), cy1 = Math.min(1, y1);
        const area = cx1 > cx0 && cy1 > cy0 ? (cx1 - cx0) * (cy1 - cy0) / 4 : 0;
        row.o[tr.name] = [+area.toFixed(4), +((x0 + x1) / 2).toFixed(3), +((y0 + y1) / 2).toFixed(3), ...wc, area > 0 ? 1 : 0];
        if (tr.rig) row.o[tr.name].push(tr.rig.arms.map(a => [a.rotation.x, a.rotation.z].map(v => +v.toFixed(3))).flat());
      }
      out.push(row);
    }
    return out;
  }, [FROM, TO]);
  // ── analysis (o[name] = [screenArea, ndcX, ndcY, worldX, worldY, worldZ, onScreen]; absent = not visible)
  const flags = [];
  const inFrame = p => p && p[6] && p[0] > .004 && Math.abs(p[1]) < .95 && Math.abs(p[2]) < .95;
  for (let i = 1; i < res.length; i++) {
    const a = res[i - 1], b = res[i];
    for (const n of new Set([...Object.keys(a.o), ...Object.keys(b.o)])) {
      const pa = a.o[n], pb = b.o[n];
      const [pid, kind] = n.split(':'), twin = kind === 'walk' ? pid + ':stand' : kind === 'stand' ? pid + ':walk' : null;
      if (twin && ((!pa && a.o[twin] && pb && !b.o[twin]) || (pa && !a.o[twin] && !pb && b.o[twin]))) {
        const s0 = pa || a.o[twin], s1 = pb || b.o[twin];
        const d = Math.hypot(s0[3] - s1[3], s0[5] - s1[5]);
        if ((inFrame(s0) || inFrame(s1)) && d > .08) flags.push({t: b.t, shot: b.shot, n: pid, what: 'rig-swap-jump', d: +d.toFixed(3)});
        if ((inFrame(s0) || inFrame(s1)) && s0[7] && s1[7]) { const da = Math.max(...s0[7].map((v, k) => Math.abs(v - s1[7][k]))); if (da > .45) flags.push({t: b.t, shot: b.shot, n: pid, what: 'rig-swap-arm-snap', da: +da.toFixed(2)}); }
        continue;
      }
      if (!pa && inFrame(pb)) flags.push({t: b.t, shot: b.shot, n, what: 'appears', area: pb[0], ndc: [pb[1], pb[2]]});
      else if (!pb && inFrame(pa)) flags.push({t: b.t, shot: b.shot, n, what: 'vanishes', area: pa[0], ndc: [pa[1], pa[2]]});
      else if (pa && pb && (inFrame(pa) || inFrame(pb))) {
        const d = Math.hypot(pa[3] - pb[3], pa[4] - pb[4], pa[5] - pb[5]);
        if (d > .3) flags.push({t: b.t, shot: b.shot, n, what: 'teleports', d: +d.toFixed(3)});
        if (pa[7] && pb[7]) { const da = Math.max(...pa[7].map((v, k) => Math.abs(v - pb[7][k]))); if (da > .45) flags.push({t: b.t, shot: b.shot, n, what: 'arm-snap', da: +da.toFixed(2)}); }
      }
    }
  }
  const dir = path.join(ROOT, 'output/qa/elevator-pops'); await mkdir(dir, {recursive: true});
  await writeFile(path.join(dir, 'pops.json'), JSON.stringify({flags, errors}, null, 1));
  for (const fl of flags) console.log(JSON.stringify(fl));
  console.log(`${res.length} frames scanned, ${flags.length} flags, ${errors.length} page errors`);
} finally { await browser?.close(); await web.close(); }
