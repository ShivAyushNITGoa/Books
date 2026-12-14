/**
 * WORLD exhibit — a giant walk-through petrol-nozzle training exhibit on the
 * forecourt plinth: cutaway tank + filler neck (fuel rises around the tip),
 * the nozzle with its outlet, sensing passage and Venturi constriction, and
 * the handle mechanism (diaphragm, spring, trigger, valve). The camera's
 * continuous journey travels the real openings — top-near quadrants removed,
 * red cut edges — so every narrated part is shown, not implied.
 *
 * Nozzle local frame: origin at the tip on the axis, +x toward the butt,
 * +y up, +z south (the open cut faces up-south, toward the camera rail).
 */
import {
  T, mat, fresh, emissive, box, cyl, ball, at, rod, arcBand, canvasTex, sign, haloSprite, decal, M,
} from './kit.js';
import {T as TIMES} from '../direction/timing.js';

const CUT = emissive(0xff4433, 1.5);
const CHEV_UP = new T.Vector3(0, 1, 0);

function arcBandX(rOut, rIn, a0, a1, depth, material) {
  return arcBand(rOut, rIn, a0, a1, depth, material, 'x');
}

/** Small machined-part decals: brand plate + caution triangle. */
function brandTex() {
  return canvasTex('brand-plate', 256, 64, (g, W, H) => {
    g.fillStyle = '#171a1f'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#9fb4c8'; g.lineWidth = 4; g.strokeRect(4, 4, W - 8, H - 8);
    g.fillStyle = '#e8eef7'; g.font = 'bold 30px Caption, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('FLOWLINE 200', W / 2, H / 2 - 9);
    g.fillStyle = '#8fd0ff'; g.font = '16px sans-serif';
    g.fillText('MECHANICAL SHUTOFF', W / 2, H / 2 + 17);
  });
}
function cautionTex() {
  return canvasTex('caution-tri', 128, 116, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#e8c21a';
    g.beginPath(); g.moveTo(W / 2, 8); g.lineTo(W - 8, H - 8); g.lineTo(8, H - 8); g.closePath(); g.fill();
    g.strokeStyle = '#14161a'; g.lineWidth = 7; g.stroke();
    g.fillStyle = '#14161a'; g.font = 'bold 62px sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('!', W / 2, H * 0.66);
  });
}

/** Hazard stripe, floor inlay and NFPA diamond for the plinth faces. */
function hazardTex() {
  return canvasTex('hazard-stripe', 512, 32, (g, W, H) => {
    g.fillStyle = '#14161a'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#d8b23c';
    for (let x = -H; x < W + H; x += 32) {
      g.beginPath(); g.moveTo(x, H); g.lineTo(x + H, 0); g.lineTo(x + H + 16, 0); g.lineTo(x + 16, H);
      g.closePath(); g.fill();
    }
  });
}
function inlayTex() {
  return canvasTex('plinth-inlay', 512, 96, (g, W, H) => {
    g.fillStyle = '#1b2029'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#8fd0ff'; g.lineWidth = 6; g.strokeRect(6, 6, W - 12, H - 12);
    g.fillStyle = '#e8eef7'; g.font = 'bold 40px Caption, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('◀  FUEL FLOW  ·  SCALE 8:1', W / 2, H / 2);
  });
}
function hazardDiamondTex() {
  return canvasTex('hazard-diamond', 160, 160, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const c = W / 2, q = W * 0.24;
    const quad = (dx, dy, color, label, fg) => {
      g.fillStyle = color;
      g.beginPath(); g.moveTo(c, c); g.lineTo(c + dx * q, c); g.lineTo(c, c + dy * q); g.closePath(); g.fill();
      g.fillStyle = fg; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(label, c + dx * q * 0.45, c + dy * q * 0.45);
    };
    quad(-1, -1, '#2f6db3', '3', '#fff');   // health
    quad(1, -1, '#e8c21a', '0', '#14161a'); // flammability
    quad(-1, 1, '#d92b2b', '0', '#fff');    // instability
    quad(1, 1, '#e8eef7', '', '#14161a');
    g.strokeStyle = '#14161a'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(c, 4); g.lineTo(W - 4, c); g.lineTo(c, H - 4); g.lineTo(4, c); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(c, 4); g.lineTo(c, H - 4); g.moveTo(4, c); g.lineTo(W - 4, c); g.stroke();
  });
}

/** Supply-post meter face. */
function meterTex() {
  return canvasTex('meter-face', 192, 76, (g, W, H) => {
    g.fillStyle = '#06110d'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#1d5c3a'; g.lineWidth = 5; g.strokeRect(5, 5, W - 10, H - 10);
    g.fillStyle = '#74ff9e'; g.font = 'bold 40px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('42.70 L', W / 2, H / 2);
  });
}

/** Fuel scale for the tank's inner north wall. */
function fuelScaleTex() {
  return canvasTex('fuel-scale', 256, 256, (g, W, H) => {
    g.fillStyle = '#8d99a6'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#14161a'; g.fillStyle = '#14161a';
    g.textAlign = 'right'; g.textBaseline = 'middle';
    for (let i = 0; i <= 10; i++) {
      const y = H - 16 - (i / 10) * (H - 32);
      const major = i % 2 === 0;
      g.lineWidth = major ? 5 : 3;
      g.beginPath(); g.moveTo(W - 14, y); g.lineTo(W - 14 - (major ? 44 : 24), y); g.stroke();
      if (major && i > 0) {
        g.font = 'bold 26px monospace';
        g.fillText(String(i * 4), W - 66, y);
      }
    }
    g.font = 'bold 22px Caption, sans-serif'; g.textAlign = 'left';
    g.fillText('LITRES', 16, 26);
    g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
  });
}

function helixCurve(x0, x1, radius, turns) {
  const pts = [];
  const n = Math.max(32, turns * 12);
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = u * turns * Math.PI * 2;
    pts.push(new T.Vector3(x0 + (x1 - x0) * u, Math.cos(a) * radius, Math.sin(a) * radius));
  }
  return new T.CatmullRomCurve3(pts);
}

function buildNozzle(items) {
  const g = new T.Group();
  const shellM = M.gunmetal;            // dark gunmetal: hero silhouette (rebuild)
  const steel = mat(0x7d8894, 0.4, 0.8);
  const dark = mat(0x1a1c20, 0.85);

  // outer shell: 270° band, missing the up-south quadrant (φ 0..π/2)
  const shell = arcBandX(0.55, 0.40, Math.PI / 2, Math.PI * 2, 9.5, shellM);
  g.add(shell);
  // full inner bore (the fuel channel the cut window looks into)
  const bore = cyl(0.40, 0.40, 9.5, fresh({color: 0x232830, roughness: 0.6, side: T.DoubleSide}), 24);
  bore.rotation.z = -Math.PI / 2; bore.position.x = 4.75;
  g.add(bore);
  // red cut edges along the two rims of the window
  g.add(at(box(9.5, 0.055, 0.055, CUT), 4.75, 0.55, 0));
  g.add(at(box(9.5, 0.055, 0.055, CUT), 4.75, 0, 0.55));

  // weld seams around the spout + brand/caution decals on the lower south face
  const seamM = mat(0x8f959e, 0.4, 0.85);
  for (const sx of [6.0, 8.6]) {
    const seam = new T.Mesh(new T.TorusGeometry(0.555, 0.018, 6, 30), seamM);
    seam.rotation.y = Math.PI / 2; seam.position.x = sx;
    g.add(seam);
  }
  const brand = new T.Mesh(new T.PlaneGeometry(1.2, 0.3), fresh({
    map: brandTex(), roughness: 0.6,
  }));
  brand.position.set(7.9, -0.11, 0.578);   // proud of the red band (rebuild)
  g.add(brand);
  const caution = new T.Mesh(new T.PlaneGeometry(0.5, 0.45), fresh({
    map: cautionTex(), roughness: 0.6,
  }));
  caution.position.set(5.6, -0.31, 0.53);  // proud of the red band (rebuild)
  g.add(caution);

  // ── machined furniture: segment collars, stiffener ribs, brand paint ──
  for (const cx of [1.4, 3.8, 6.4]) {
    const collar = arcBandX(0.63, 0.545, Math.PI / 2, Math.PI * 2, 0.16, M.steelDark);
    collar.position.x = cx;
    g.add(collar);
  }
  // painted brand band — spans mid-body so venturi/air/tip frames all carry colour
  const redBand = arcBandX(0.568, 0.545, Math.PI / 2, Math.PI * 2, 6.1, M.paintRedDeep);
  redBand.position.x = 3.0;
  g.add(redBand);
  // black scuff band right behind the tip: contrast anchor for the closeups
  const scuff = arcBandX(0.566, 0.545, Math.PI / 2, Math.PI * 2, 0.9, M.rubber);
  scuff.position.x = 1.7;
  g.add(scuff);
  // longitudinal ribs on the closed quadrants (never across the cut window)
  for (const phi of [Math.PI, Math.PI * 3 / 4, Math.PI * 5 / 4, Math.PI * 3 / 2]) {
    const rib = box(9.5, 0.05, 0.13, M.steelDark, 4.75,
      Math.sin(phi) * 0.565, Math.cos(phi) * 0.565);
    rib.rotation.x = Math.PI / 2 - phi;
    g.add(rib);
  }
  // tube→handle transition cone (painted, joins the spout to the grip body)
  const transition = cyl(0.75, 0.55, 0.9, M.paintRedDeep, 24);
  transition.rotation.z = -Math.PI / 2;
  transition.position.x = 9.95;
  g.add(transition);

  // tip face: ring with the big outlet bore
  const face = new T.Shape();
  face.absarc(0, 0, 0.55, 0, Math.PI * 2, false);
  const boreHole = new T.Path();
  boreHole.absarc(0, 0, 0.40, 0, Math.PI * 2, true);
  face.holes.push(boreHole);
  const faceGeo = new T.ExtrudeGeometry(face, {depth: 0.07, bevelEnabled: false, curveSegments: 24});
  faceGeo.rotateY(Math.PI / 2);
  const faceMesh = new T.Mesh(faceGeo, shellM);
  faceMesh.position.x = -0.07;
  faceMesh.castShadow = faceMesh.receiveShadow = true;
  g.add(faceMesh);
  // chrome mouth lip + underside latch hook (classic spout furniture)
  const lipRing = new T.Mesh(new T.TorusGeometry(0.55, 0.05, 8, 36), M.chrome);
  lipRing.rotation.y = Math.PI / 2;
  lipRing.position.x = 0.01;
  g.add(lipRing);
  g.add(at(box(0.34, 0.16, 0.14, dark, 0.5, -0.58, 0)));
  const hookBump = ball(0.07, M.chrome, 10);
  hookBump.position.set(0.32, -0.62, 0);
  g.add(hookBump);
  // dark outlet throat
  const throat = cyl(0.40, 0.36, 0.5, fresh({color: 0x0a0c10, roughness: 0.9, side: T.DoubleSide}), 24);
  throat.rotation.z = -Math.PI / 2; throat.position.x = 0.18;
  g.add(throat);

  // the tiny sensing hole in the wall near the tip (the film's hero detail)
  const holeDir = new T.Vector3(0, -0.383, 0.282).normalize();
  const holeRing = cyl(0.1, 0.1, 0.16, dark, 14);
  holeRing.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), holeDir);
  holeRing.position.set(0.35, holeDir.y * 0.475, holeDir.z * 0.475);
  g.add(holeRing);
  const holeCore = cyl(0.065, 0.065, 0.18, fresh({color: 0x05070a, roughness: 1}), 12);
  holeCore.quaternion.copy(holeRing.quaternion);
  holeCore.position.copy(holeRing.position);
  g.add(holeCore);
  const halo = haloSprite(0x4fd8ff, 0.55);
  halo.position.set(0.35, holeDir.y * 0.6, holeDir.z * 0.6);
  g.add(halo);
  items.halo = halo;
  // white puff for the instant the airflow is BLOCKED by the fuel — placed
  // SOUTH of the foam disc (z6.5) so it is never occluded by it
  const puff = haloSprite(0xffffff, 0.5);
  puff.position.set(0.35, holeDir.y * 0.64, 0.56);
  puff.renderOrder = 10;
  puff.visible = false;
  g.add(puff);
  items.puff = puff;

  // outlet pulse: a ring blooms off the tip when the narration says 'main opening'
  const outletPulse = new T.Mesh(new T.TorusGeometry(0.58, 0.035, 8, 30), fresh({
    color: 0x4fd8ff, emissive: 0x4fd8ff, emissiveIntensity: 2.4, transparent: true, opacity: 0,
  }));
  outletPulse.rotation.y = Math.PI / 2;
  outletPulse.position.x = -0.06;
  g.add(outletPulse);
  items.outletPulse = outletPulse;

  // Venturi constriction mid-spout (flow runs butt → tip, i.e. +x → −x)
  const throatCone = cyl(0.17, 0.40, 0.6, steel, 20);
  throatCone.rotation.z = -Math.PI / 2; throatCone.position.x = 6.3;
  const flareCone = cyl(0.40, 0.17, 0.6, steel, 20);
  flareCone.rotation.z = -Math.PI / 2; flareCone.position.x = 6.9;
  g.add(throatCone, flareCone);
  const ventRing = new T.Mesh(new T.TorusGeometry(0.41, 0.03, 8, 26), emissive(0x4fd8ff, 0.9));
  ventRing.rotation.y = Math.PI / 2; ventRing.position.x = 6.6;
  g.add(ventRing);
  items.ventRing = ventRing;
  // low-pressure squeeze rings pinch inward while the region is narrated
  items.squeeze = [];
  for (const sx of [6.42, 6.78]) {
    const ring = new T.Mesh(new T.TorusGeometry(0.43, 0.028, 8, 26), emissive(0x3f7dff, 1.7));
    ring.rotation.y = Math.PI / 2;
    ring.position.x = sx;
    ring.visible = false;
    g.add(ring);
    items.squeeze.push(ring);
  }
  // speed lines: streaks that stretch as they whip through the throat
  items.speed = [];
  const speedM = emissive(0x7ff0ff, 1.8);
  for (let i = 0; i < 6; i++) {
    const sl = box(0.8, 0.045, 0.045, speedM);
    sl.visible = false;
    g.add(sl);
    items.speed.push(sl);
  }

  // sensing passage: glass tube from the hole back to the handle chamber
  // Radius ~0.60: the tube must ride PROUD of the shell (r 0.55) or the hero
  // passage is buried in the wall — pass-5 fix.
  const sensePts = [
    [0.35, -0.50, 0.37], [1.6, -0.52, 0.31], [4.5, -0.52, 0.31],
    [7.5, -0.52, 0.31], [9.6, -0.45, 0.31], [10.6, -0.2, 0.22], [11.12, -0.02, 0.12],
  ].map(p => new T.Vector3(...p));
  const senseCurve = new T.CatmullRomCurve3(sensePts);
  const senseTube = new T.Mesh(
    new T.TubeGeometry(senseCurve, 60, 0.07, 10),
    fresh({color: 0xdfeef7, roughness: 0.2, transparent: true, opacity: 0.55, emissive: 0x8fd8ff, emissiveIntensity: 0.12}),
  );
  g.add(senseTube);
  items.senseTube = senseTube;
  const senseCore = new T.Mesh(
    new T.TubeGeometry(senseCurve, 60, 0.03, 8),
    emissive(0x8fd8ff, 0.4),
  );
  g.add(senseCore);
  items.senseCore = senseCore;
  items.senseCurve = senseCurve;
  // glass stub bridging the wall hole out to the external tube
  g.add(rod([0.38, -0.35, 0.28], [0.35, -0.50, 0.37], 0.05,
    fresh({color: 0xdfeef7, roughness: 0.2, transparent: true, opacity: 0.6})));
  // chevrons race down the passage while the air is drawn (hole → handle)
  items.airChevrons = [];
  const chevM = emissive(0x9ff2ff, 2.2);
  for (let i = 0; i < 5; i++) {
    const chev = new T.Mesh(new T.ConeGeometry(0.05, 0.17, 8), chevM);
    chev.visible = false;
    g.add(chev);
    items.airChevrons.push(chev);
  }
  // one bright traveller: sweeps the passage on 'sensing passage', races it
  // again as the pressure wave at t=54.12
  const sweep = ball(0.09, emissive(0xeaffff, 2.8));
  sweep.visible = false;
  g.add(sweep);
  items.sweep = sweep;

  // fuel flow segments inside the bore
  const flowM = emissive(0x59e6ff, 2.0);
  items.flow = [];
  for (let i = 0; i < 10; i++) {
    const seg = cyl(0.33, 0.33, 0.14, flowM, 16);
    seg.rotation.z = -Math.PI / 2;
    seg.position.x = 14 - i * 1.4;
    g.add(seg);
    items.flow.push(seg);
  }

  // fuel inlet stub at the butt (glows while fuel flows)
  const stubM = fresh({color: 0x123a4a, emissive: 0x0e5f7a, emissiveIntensity: 0.9});
  const stub = cyl(0.3, 0.3, 0.4, stubM, 16);
  stub.rotation.z = -Math.PI / 2; stub.position.x = 14.8;
  g.add(stub);
  items.stubMat = stubM;

  /* ---------------- handle: cutaway shell + mechanism ---------------- */
  const handle = new T.Group();
  const hShell = M.paintRedDeep;         // painted grip body (redesign)
  handle.add(at(box(4.3, 2.0, 0.18, hShell), 12.45, 0.1, -0.91));            // north wall
  handle.add(at(box(4.3, 0.18, 2.0, hShell), 12.45, 1.01, 0));               // top
  handle.add(at(box(4.3, 0.18, 2.0, hShell), 12.45, -0.81, 0));              // bottom
  handle.add(at(box(0.18, 2.0, 2.0, hShell), 14.51, 0.1, 0));                // butt end
  // west face around the spout entry
  handle.add(at(box(0.18, 0.55, 2.0, hShell), 10.39, 0.83, 0));
  handle.add(at(box(0.18, 0.35, 2.0, hShell), 10.39, -0.73, 0));
  handle.add(at(box(0.18, 1.65, 0.45, hShell), 10.39, 0.1, -0.77));
  handle.add(at(box(0.18, 1.65, 0.45, hShell), 10.39, 0.1, 0.77));
  // red cut edges around the open south face
  handle.add(at(box(4.3, 0.06, 0.06, CUT), 12.45, 0.92, 0.99));
  handle.add(at(box(4.3, 0.06, 0.06, CUT), 12.45, -0.72, 0.99));
  handle.add(at(box(0.06, 1.64, 0.06, CUT), 10.39, 0.1, 0.99));
  handle.add(at(box(0.06, 1.64, 0.06, CUT), 14.51, 0.1, 0.99));
  // bolt heads along the horizontal cut rims
  const hbM = mat(0x1a1c20, 0.6, 0.7);
  for (let hx = 10.6; hx <= 14.3; hx += 0.55) {
    for (const hy of [0.92, -0.72]) {
      const hb = cyl(0.04, 0.04, 0.09, hbM, 8);
      hb.rotation.x = Math.PI / 2;
      hb.position.set(hx, hy, 1.02);
      handle.add(hb);
    }
  }
  // back wall + screws (the shell is a machined part)
  handle.add(at(box(4.0, 1.7, 0.04, fresh({color: 0x141c26, roughness: 0.15, metalness: 0.5, transparent: true, opacity: 0.55, depthWrite: false})), 12.45, 0.1, -0.8));
  // machined faceplate behind the mechanism: panel lines + rivet rows
  handle.add(at(box(3.7, 1.4, 0.05, M.steelDark), 12.45, 0.1, -0.74));
  for (let rx = 10.75; rx <= 14.15; rx += 0.48) {
    for (const ry of [0.68, -0.48]) {
      const riv = cyl(0.03, 0.03, 0.05, M.chrome, 8);
      riv.rotation.x = Math.PI / 2;
      riv.position.set(rx, ry, -0.7);
      handle.add(riv);
    }
  }
  handle.add(at(box(3.7, 0.04, 0.05, M.chrome), 12.45, 0.1, -0.7));
  for (const [sx, sy] of [[10.7, 0.75], [14.2, 0.75], [10.7, -0.55], [14.2, -0.55]]) {
    const screw = cyl(0.05, 0.05, 0.04, M.brass, 10);
    screw.rotation.x = Math.PI / 2; screw.position.set(sx, sy, -0.78);
    handle.add(screw);
  }

  // diaphragm chamber
  const chamberRing = new T.Mesh(new T.TorusGeometry(0.55, 0.07, 10, 28), steel);
  chamberRing.rotation.y = Math.PI / 2; chamberRing.position.x = 11.2;
  handle.add(chamberRing);
  const diaGroup = new T.Group();
  diaGroup.position.x = 11.2;
  const dia = cyl(0.53, 0.53, 0.06, fresh({color: 0x1d2024, roughness: 0.85}), 26);
  dia.rotation.z = -Math.PI / 2;
  diaGroup.add(dia);
  diaGroup.add(at(cyl(0.16, 0.16, 0.1, steel, 14), 0, 0, 0));
  const diaRod = cyl(0.05, 0.05, 0.7, steel, 10);
  diaRod.rotation.z = -Math.PI / 2; diaRod.position.x = 0.35;
  diaGroup.add(diaRod);
  handle.add(diaGroup);
  items.diaphragm = diaGroup;

  // spring (pivot at its west seat so compression reads)
  const springGroup = new T.Group();
  springGroup.position.x = 11.95;
  const spring = new T.Mesh(
    new T.TubeGeometry(helixCurve(0, 1.1, 0.28, 7), 120, 0.05, 8),
    fresh({color: 0xff5c5c, roughness: 0.4, metalness: 0.6}),
  );
  springGroup.add(spring);
  handle.add(springGroup);
  items.springGroup = springGroup;
  handle.add(at(cyl(0.34, 0.34, 0.05, steel, 16), 11.95, 0, 0));   // spring seat west
  const seatE = cyl(0.34, 0.34, 0.05, steel, 16);
  seatE.rotation.z = -Math.PI / 2; seatE.position.x = 13.1;
  handle.add(seatE);

  // latch + trigger on a pivot
  const latchGroup = new T.Group();
  latchGroup.position.set(13.1, -0.3, 0);
  latchGroup.add(at(box(0.7, 0.16, 0.4, steel), -0.1, 0, 0));
  latchGroup.add(at(ball(0.12, steel), -0.45, 0, 0));
  handle.add(latchGroup);
  items.latch = latchGroup;
  const triggerGroup = new T.Group();
  triggerGroup.position.set(13.35, -0.7, 0);
  triggerGroup.add(at(box(0.16, 0.6, 0.34, mat(0x3c434c, 0.6)), 0, -0.3, 0));
  // grip ridges on the trigger face
  for (const gy of [-0.16, -0.3, -0.44]) {
    triggerGroup.add(at(box(0.17, 0.03, 0.35, mat(0x2c3036, 0.55)), 0, gy, 0));
  }
  handle.add(triggerGroup);
  items.trigger = triggerGroup;
  const guard = new T.Mesh(new T.TorusGeometry(0.44, 0.05, 8, 20, Math.PI), dark);
  guard.position.set(13.35, -1.0, 0); guard.rotation.z = Math.PI;
  handle.add(guard);
  for (const pz of [0.18, -0.18]) {
    const pin = cyl(0.035, 0.035, 0.5, mat(0x8f959e, 0.3, 0.85), 8);
    pin.rotation.x = Math.PI / 2; pin.position.set(13.35, -0.7, pz);
    handle.add(pin);
  }

  // inlet valve: seat ring + poppet (snaps shut on the click)
  const seat = new T.Mesh(new T.TorusGeometry(0.21, 0.05, 8, 24), dark);
  seat.rotation.y = Math.PI / 2; seat.position.x = 14.1;
  handle.add(seat);
  const poppetGroup = new T.Group();
  const poppet = cyl(0.19, 0.19, 0.08, fresh({color: 0xd8b23c, roughness: 0.4, metalness: 0.7}), 18);
  poppet.rotation.z = -Math.PI / 2;
  poppetGroup.add(poppet);
  const stem = cyl(0.05, 0.05, 0.5, steel, 8);
  stem.rotation.z = -Math.PI / 2; stem.position.x = 0.25;
  poppetGroup.add(stem);
  poppetGroup.position.x = 14.23;
  handle.add(poppetGroup);
  items.poppet = poppetGroup;

  g.add(handle);
  items.handle = handle;
  return g;
}

function buildTankNeck(items) {
  const g = new T.Group();
  const wallM = M.steelVDark;           // dark brushed tank plate (rebuild: tip-zone contrast)
  const innerM = mat(0x3c434c, 0.7, 0.4);
  // tank box: west/north/east walls + floor, south side open (cutaway)
  g.add(at(box(0.25, 4.1, 5.0, wallM), 4.62, 2.95, 6.0));
  g.add(at(box(5.0, 4.1, 0.25, wallM), 7.0, 2.95, 3.62));
  g.add(at(box(0.25, 4.1, 5.0, wallM), 9.38, 2.95, 6.0));
  g.add(at(box(5.0, 0.25, 5.0, innerM), 7.0, 1.02, 6.0));
  // top strips around the neck opening (x 6..8, z 5..7)
  g.add(at(box(1.4, 0.25, 5.0, wallM), 5.2, 4.88, 6.0));
  g.add(at(box(1.4, 0.25, 5.0, wallM), 8.8, 4.88, 6.0));
  g.add(at(box(2.0, 0.25, 1.5, wallM), 7.0, 4.88, 4.25));
  g.add(at(box(2.0, 0.25, 1.5, wallM), 7.0, 4.88, 7.75));
  // red cut edges along the open south rim
  g.add(at(box(5.0, 0.07, 0.07, CUT), 7.0, 5.0, 8.45));
  g.add(at(box(0.07, 4.1, 0.07, CUT), 4.62, 2.95, 8.45));
  g.add(at(box(0.07, 4.1, 0.07, CUT), 9.38, 2.95, 8.45));
  // bolt heads along the cut rims (machined section, not a torn box)
  const boltM = mat(0x1a1c20, 0.6, 0.7);
  for (let bx = 5.0; bx <= 9.0; bx += 0.55) g.add(at(cyl(0.045, 0.045, 0.1, boltM, 8), bx, 5.04, 8.45));
  for (const wx of [4.62, 9.38]) for (let by = 1.3; by <= 4.7; by += 0.55) {
    const b = cyl(0.045, 0.045, 0.1, boltM, 8);
    b.rotation.x = Math.PI / 2;
    b.position.set(wx, by, 8.47);
    g.add(b);
  }
  // litre scale painted on the north wall — the camera reads it over the fuel
  const scale = new T.Mesh(new T.PlaneGeometry(3.4, 3.4), fresh({
    map: fuelScaleTex(), roughness: 0.8,
  }));
  scale.position.set(7.0, 3.0, 3.79);
  g.add(scale);
  // filler neck: north half only, south half open
  const neck = arcBand(1.0, 0.85, Math.PI / 2, Math.PI * 1.5, 2.3, wallM, 'y');
  neck.position.set(7.0, 5.0, 6.0);
  g.add(neck);
  g.add(at(box(0.06, 2.3, 0.06, CUT), 8.0, 6.15, 6.0));
  g.add(at(box(0.06, 2.3, 0.06, CUT), 6.0, 6.15, 6.0));
  // neck rim ring (top lip)
  const lip = new T.Mesh(new T.TorusGeometry(0.925, 0.07, 8, 30, Math.PI), wallM);
  lip.rotation.x = Math.PI / 2; lip.rotation.z = 0;
  lip.position.set(7.0, 7.3, 6.0);
  g.add(lip);

  // ── structure & identity: corner posts, flanges, skirt, painted band ──
  for (const [px, pz] of [[4.62, 3.62], [9.38, 3.62]]) {
    g.add(at(box(0.3, 4.2, 0.3, M.steelDark), px, 2.95, pz));   // north corners
  }
  g.add(at(box(5.5, 0.14, 0.4, M.steelDark), 7.0, 5.06, 3.62)); // north flange
  g.add(at(box(0.4, 0.14, 5.4, M.steelDark), 4.62, 5.06, 6.0)); // west flange
  g.add(at(box(0.4, 0.14, 5.4, M.steelDark), 9.38, 5.06, 6.0)); // east flange
  g.add(at(box(5.4, 0.24, 5.4, M.steelDark), 7.0, 0.98, 6.0));  // base skirt
  // painted identity band (reads on the SW approach and the return)
  g.add(at(box(0.05, 0.55, 4.9, M.paintRedDeep), 4.47, 4.3, 6.0));
  g.add(at(box(4.9, 0.55, 0.05, M.paintRedDeep), 7.0, 4.3, 3.47));
  g.add(at(box(0.05, 0.55, 4.9, M.paintRedDeep), 9.53, 4.3, 6.0));
  const tankPlaque = new T.Mesh(new T.PlaneGeometry(1.9, 0.7), fresh({
    map: canvasTex('tank-plaque', 384, 140, (c, w, h) => {
      c.fillStyle = '#8e2721'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#e8e0cd'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16);
      c.fillStyle = '#f4f1e8'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '900 52px system-ui, sans-serif';
      c.fillText('UNLEADED', w / 2, h * 0.38);
      c.font = '700 32px system-ui, sans-serif';
      c.fillText('TANK · 30:1 SCALE', w / 2, h * 0.75);
    }), roughness: 0.6,
  }));
  tankPlaque.position.set(4.44, 3.3, 6.4);
  tankPlaque.rotation.y = -Math.PI / 2;
  g.add(tankPlaque);
  // open filler lid on a hinge + hanging chain (the cap the nozzle dives past)
  const lid = cyl(0.52, 0.52, 0.07, M.chrome, 24);
  lid.position.set(7.0, 7.62, 4.85);
  lid.rotation.x = 1.15;
  g.add(lid);
  g.add(rod([7.0, 7.3, 5.35], [7.0, 7.55, 5.02], 0.04, M.steelDark));
  for (let i = 0; i < 5; i++) {
    const link = new T.Mesh(new T.TorusGeometry(0.05, 0.014, 6, 12), M.chrome);
    link.position.set(7.38, 7.3 - i * 0.09, 5.12 + i * 0.025);
    link.rotation.y = i * 0.9;
    g.add(link);
  }

  // fuel body inside the tank: rises to cover the sensing hole (t≈48)
  const fuelM = fresh({
    color: 0xd9a441, emissive: 0x7a5a14, emissiveIntensity: 0.45,
    transparent: true, opacity: 0.88, roughness: 0.14, metalness: 0.18,
  });
  // h=4.6 so the surface PHYSICALLY reaches the sensing hole at y5.35 when
  // riser=1 (narration: 'fuel rises high enough to cover that tiny opening')
  const fuel = box(4.4, 4.6, 4.4, fuelM, 0, 0, 0);
  fuel.geometry.translate(0, 2.3, 0);
  fuel.position.set(7.0, 0.98, 6.0);
  fuel.castShadow = false;
  g.add(fuel);
  items.fuel = fuel;
  const surface = new T.Mesh(new T.PlaneGeometry(4.3, 4.3), fresh({
    color: 0xf2c14e, emissive: 0xa87a1a, emissiveIntensity: 0.7, roughness: 0.25,
  }));
  surface.rotation.x = -Math.PI / 2;
  surface.position.set(7.0, 4.85, 6.0);
  surface.visible = false;
  g.add(surface);
  items.surface = surface;
  const ripple = new T.Mesh(new T.TorusGeometry(0.5, 0.04, 8, 26), emissive(0x9ff0ff, 1.4));
  ripple.rotation.x = Math.PI / 2;
  ripple.position.set(7.4, 4.86, 6.15);
  ripple.visible = false;
  g.add(ripple);
  items.ripple = ripple;
  // foam ring that forms around the sensing hole as the surface covers it
  const foam = new T.Mesh(new T.CircleGeometry(0.34, 24), fresh({
    color: 0xffffff, emissive: 0xcfe8ff, emissiveIntensity: 0.9,
    transparent: true, opacity: 0, roughness: 0.6,
  }));
  foam.position.set(7.55, 5.35, 6.5);
  foam.visible = false;
  g.add(foam);
  items.foam = foam;
  // fuel-level gauge on the inner north wall (reads during the rise)
  const gauge = sign(0.62, 2.1, function gaugeArt(g2, W, H) {
    g2.fillStyle = 'rgba(16,18,22,0.94)';
    g2.fillRect(0, 0, W, H);
    g2.strokeStyle = '#e8e8e8';
    g2.lineWidth = 6;
    g2.beginPath(); g2.moveTo(W * 0.74, H * 0.07); g2.lineTo(W * 0.74, H * 0.93); g2.stroke();
    g2.fillStyle = '#ffd97a';
    g2.font = 'bold 46px system-ui, sans-serif';
    g2.textAlign = 'right';
    for (const [txt, fy] of [['F', 0.12], ['3/4', 0.35], ['1/2', 0.57], ['1/4', 0.78], ['E', 0.95]]) {
      g2.fillText(txt, W * 0.6, H * fy + 15);
      g2.beginPath(); g2.moveTo(W * 0.66, H * fy); g2.lineTo(W * 0.82, H * fy); g2.stroke();
    }
  });
  gauge.position.set(4.9, 3.9, 3.74);
  g.add(gauge);
  return g;
}

function buildPlinth(scene, items) {
  const g = new T.Group();
  const deck = M.deckDark;              // darker poured deck (rebuild: tip-zone contrast)
  g.add(at(box(23, 0.9, 8, deck), 15.5, 0.45, 6));
  g.add(at(box(23.2, 0.1, 8.2, M.deckDark), 15.5, 0.9, 6));
  g.add(at(box(23, 0.07, 0.35, mat(0xd8b23c, 0.7)), 15.5, 0.94, 9.8));
  // brushed trim along the deck edges + hazard stripe along the base
  const trimM = mat(0x9aa6b4, 0.3, 0.9);
  g.add(at(box(23.34, 0.05, 0.14, trimM), 15.5, 0.965, 10.07));
  g.add(at(box(23.34, 0.05, 0.14, trimM), 15.5, 0.965, 1.93));
  g.add(at(box(0.14, 0.05, 8.3, trimM), 3.94, 0.965, 6));
  g.add(at(box(0.14, 0.05, 8.3, trimM), 27.06, 0.965, 6));
  const hazard = new T.Mesh(new T.PlaneGeometry(23, 0.3), fresh({
    map: hazardTex(), roughness: 0.8,
  }));
  hazard.position.set(15.5, 0.42, 10.02);
  g.add(hazard);
  // floor inlay under the butt end: flow arrow + scale line
  const inlay = new T.Mesh(new T.PlaneGeometry(5.2, 0.95), fresh({
    map: inlayTex(), roughness: 0.7,
  }));
  inlay.rotation.x = -Math.PI / 2;
  inlay.position.set(17.5, 0.958, 9.1);
  g.add(inlay);
  // hazard diamond on the plinth face
  const diamond = new T.Mesh(new T.PlaneGeometry(0.66, 0.66), fresh({
    map: hazardDiamondTex(), roughness: 0.7,
  }));
  diamond.rotation.z = Math.PI / 4;
  diamond.position.set(24.6, 0.5, 10.03);
  g.add(diamond);
  // contact AO pools around the plinth base (grounded, not sticker-floating)
  const aoDraw = (g, W, H) => {
    const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.1,
      W / 2, H / 2, Math.min(W, H) * 0.5);
    gr.addColorStop(0, 'rgba(8,10,14,0.5)');
    gr.addColorStop(0.6, 'rgba(8,10,14,0.22)');
    gr.addColorStop(1, 'rgba(8,10,14,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  };
  for (const [k, w, h, x, z] of [
    ['ao-pl-s', 24, 1.6, 15.5, 10.85], ['ao-pl-n', 24, 1.6, 15.5, 1.15],
    ['ao-pl-w', 1.6, 9.6, 3.2, 6], ['ao-pl-e', 1.6, 9.6, 27.9, 6],
    ['ao-post', 1.8, 1.8, 27.4, 6],
  ]) {
    const d = decal(w, h, aoDraw, k, 0.017);
    d.position.set(x, 0.017, z);
    g.add(d);
  }
  // hazard band also on the plinth's west/east faces (seen on approach/exit)
  const hazardW = new T.Mesh(new T.PlaneGeometry(7.9, 0.3), hazard.material);
  hazardW.rotation.y = -Math.PI / 2;
  hazardW.position.set(3.93, 0.42, 6);
  g.add(hazardW);
  const hazardE = new T.Mesh(new T.PlaneGeometry(7.9, 0.3), hazard.material);
  hazardE.rotation.y = Math.PI / 2;
  hazardE.position.set(27.07, 0.42, 6);
  g.add(hazardE);
  // recessed uplights along the plinth base
  for (const ux of [6.5, 11.5, 16.5, 21.5, 26.0]) {
    const up = cyl(0.08, 0.08, 0.04, emissive(0xffe6c0, 1.9), 10);
    up.rotation.x = Math.PI / 2;
    up.position.set(ux, 0.16, 10.05);
    g.add(up);
  }
  // plaque (grouped so rivets share its tilt)
  const plaqueG = new T.Group();
  const plaque = sign(2.4, 1.1, function plaqueArt(g2, W, H) {
    g2.fillStyle = '#14202f'; g2.fillRect(0, 0, W, H);
    g2.strokeStyle = '#8fd0ff'; g2.lineWidth = 10; g2.strokeRect(10, 10, W - 20, H - 20);
    g2.fillStyle = '#eef4ff'; g2.textAlign = 'center';
    g2.font = 'bold 74px Caption, sans-serif';
    g2.fillText('WALK-THROUGH', W / 2, H * 0.34);
    g2.fillText('NOZZLE', W / 2, H * 0.58);
    g2.fillStyle = '#8fd0ff'; g2.font = 'bold 44px Caption, sans-serif';
    g2.fillText('TRAINING EXHIBIT · 30:1', W / 2, H * 0.84);
    // mechanism flow line: air → diaphragm → valve
    g2.strokeStyle = '#5fa8dd'; g2.lineWidth = 5;
    g2.beginPath(); g2.moveTo(W * 0.2, H * 0.94); g2.lineTo(W * 0.8, H * 0.94); g2.stroke();
    for (const fx of [0.2, 0.5, 0.8]) {
      g2.fillStyle = '#8fd0ff';
      g2.beginPath(); g2.arc(W * fx, H * 0.94, 9, 0, Math.PI * 2); g2.fill();
    }
  }, {emissive: 0.35});
  plaqueG.add(plaque);
  const rivetM = mat(0x8f959e, 0.3, 0.85);
  for (const [rx, ry] of [[-1.08, 0.46], [1.08, 0.46], [-1.08, -0.46], [1.08, -0.46]]) {
    const rivet = cyl(0.035, 0.035, 0.04, rivetM, 8);
    rivet.rotation.x = Math.PI / 2;
    rivet.position.set(rx, ry, 0.035);
    plaqueG.add(rivet);
  }
  plaqueG.position.set(13.5, 1.6, 9.55);
  plaqueG.rotation.x = -0.55;
  g.add(plaqueG);
  g.add(at(box(0.12, 1.0, 0.12, mat(0x3a4148, 0.7)), 12.6, 1.1, 9.5));
  g.add(at(box(0.12, 1.0, 0.12, mat(0x3a4148, 0.7)), 14.4, 1.1, 9.5));
  // stanchions + rope along the south edge
  const postM = mat(0x8f959e, 0.35, 0.85);
  const ropeM = mat(0x7e2b2b, 0.9);
  const xs = [6, 12, 18, 24];
  for (const x of xs) {
    g.add(at(cyl(0.06, 0.08, 1.1, postM, 12), x, 1.45, 9.5));
    g.add(at(ball(0.09, postM), x, 2.02, 9.5));
  }
  for (let i = 0; i < xs.length - 1; i++) {
    const rope = new T.CatmullRomCurve3([
      new T.Vector3(xs[i], 1.9, 9.5),
      new T.Vector3((xs[i] + xs[i + 1]) / 2, 1.62, 9.5),
      new T.Vector3(xs[i + 1], 1.9, 9.5),
    ]);
    g.add(new T.Mesh(new T.TubeGeometry(rope, 20, 0.03, 8), ropeM));
  }
  // nozzle support saddles
  for (const [sx, topY] of [[11.0, 6.05], [19.5, 5.75]]) {
    g.add(at(box(0.4, topY - 0.9, 0.4, mat(0x3a4148, 0.7)), sx, (topY + 0.9) / 2, 4.9));
    g.add(at(box(0.4, topY - 0.9, 0.4, mat(0x3a4148, 0.7)), sx, (topY + 0.9) / 2, 7.0));
    g.add(at(box(0.5, 0.3, 2.6, mat(0x3a4148, 0.7)), sx, topY - 0.15, 5.95));
    const cradle = new T.Mesh(new T.TorusGeometry(0.7, 0.09, 8, 20, Math.PI), mat(0x1a1c20, 0.85));
    cradle.position.set(sx, topY + 0.1, 6.0);
    cradle.rotation.z = Math.PI;
    g.add(cradle);
  }
  // supply post + meter
  g.add(at(box(1.6, 2.6, 2.2, mat(0x2f6db3, 0.55, 0.3)), 27.4, 1.3, 6));
  g.add(at(box(1.7, 0.16, 2.3, mat(0x224a7c, 0.6)), 27.4, 2.66, 6));
  g.add(at(box(1.2, 0.7, 0.08, mat(0x14161a, 0.8)), 27.4, 1.8, 7.12));
  const meter = new T.Mesh(new T.PlaneGeometry(1.0, 0.4), fresh({
    map: meterTex(), emissive: 0xffffff, emissiveMap: meterTex(),
    emissiveIntensity: 0.95, toneMapped: false,
  }));
  meter.position.set(27.4, 1.8, 7.17);
  g.add(meter);
  g.add(at(ball(0.045, emissive(0xff5c5c, 1.6)), 27.9, 2.2, 7.15));
  g.add(at(box(1.62, 0.1, 2.22, emissive(0x4fa8ff, 0.8)), 27.4, 2.78, 6));
  scene.add(g);
  return g;
}

export function buildExhibit(scene) {
  const items = {};
  const group = new T.Group();
  scene.add(group);

  // warm hero lights: the exhibit must read against the bright day court
  const heroA = new T.PointLight(0xffe2b8, 60, 17, 1.8);
  heroA.position.set(8.5, 8.5, 8.6);
  group.add(heroA);
  const heroB = new T.PointLight(0xffddb0, 75, 15, 1.8);
  heroB.position.set(19.5, 8.8, 8.7);
  group.add(heroB);
  const heroFill = new T.PointLight(0xd4e6ff, 26, 19, 1.9);
  heroFill.position.set(14, 3.6, 11.8);
  group.add(heroFill);

  buildPlinth(group, items);

  // tank + neck
  const tank = buildTankNeck(items);
  group.add(tank);

  // the giant nozzle: tip enters the filler neck from the east
  const nozzle = buildNozzle(items);
  nozzle.position.set(7.2, 5.7, 6.0);
  nozzle.rotation.z = 0.075;    // butt rides slightly higher than the tip
  group.add(nozzle);
  items.nozzle = nozzle;

  // hose from the butt to the supply post (world coordinates)
  const hoseCurve = new T.CatmullRomCurve3([
    new T.Vector3(21.9, 6.8, 6.0), new T.Vector3(23.6, 6.1, 6.4),
    new T.Vector3(25.3, 4.4, 6.6), new T.Vector3(26.7, 2.9, 6.3),
    new T.Vector3(27.3, 2.3, 6.1),
  ]);
  const hose = new T.Mesh(new T.TubeGeometry(hoseCurve, 40, 0.15, 10), mat(0x14161a, 0.9));
  hose.castShadow = true;
  group.add(hose);

  // exhibit lighting: the day sun keys the shell; this warm point only sculpts
  const key = new T.PointLight(0xffe0b0, 55, 30, 1.7);
  key.position.set(13, 10.5, 13);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  group.add(key);
  const rim = new T.PointLight(0x8fb8ff, 42, 26, 1.8);
  rim.position.set(22, 9, 1);
  group.add(rim);
  const inner = new T.PointLight(0xcfe4ff, 35, 12, 1.9);
  inner.position.set(18.6, 7.4, 7.6);
  group.add(inner);
  const neckLight = new T.PointLight(0xffd9a0, 22, 12, 1.9);
  neckLight.position.set(7.2, 7.6, 8.4);
  group.add(neckLight);
  // cool fill over the venturi throat so the squeeze reads from the south
  const ventFill = new T.PointLight(0xdff0ff, 18, 14, 1.8);
  ventFill.position.set(13.8, 7.6, 7.2);
  group.add(ventFill);
  // the click gets a visual punch to match the loudest sound
  const clickLight = new T.PointLight(0xffffff, 0, 10, 1.6);
  clickLight.position.set(21.3, 7.7, 7.1);
  group.add(clickLight);

  function update(state) {
    const t = state.t;
    // fuel flow: segments travel butt → tip while fuel flows
    const phase = t * 0.6;
    for (let i = 0; i < items.flow.length; i++) {
      const seg = items.flow[i];
      const u = ((phase + i / items.flow.length) % 1);
      seg.position.x = 14.4 - u * 14.4;
      seg.visible = state.flow;
    }
    // chapter energy (pure functions of t): cyan surge through 'the flow'
    // (ch3), amber glow on the fuel through 'the click' (ch4)
    const chWin = (a, b) =>
      Math.max(0, Math.min(1, (t - a) / 0.8)) * Math.max(0, Math.min(1, (b - t) / 0.8));
    if (items.flow.length && items.flow[0].material) {
      items.flow[0].material.emissiveIntensity = 2.0 + 1.7 * chWin(26.86, 45.07);
    }
    if (items.fuel && items.fuel.material) {
      items.fuel.material.emissiveIntensity = 0.45 + 0.55 * chWin(45.07, 66.61);
    }
    // air pulse racing through the sensing passage
    if (items.senseCore) {
      items.senseCore.material.emissiveIntensity = state.airDraw
        ? 1.1 + 0.9 * Math.sin(t * 9.5)
        : 0.35;
    }
    if (items.senseTube) {
      items.senseTube.material.emissiveIntensity = state.airDraw ? 0.35 : 0.1;
    }
    // chevrons race down the passage while the air is drawn (hole → handle)
    if (items.airChevrons && items.senseCurve) {
      for (let i = 0; i < items.airChevrons.length; i++) {
        const chev = items.airChevrons[i];
        if (!state.airDraw) { chev.visible = false; continue; }
        chev.visible = true;
        const u = (t * 1.3 + i / items.airChevrons.length) % 1;
        chev.position.copy(items.senseCurve.getPointAt(u));
        chev.quaternion.setFromUnitVectors(CHEV_UP, items.senseCurve.getTangentAt(u));
      }
    }
    // foam forms as the surface reaches the hole, holds while covered, then
    // fades as the pressure wave departs
    if (items.foam) {
      const fu = state.riser;
      let fo = 0;
      if (fu > 0.9 && fu < 1) fo = ((fu - 0.9) / 0.1) * 0.85;
      else if (fu >= 1) fo = 0.85;
      if (state.pressure) fo *= Math.max(0, 1 - (t - TIMES.press) / 1.2);
      items.foam.visible = fo > 0.02;
      items.foam.material.opacity = fo * (0.8 + 0.2 * Math.sin(t * 9));
      const fs = 1 + 0.06 * Math.sin(t * 11);
      items.foam.scale.set(fs, fs, 1);
    }
    // 'the airflow gets blocked' — one white puff at the hole (49.13)
    if (items.puff) {
      const pdt = t - (TIMES.coverWord + 0.8);
      if (pdt >= 0 && pdt < 0.5) {
        items.puff.visible = true;
        const pu = pdt / 0.5;
        items.puff.material.opacity = Math.sin(Math.PI * pu);
        const ps = 0.5 + 1.6 * pu;
        items.puff.scale.set(ps, ps, ps);
      } else items.puff.visible = false;
    }
    // hero halo on the sensing hole: pulses, flares on both clicks, dies when covered
    if (items.halo) {
      let ho = 0.3 + 0.18 * Math.sin(t * 3.1);
      if (state.clicked && t < TIMES.click + 0.35) ho += 0.55;
      const fdt = t - TIMES.firstClick;
      if (fdt >= 0 && fdt < 0.3) ho += 0.6 * (1 - fdt / 0.3);
      if (state.covered) {
        const cdt = t - TIMES.coverWord;
        if (cdt < 0.45) ho *= Math.max(0, 1 - cdt / 0.45) * (0.4 + 0.6 * Math.abs(Math.sin(cdt * 26)));
        else ho = 0.06 + 0.03 * Math.sin(t * 7);
      }
      items.halo.material.opacity = ho;
    }
    if (items.ventRing) {
      items.ventRing.material.emissiveIntensity = 0.7 + 0.5 * Math.sin(t * 4.2);
    }
    // outlet pulse bloom on 'main opening at the tip'
    if (items.outletPulse) {
      const ou = (t - TIMES.outlet) / 1.1;
      if (ou >= 0 && ou < 1) {
        items.outletPulse.visible = true;
        items.outletPulse.material.opacity = 0.85 * (1 - ou);
        const s = 1 + ou * 0.8;
        items.outletPulse.scale.set(1, s, s);
      } else items.outletPulse.visible = false;
    }
    // passage sweep / pressure-wave traveller
    if (items.sweep && items.senseCurve) {
      let u = -1;
      if (t >= 21.5 && t <= 22.7) u = (t - 21.5) / 1.2;
      // narration 'the pressure inside the sensing system changes dramatically'
      // (caption 50.8–53.9): a slow wave departs the covered hole, then the
      // fast wave on 'That pressure change moves…' (T.press) hits the diaphragm
      else if (t >= 50.8 && t < 54.0) u = (t - 50.8) / 3.2;
      else if (t >= TIMES.press && t < TIMES.press + 0.58) u = (t - TIMES.press) / 0.58;
      if (u < 0) items.sweep.visible = false;
      else {
        items.sweep.visible = true;
        items.sweep.position.copy(items.senseCurve.getPointAt(Math.min(1, u)));
      }
    }
    // venturi speed lines + low-pressure squeeze rings
    const inVent = t > TIMES.venturi - 1.2 && t < TIMES.drawAir + 1.0;
    if (items.speed) {
      for (let i = 0; i < items.speed.length; i++) {
        const sl = items.speed[i];
        if (!inVent || !state.flow) { sl.visible = false; continue; }
        sl.visible = true;
        const u = (t * 1.7 + i / items.speed.length) % 1;
        const x = 14.5 - u * 14.5;
        sl.position.set(x, 0.1 * Math.sin(u * 12 + i), 0.1 * Math.cos(u * 9 + i));
        sl.scale.x = 1 + 1.4 * Math.exp(-(((x - 6.6) / 1.5) ** 2));
      }
    }
    if (items.squeeze) {
      const pinching = t > TIMES.venturi - 1.0 && t < TIMES.drawAir + 0.8;
      const s = 1 - 0.3 * (0.5 + 0.5 * Math.sin(t * 6.2));
      for (const ring of items.squeeze) {
        ring.visible = pinching;
        if (pinching) ring.scale.set(1, s, s);
      }
    }
    // fuel rises in the tank until it covers the tiny opening, then holds
    if (items.fuel) {
      const u = state.riser;
      items.fuel.scale.y = 0.04 + 0.94 * u;
      items.fuel.visible = u > 0.02;
    }
    if (items.surface) {
      items.surface.visible = state.riser > 0.03 && state.riser < 0.995;
      items.surface.position.y = 0.98 + 4.6 * (0.04 + 0.94 * state.riser) + 0.01;
    }
    if (items.ripple) {
      items.ripple.visible = state.riser > 0.05 && state.riser < 0.99;
      const top = 0.98 + 4.6 * (0.04 + 0.94 * state.riser) + 0.03;
      items.ripple.position.set(7.4, top, 6.15);
      const pr = 1 + 0.3 * Math.sin(t * 8.5);
      items.ripple.scale.set(pr, pr, 1);
      items.ripple.material.emissiveIntensity = 1.2 + 0.7 * Math.sin(t * 8.5);
    }
    // diaphragm: the drawn air HOLDS it pressed from the draw until the
    // pressure wave, then the narrated big push arrives
    if (items.diaphragm) {
      let push = 0;
      const holdStart = TIMES.drawAir - 0.6;
      if (t >= holdStart && !state.pressure) {
        push = 0.05 * Math.min(1, (t - holdStart) / 1.5);
      }
      if (state.pressure) {
        const dt = t - TIMES.press;
        push = 0.09 * (1 - Math.exp(-dt * 6)) * (1 + 0.35 * Math.sin(dt * 11) * Math.exp(-dt * 1.6));
      }
      if (state.clicked) push *= Math.max(0, 1 - (t - TIMES.click) * 2);
      items.diaphragm.position.x = 11.2 + push;
      items.diaphragm.rotation.y = push * 0.8;
    }
    // spring releases: compress toward the latch with a small after-ring
    if (items.springGroup) {
      let s = 1;
      if (state.springRelease) {
        const u = Math.min(1, (t - TIMES.spring) / 0.3);
        s = 1 - 0.26 * (u * u * (3 - 2 * u));
        if (t > TIMES.spring + 0.3) s += 0.02 * Math.sin((t - TIMES.spring - 0.3) * 16) * Math.exp(-(t - TIMES.spring - 0.3) * 3);
      }
      items.springGroup.scale.x = s;
    }
    // latch drops, then the trigger swings back
    if (items.latch) {
      const u = state.springRelease ? Math.min(1, (t - TIMES.spring) / 0.25) : 0;
      items.latch.rotation.z = 0.5 * u * u * (3 - 2 * u);
    }
    if (items.trigger) {
      const u = state.triggerRelease ? Math.min(1, (t - TIMES.trigger) / 0.28) : 0;
      let a = 0.5 * u * u * (3 - 2 * u);
      if (state.triggerRelease && t > TIMES.trigger + 0.28) {
        a += 0.03 * Math.sin((t - TIMES.trigger - 0.28) * 15) * Math.exp(-(t - TIMES.trigger - 0.28) * 3.5);
      }
      items.trigger.rotation.z = a;
    }
    // valve poppet slams onto its seat (the loudest visual moment)
    if (items.poppet) {
      let x = 14.23;
      if (state.valveShut) {
        const u = Math.min(1, (t - TIMES.snap) / 0.11);
        x = 14.23 - 0.17 * u * u * (3 - 2 * u);
        if (t > TIMES.snap + 0.11) x += 0.025 * Math.sin((t - TIMES.snap - 0.11) * 22) * Math.exp(-(t - TIMES.snap - 0.11) * 4);
      }
      items.poppet.position.x = x;
    }
    // fuel glow in the inlet dies with the flow
    if (items.stubMat) {
      items.stubMat.emissiveIntensity = state.stopped ? 0.1 : 0.9;
    }
    // click punch: a brief white pop on the valve, then dark
    const clickDt = t - TIMES.click;
    clickLight.intensity = clickDt >= 0 && clickDt < 0.3 ? 90 * (1 - clickDt / 0.3) : 0;
  }

  return {
    group, items, update,
    stats: {cutaways: 2, mechanismParts: ['diaphragm', 'spring', 'latch', 'trigger', 'valve'], scale: '30:1'},
  };
}
