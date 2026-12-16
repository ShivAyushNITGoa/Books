// The two threads of a lockstitch, as a pure function of S (stitches sewn).
//  • the finished seam (stitches 1…done) is prebuilt once in FABRIC coordinates and revealed with a draw range,
//    so it rides along with the fabric feed: on top a red line, underneath a blue line, and at every hole the
//    red U links with the blue ∩ halfway through the two layers (the interlock);
//  • the live threads are rebuilt every frame from the mechanism: spool → guides → tension discs → check
//    spring → take-up lever → guides → needle eye → down through the cloth → loop → (rotary hook carries the
//    loop around the bobbin case) → slips off → the take-up lever pulls the interlock up into the fabric.
import {T} from './kit.js';
import * as K from './kinematics.js';
import {N, BED_Y, FAB, FAB_TOP, FAB_MID, THREAD, LOCK, HOOK, CASE, BOBBIN, SPOOL, GUIDE, TAKEUP, ARM} from './layout.js';

const X0 = N[0], ab = LOCK.ab, TOP = FAB_TOP + .00008, BOT = BED_Y + .00012, MID = FAB_MID, L = FAB.L;
export const MAX_STITCH = 172;
export const RC = .0098;                                   // radius the loop legs ride at, between case and hook wall
const SPRING_A = .55;
/** fabric-local interlock geometry of stitch j (hole j at local z = L·j) */
export function stitchUpper(j) {
  const z = L * j, zp = L * (j - 1);
  return [[X0, TOP, zp + ab], [X0, TOP + .00003, (zp + z) / 2], [X0, TOP - .00002, z - ab - .00025], [X0, MID + .0002, z - ab],
    [X0, MID - LOCK.a * .8, z - ab * .55], [X0, MID - LOCK.a, z], [X0, MID - LOCK.a * .8, z + ab * .55], [X0, MID + .0002, z + ab], [X0, TOP, z + ab + .00002]];
}
export function stitchBobbin(j) {
  const z = L * j, zp = L * (j - 1);
  return [[X0 + ab, BOT, zp + .0002], [X0 + ab * .3, BOT, zp + .0008], [X0, BOT, (zp + z) / 2], [X0 - ab * .7, BOT, z - .0005], [X0 - ab, BOT + .00015, z - .0002],
    [X0 - ab * .8, MID, z - .00008], [X0, MID + LOCK.b, z], [X0 + ab * .8, MID, z + .00008], [X0 + ab, BOT + .00015, z + .0002]];
}
const lerp3 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function resample(pts, n) {
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i], pts[i - 1]));
  const total = cum.at(-1) || 1, out = []; let j = 0;
  for (let i = 0; i < n; i++) { const s = total * i / (n - 1); while (j < pts.length - 2 && cum[j + 1] < s) j++; const seg = cum[j + 1] - cum[j] || 1; out.push(lerp3(pts[j], pts[j + 1], (s - cum[j]) / seg)); }
  return out;
}
const sm = v => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
/** the loop while the hook carries it (hook angle th ≥ π/2): from `start` → over the case top → hook point → under the case → back up */
function carriedLoop(start, th) {
  const t0 = Math.PI / 2, pts = [start], n = Math.max(3, Math.ceil((th - t0) / .18));
  const at = (s, yLeg) => { const a = t0 + (th - t0) * s, r = RC + (HOOK.R - RC) * sm((s - .85) / .15), y = yLeg + (HOOK.pointY - yLeg) * sm((s - .62) / .38); return [HOOK.cx + r * Math.cos(a), y, HOOK.cz + r * Math.sin(a)]; };
  pts.push([X0, (start[1] + CASE.y1) / 2 + .001, -.0012]);
  for (let i = 0; i <= n; i++) pts.push(at(i / n, CASE.y1 + .0007));
  for (let i = n; i >= 0; i--) pts.push(at(i / n, CASE.y0 - .0006));
  pts.push([X0 + .0003, (CASE.y0 + BED_Y) / 2, -.0011], [X0, BED_Y - .0026, -.00058]);
  return pts;
}
/** World-space polylines of the live threads at S. fast ∈ [0,1] simplifies the needle zone when the machine races. */
export function threadPaths(S, fast = 0) {
  const n = K.needle(S), phi = K.frac(S), k = Math.floor(S), forming = phi < K.PH.done, last = forming ? k - 1 : k;
  const zh = j => K.holeZ(j, S), uEnd = j => [X0, TOP, zh(j) + ab], bEnd = j => [X0 + ab, BOT, zh(j) + .0002];
  const E = [X0, n.eye, 0], G = [X0, n.clamp + .009, .0035];
  const tu = [TAKEUP.x, K.takeUpY(S), TAKEUP.z];
  const far = [[SPOOL.x - SPOOL.r - .0003, ARM.y1 + SPOOL.h * .62, SPOOL.z + .003], [(SPOOL.x - SPOOL.r + GUIDE.top[0]) / 2, ARM.y1 + .02, -.001], GUIDE.top, GUIDE.pre,
    [GUIDE.discs[0], GUIDE.discs[1] + .011, GUIDE.discs[2]], GUIDE.discs, [GUIDE.discs[0], GUIDE.discs[1] - .009, GUIDE.discs[2] + .001], GUIDE.check, tu, GUIDE.low, G];
  const near = [G, [X0, Math.min(G[1] - .002, E[1] + .004), .0009], [X0, E[1] + .0008, .00056], E];
  const tailFrom = zFrom => { const e = uEnd(last); return [[X0, TOP + .00005, zFrom], [X0, TOP, (zFrom + e[2]) / 2], e]; };
  const inCloth = n.tip < TOP, legBelow = [X0, BED_Y - .0026, -.00058], legUp = [X0, TOP - .0003, -.00056];
  let stage = 'free';
  if (!forming || !inCloth && phi < .5 || fast > .5) {
    if (inCloth && forming) near.push([X0, Math.max(TOP + .0002, E[1] + .0008), -.00056], ...tailFrom(-.0009));
    else near.push([X0, E[1] - .0004, -.0005], [X0, (E[1] + TOP) / 2, uEnd(last)[2] * .6 - .0004], uEnd(last));
  } else if (phi < K.PH.loop0) {
    stage = 'pierce';
    if (E[1] + .0008 < TOP - .0003) near.push([X0, E[1] + .0008, -.00056], legUp);
    near.push(...tailFrom(-.0009));
  } else if (phi < K.PH.catch) {
    stage = 'loop';
    const g = sm((phi - K.PH.loop0) / (K.PH.catch - K.PH.loop0)), e = E[1];
    near.push([X0, e + .0003, -.0007], [X0, e + .0006, -.0007 - .0018 * g], [X0, e + .0014, -.0006 - .0026 * g], [X0, e + .0023, -.0007 - .0018 * g], [X0, e + .0029, -.0008],
      [X0, Math.min(e + .0045, BED_Y - .0026), -.00058], legUp, ...tailFrom(-.0009));
  } else if (phi < K.PH.release) {
    stage = 'hook';
    const start = E[1] < BED_Y - .0026 ? E : [X0, BED_Y - .0026, .0004];
    if (start !== E) near.push([X0, Math.min(E[1] - .0006, TOP + .0002), .0003]);
    near.push(...carriedLoop(start, Math.PI / 2 + HOOK.ratio * 2 * Math.PI * (phi - K.PH.catch)), legUp, ...tailFrom(-.0009));
  } else {
    stage = 'tighten';
    const u = sm((phi - K.PH.release) / (K.PH.done - K.PH.release)), zk = zh(k);
    const thR = Math.PI / 2 + HOOK.ratio * 2 * Math.PI * (K.PH.release - K.PH.catch), start = [X0, BED_Y - .0026, .0004];
    const from = resample([start, ...carriedLoop(start, thR), legUp], 56);
    const to = resample([[X0, Math.min(E[1] - .0006, TOP + .0006), zk + ab * .5], [X0, TOP + .0002, zk + ab], [X0, MID + .0002, zk + ab], [X0, MID - LOCK.a * .8, zk + ab * .55], [X0, MID - LOCK.a, zk],
      [X0, MID - LOCK.a * .8, zk - ab * .55], [X0, MID + .0002, zk - ab], [X0, TOP - .00002, zk - ab - .00025]], 56);
    const w = 1 - Math.pow(1 - u, 2.2);
    near.push(...from.map((p, i) => lerp3(p, to[i], w)), ...tailFrom(zk - ab - .0006));
  }
  // bobbin thread: winding → slit under the tension spring → up through the plate hole → underside of the last stitch
  const bob = [[HOOK.cx + (BOBBIN.r - .0013) * Math.cos(SPRING_A + .7), (BOBBIN.y0 + BOBBIN.y1) / 2 + .0008, HOOK.cz + (BOBBIN.r - .0013) * Math.sin(SPRING_A + .7)],
    [HOOK.cx + (CASE.r + .0005) * Math.cos(SPRING_A), CASE.y1 - .0012, HOOK.cz + (CASE.r + .0005) * Math.sin(SPRING_A)],
    [HOOK.cx + (CASE.r + .0012) * Math.cos(SPRING_A + .25), CASE.y1 + .0012, HOOK.cz + (CASE.r + .0012) * Math.sin(SPRING_A + .25)],
    [X0 + .0004, BED_Y - .0026, -.0009], [X0 + .0002, BOT - .0002, -.0006]];
  if (stage === 'tighten' && fast <= .5) { const u = sm((phi - K.PH.release) / (K.PH.done - K.PH.release)); bob.push(lerp3(bEnd(last), bEnd(k), u)); }
  else bob.push(bEnd(last));
  return {far, near, bob, stage, last};
}

function clean(pts) { const out = [pts[0]]; for (const p of pts.slice(1)) if (dist(p, out.at(-1)) > 2e-6) out.push(p); return out; }
function tube(pts, segs, r) {
  const c = new T.CatmullRomCurve3(clean(pts).map(p => new T.Vector3(...p)), false, 'centripetal');
  return new T.TubeGeometry(c, segs, r, 6, false);
}
function merged(build) {
  const pos = [], nor = [], idx = [], ends = [0]; let base = 0;
  for (let j = 1; j <= MAX_STITCH; j++) {
    const g = tube(build(j), 22, THREAD.r);
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    for (const i of g.index.array) idx.push(i + base);
    base += g.attributes.position.count; ends.push(idx.length); g.dispose();
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  g.computeBoundingSphere(); g.boundingSphere.radius = 10;   // drawRange changes: never frustum-cull the seam
  return {g, ends};
}
export function buildThreads(scene, fabricGroup) {
  const upperM = new T.MeshStandardMaterial({color: THREAD.upper, roughness: .5, metalness: 0, emissive: THREAD.upper, emissiveIntensity: .18});
  const bobbinM = new T.MeshStandardMaterial({color: THREAD.bobbin, roughness: .5, metalness: 0, emissive: THREAD.bobbin, emissiveIntensity: .18});
  const su = merged(stitchUpper), sb = merged(stitchBobbin);
  const seamU = new T.Mesh(su.g, upperM), seamB = new T.Mesh(sb.g, bobbinM); seamU.frustumCulled = seamB.frustumCulled = false;
  fabricGroup.add(seamU, seamB);
  const far = new T.Mesh(new T.BufferGeometry(), upperM), near = new T.Mesh(new T.BufferGeometry(), upperM), bob = new T.Mesh(new T.BufferGeometry(), bobbinM);
  for (const m of [far, near, bob]) { m.frustumCulled = false; scene.add(m); }
  return {
    upperM, bobbinM, seamU, seamB,
    update(S, {fast = 0, rFar = THREAD.r, rNear = THREAD.r, live = 1, glowU = .18, glowB = .18} = {}) {
      const done = Math.max(0, Math.min(MAX_STITCH, K.doneCount(S)));
      su.g.setDrawRange(0, su.ends[done]); sb.g.setDrawRange(0, sb.ends[done]);
      upperM.emissiveIntensity = glowU; bobbinM.emissiveIntensity = glowB;
      const vis = live > .5; far.visible = near.visible = bob.visible = vis;
      if (!vis) return null;
      const p = threadPaths(S, fast);
      far.geometry.dispose(); far.geometry = tube(p.far, 220, rFar);
      near.geometry.dispose(); near.geometry = tube(p.near, p.stage === 'hook' || p.stage === 'tighten' ? 360 : 90, rNear);
      bob.geometry.dispose(); bob.geometry = tube(p.bob, 80, rNear);
      return p;
    },
  };
}
