/**
 * Walk-through nozzle exhibit — FROM SCRATCH (pass 10).
 *
 * New staging: an ELLIPTICAL drum plinth with an industrial GANTRY that
 * suspends the giant nozzle on rods (no museum box). New palette:
 * brushed stainless + safety amber + graphite; fuel runs amber-gold, air
 * stays ice-blue. The anatomy and every picture-driven movement are the
 * narration's contract: outlet → sensing hole → venturi → diaphragm →
 * spring → trigger → valve, with the tank rising to cover the hole.
 */
import {
  T, mat, fresh, emissive, box, cyl, ball, at, rod, tube, arcBand,
  canvasTex, sign, decal, haloSprite, M,
} from './kit.js';
import {T as TIMES} from '../direction/timing.js';

const CUT = emissive(0xf0a11d, 0.85);          // amber cut rims
const FUEL = emissive(0xf7b23c, 2.0);          // amber-gold fuel
const AIR = emissive(0x7fe8ff, 1.6);           // ice-blue air

function helixCurve(x0, len, r, turns) {
  const pts = [];
  for (let i = 0; i <= 90; i++) {
    const u = i / 90, a = u * Math.PI * 2 * turns;
    pts.push(new T.Vector3(x0 + u * len, Math.sin(a) * r, Math.cos(a) * r));
  }
  return new T.CatmullRomCurve3(pts);
}

/* ═══════════════ NOZZLE (local origin = world (7.2, 5.7, 6)) ═══════════ */
function buildNozzle(items) {
  const g = new T.Group();
  const shellM = M.steel;                      // brushed stainless (new)

  /* — shell: one arc segment leaving a big SOUTH window (cutaway 1) — */
  const shell = arcBand(0.475, 0.40, Math.PI + 0.6, 3 * Math.PI - 1.25, 9.6, shellM, 'x');
  shell.position.x = 0.4;                      // spans local x 0.4 → 10.0
  shell.castShadow = true;
  g.add(shell);
  // amber cut rims along the window edges (new identity)
  g.add(at(box(9.6, 0.07, 0.07, CUT), 5.2, 0.45, 0.16));
  g.add(at(box(9.6, 0.07, 0.07, CUT), 5.2, -0.27, 0.39));
  for (const ex of [0.4, 10.0]) {
    const rim = arcBand(0.5, 0.44, Math.PI - 1.25, Math.PI + 0.6, 0.09, CUT, 'x');
    rim.position.x = ex;
    g.add(rim);
  }

  /* — bore trough: bottom half-pipe carrying the fuel — */
  const trough = arcBand(0.34, 0.29, Math.PI + 0.25, 2 * Math.PI - 0.25, 8.8, M.steelV, 'x');
  trough.position.x = 0.7;
  g.add(trough);

  /* — collars + amber brand band (new livery) — */
  for (const cx of [2.0, 4.6, 7.4]) {
    const collar = new T.Mesh(new T.TorusGeometry(0.49, 0.05, 8, 30), M.graphite);
    collar.rotation.y = Math.PI / 2;
    collar.position.x = cx;
    g.add(collar);
  }
  const band = cyl(0.49, 0.49, 2.1, M.amber, 24);
  band.rotation.z = Math.PI / 2;
  band.position.x = 3.2;
  g.add(band);
  const brand = sign(1.7, 0.42, (c, w, h) => {
    c.fillStyle = '#f0a11d'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#141a20';
    c.font = '900 54px system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('AURORA FUEL', w / 2, h / 2);
  });
  brand.position.set(3.2, -0.1, 0.5);
  g.add(brand);
  const caution = sign(1.2, 0.3, (c, w, h) => {
    c.fillStyle = '#141a20'; c.fillRect(0, 0, w, h);
    for (let x = -h; x < w + h; x += 26) {
      c.fillStyle = '#f0a11d';
      c.beginPath();
      c.moveTo(x, h); c.lineTo(x + h * 0.6, 0); c.lineTo(x + h * 0.6 + 13, 0);
      c.lineTo(x + 13, h); c.closePath(); c.fill();
    }
  });
  caution.position.set(6.4, -0.16, 0.47);
  g.add(caution);

  /* — tip furniture: outlet ring, skid, bore — */
  const outletRing = new T.Mesh(new T.TorusGeometry(0.44, 0.07, 10, 34), M.chrome);
  outletRing.rotation.y = Math.PI / 2;
  outletRing.position.x = 0.02;
  g.add(outletRing);
  const lip = new T.Mesh(new T.CylinderGeometry(0.36, 0.30, 0.3, 22, 1, true), M.alu);
  lip.rotation.z = Math.PI / 2;
  lip.position.x = -0.1;
  g.add(lip);
  for (const z of [0.3, -0.3]) {                 // skid rods under the tip
    const skid = cyl(0.035, 0.035, 1.3, M.graphite, 8);
    skid.rotation.z = Math.PI / 2;
    skid.position.set(0.65, -0.56, z);
    g.add(skid);
    g.add(at(box(0.06, 0.2, 0.06, M.graphite), 0.1, -0.47, z));
    g.add(at(box(0.06, 0.2, 0.06, M.graphite), 1.2, -0.47, z));
  }
  const outletPulse = new T.Mesh(new T.TorusGeometry(0.5, 0.03, 8, 30), emissive(0xffe9b0, 2.2, {
    transparent: true, opacity: 0,
  }));
  outletPulse.rotation.y = Math.PI / 2;
  outletPulse.position.x = 0.05;
  outletPulse.visible = false;
  g.add(outletPulse);
  items.outletPulse = outletPulse;

  /* — the tiny sensing hole (narration hero) — */
  const holeDir = {y: -0.737, z: 0.589};        // → world (7.58, 5.35, 6.28)
  const bore = cyl(0.15, 0.15, 0.2, mat(0x0a0c0f, 0.9), 14);
  bore.rotation.x = Math.PI / 2 - Math.atan2(holeDir.y, holeDir.z) + Math.PI / 2;
  bore.rotation.set(Math.PI / 2 + Math.atan2(-holeDir.y, holeDir.z), 0, 0);
  bore.position.set(0.38, holeDir.y * 0.44, holeDir.z * 0.44);
  g.add(bore);
  const holeRing = new T.Mesh(new T.TorusGeometry(0.16, 0.03, 8, 24), M.graphite);
  holeRing.position.set(0.38, holeDir.y * 0.47, holeDir.z * 0.47);
  holeRing.lookAt(new T.Vector3(0.38 + 2, holeDir.y * 0.47 + holeDir.y, holeDir.z * 0.47 + holeDir.z));
  g.add(holeRing);
  const halo = haloSprite(0x7fe8ff, 0.55);
  halo.position.set(0.38, holeDir.y * 0.6, holeDir.z * 0.6);
  g.add(halo);
  items.halo = halo;
  const puff = haloSprite(0xffffff, 0.5);
  puff.position.set(0.38, holeDir.y * 0.62, 0.58);
  puff.renderOrder = 10;
  puff.visible = false;
  g.add(puff);
  items.puff = puff;

  /* — venturi throat at local x 6.49 (world 13.69) — */
  const throatIn = new T.Mesh(new T.CylinderGeometry(0.15, 0.32, 0.9, 20, 1, true), M.alu);
  throatIn.rotation.z = Math.PI / 2;
  throatIn.position.x = 6.0;
  g.add(throatIn);
  const throatOut = new T.Mesh(new T.CylinderGeometry(0.32, 0.15, 0.9, 20, 1, true), M.alu);
  throatOut.rotation.z = Math.PI / 2;
  throatOut.position.x = 6.95;
  g.add(throatOut);
  const ventRing = new T.Mesh(new T.TorusGeometry(0.18, 0.035, 8, 26), emissive(0x7fe8ff, 1.2));
  ventRing.rotation.y = Math.PI / 2;
  ventRing.position.x = 6.49;
  g.add(ventRing);
  items.ventRing = ventRing;
  items.squeeze = [];
  for (const sx of [5.6, 6.49, 7.4]) {
    const ring = new T.Mesh(new T.TorusGeometry(0.37, 0.03, 8, 26), emissive(0x9fd8ff, 1.0, {
      transparent: true, opacity: 0.8,
    }));
    ring.rotation.y = Math.PI / 2;
    ring.position.x = sx;
    ring.visible = false;
    g.add(ring);
    items.squeeze.push(ring);
  }

  /* — speed lines inside the body (fuel squeezing through) — */
  items.speed = [];
  for (let i = 0; i < 8; i++) {
    const sl = box(0.9, 0.03, 0.03, emissive(0xffd98a, 1.6, {transparent: true, opacity: 0.85}));
    sl.visible = false;
    g.add(sl);
    items.speed.push(sl);
  }

  /* — fuel flow discs travelling butt → tip — */
  items.flow = [];
  for (let i = 0; i < 10; i++) {
    const seg = cyl(0.28, 0.28, 0.13, FUEL, 16);
    seg.rotation.z = Math.PI / 2;
    seg.visible = false;
    g.add(seg);
    items.flow.push(seg);
  }

  /* — sensing passage: glass tube + glowing core + chevrons + sweep — */
  const sensePts = [
    new T.Vector3(0.38, holeDir.y * 0.5, holeDir.z * 0.5),
    new T.Vector3(1.3, 0.1, 0.34),
    new T.Vector3(3.2, 0.38, 0.26),
    new T.Vector3(6.5, 0.42, 0.2),
    new T.Vector3(9.2, 0.4, 0.12),
    new T.Vector3(11.17, 0.4, 0.04),
  ];
  const senseCurve = new T.CatmullRomCurve3(sensePts);
  const senseTube = new T.Mesh(
    new T.TubeGeometry(senseCurve, 60, 0.075, 10),
    fresh({color: 0xbfe6f2, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.45}),
  );
  g.add(senseTube);
  items.senseTube = senseTube;
  const senseCore = new T.Mesh(
    new T.TubeGeometry(senseCurve, 60, 0.03, 8),
    emissive(0x7fe8ff, 0.35),
  );
  g.add(senseCore);
  items.senseCore = senseCore;
  items.senseCurve = senseCurve;
  items.airChevrons = [];
  for (let i = 0; i < 7; i++) {
    const chev = new T.Mesh(new T.ConeGeometry(0.06, 0.16, 6), AIR);
    chev.visible = false;
    g.add(chev);
    items.airChevrons.push(chev);
  }
  const sweep = ball(0.09, emissive(0xeaffff, 2.8));
  sweep.visible = false;
  g.add(sweep);
  items.sweep = sweep;

  /* — handle (cutaway 2): open south face, amber rims — */
  const handle = new T.Group();
  const hM = M.graphitePaint;
  handle.add(at(box(4.4, 0.2, 2.0, hM), 12.5, 1.0, 0));                 // top
  handle.add(at(box(4.4, 0.2, 2.0, hM), 12.5, -0.8, 0));                // bottom
  handle.add(at(box(0.2, 2.0, 2.0, hM), 10.5, 0.1, 0));                 // west wall
  handle.add(at(box(0.2, 2.0, 2.0, hM), 14.6, 0.1, 0));                 // butt wall
  handle.add(at(box(4.4, 2.0, 0.2, hM), 12.5, 0.1, -0.9));              // north wall
  handle.add(at(box(4.4, 0.08, 0.08, CUT), 12.5, 0.92, 0.99));          // amber rims
  handle.add(at(box(4.4, 0.08, 0.08, CUT), 12.5, -0.72, 0.99));
  handle.add(at(box(0.08, 1.64, 0.08, CUT), 10.5, 0.1, 0.99));
  handle.add(at(box(0.08, 1.64, 0.08, CUT), 14.6, 0.1, 0.99));
  // grip ridges on the butt (new texture detail)
  for (let gy = -0.5; gy <= 0.7; gy += 0.3) {
    handle.add(at(box(0.1, 0.07, 1.7, M.graphite), 14.72, gy, 0));
  }

  /* diaphragm chamber */
  const chamberRing = new T.Mesh(new T.TorusGeometry(0.55, 0.07, 10, 28), M.alu);
  chamberRing.rotation.y = Math.PI / 2;
  chamberRing.position.x = 11.17;
  handle.add(chamberRing);
  const diaGroup = new T.Group();
  diaGroup.position.x = 11.17;
  const dia = cyl(0.53, 0.53, 0.06, fresh({color: 0x1d2024, roughness: 0.85}), 26);
  dia.rotation.z = -Math.PI / 2;
  diaGroup.add(dia);
  diaGroup.add(at(cyl(0.16, 0.16, 0.1, M.brass, 14), 0, 0, 0));
  const diaRod = cyl(0.05, 0.05, 0.7, M.alu, 10);
  diaRod.rotation.z = -Math.PI / 2;
  diaRod.position.x = 0.35;
  diaGroup.add(diaRod);
  for (const dx of [-0.045, 0.045]) {                       // corrugated rim
    const corr = new T.Mesh(new T.TorusGeometry(0.5, 0.028, 8, 26), fresh({color: 0x1d2024, roughness: 0.85}));
    corr.rotation.y = Math.PI / 2;
    corr.position.x = dx;
    diaGroup.add(corr);
  }
  handle.add(diaGroup);
  items.diaphragm = diaGroup;

  /* spring (safety amber coil) */
  const springGroup = new T.Group();
  springGroup.position.x = 11.95;
  const spring = new T.Mesh(
    new T.TubeGeometry(helixCurve(0, 1.1, 0.28, 7), 120, 0.05, 8),
    fresh({color: 0xf0a11d, roughness: 0.4, metalness: 0.6}),
  );
  springGroup.add(spring);
  handle.add(springGroup);
  items.springGroup = springGroup;
  handle.add(at(cyl(0.34, 0.34, 0.05, M.alu, 16), 11.95, 0, 0));
  const seatE = cyl(0.34, 0.34, 0.05, M.alu, 16);
  seatE.rotation.z = -Math.PI / 2;
  seatE.position.x = 13.1;
  handle.add(seatE);

  /* latch + trigger on a pivot */
  const latchGroup = new T.Group();
  latchGroup.position.set(13.1, -0.3, 0);
  latchGroup.add(at(box(0.7, 0.16, 0.4, M.alu), -0.1, 0, 0));
  latchGroup.add(at(ball(0.12, M.alu), -0.45, 0, 0));
  handle.add(latchGroup);
  items.latch = latchGroup;
  const triggerGroup = new T.Group();
  triggerGroup.position.set(13.35, -0.7, 0);
  triggerGroup.add(at(box(0.16, 0.6, 0.34, M.graphite), 0, -0.3, 0));
  for (const gy of [-0.16, -0.3, -0.44]) {
    triggerGroup.add(at(box(0.17, 0.03, 0.35, M.alu), 0, gy, 0));
  }
  triggerGroup.add(rod([0, 0.18, 0], [-0.13, 0.44, 0], 0.02, M.alu));  // trigger→latch linkage
  handle.add(triggerGroup);
  items.trigger = triggerGroup;
  const guard = new T.Mesh(new T.TorusGeometry(0.44, 0.05, 8, 20, Math.PI), M.graphite);
  guard.position.set(13.35, -1.0, 0);
  guard.rotation.z = Math.PI;
  handle.add(guard);

  /* inlet valve: seat + poppet (snaps shut on the click) */
  const seat = new T.Mesh(new T.TorusGeometry(0.21, 0.05, 8, 24), M.graphite);
  seat.rotation.y = Math.PI / 2;
  seat.position.x = 14.1;
  handle.add(seat);
  const poppetGroup = new T.Group();
  const poppet = cyl(0.2, 0.2, 0.07, M.brass, 18);
  poppet.rotation.z = Math.PI / 2;
  poppetGroup.add(poppet);
  const stem = cyl(0.05, 0.05, 0.5, M.alu, 8);
  stem.rotation.z = -Math.PI / 2;
  stem.position.x = 0.25;
  poppetGroup.add(stem);
  poppetGroup.position.x = 14.23;
  handle.add(poppetGroup);
  items.poppet = poppetGroup;
  // return spring on the stem: compressed while the valve is held open,
  // releases to full length as the poppet seats on the snap
  const poppetSpring = new T.Mesh(
    new T.TubeGeometry(helixCurve(0, 0.455, 0.085, 6), 90, 0.02, 8),
    fresh({color: 0xf0a11d, roughness: 0.4, metalness: 0.6}),
  );
  poppetSpring.position.x = 14.045;         // helix already runs along +x
  handle.add(poppetSpring);
  items.poppetSpring = poppetSpring;
  g.add(handle);
  items.handle = handle;

  /* ── machined hardware: bolts, taps, spec plate, rear barb ── */
  // hex bolts on the three collars (south-visible quadrants)
  for (const cx of [2.0, 4.6, 7.4]) {
    for (const a of [2.1, 3.0, 4.2]) {
      const bolt = cyl(0.042, 0.042, 0.07, M.steel, 6);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(cx, 0.51 * Math.sin(a), -0.51 * Math.cos(a));
      g.add(bolt);
    }
  }
  // pressure-tap bosses at the throat: south face + top, with a gauge disc
  const tapS = cyl(0.05, 0.05, 0.16, M.brass, 10);
  tapS.rotation.x = Math.PI / 2;
  tapS.position.set(6.49, -0.3, 0.41);
  g.add(tapS);
  const gauge = cyl(0.085, 0.085, 0.04, M.chrome, 16);
  gauge.rotation.x = Math.PI / 2;
  gauge.position.set(6.49, -0.3, 0.51);
  g.add(gauge);
  const gaugeFace = cyl(0.068, 0.068, 0.012, mat(0xece7db, 0.5), 16);
  gaugeFace.rotation.x = Math.PI / 2;
  gaugeFace.position.set(6.49, -0.3, 0.535);
  g.add(gaugeFace);
  const tapT = cyl(0.05, 0.05, 0.15, M.brass, 10);
  tapT.position.set(6.49, 0.5, 0.12);
  g.add(tapT);
  // sensing-hole bushing: chrome outer ring + perforated screen
  const bush = new T.Mesh(new T.TorusGeometry(0.17, 0.03, 8, 22), M.chrome);
  bush.position.set(0.38, holeDir.y * 0.5, holeDir.z * 0.5);
  bush.lookAt(new T.Vector3(0.38 + 2, holeDir.y * 0.5 + holeDir.y, holeDir.z * 0.5 + holeDir.z));
  g.add(bush);
  const screen = new T.Mesh(new T.CircleGeometry(0.1, 16), fresh({
    map: canvasTex('hole-screen', 64, 64, (c, w, h) => {
      c.fillStyle = '#0a0c0f'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#39404a';
      for (let y = 6; y < h; y += 11) for (let x = 6; x < w; x += 11) {
        c.beginPath(); c.arc(x, y, 2.6, 0, Math.PI * 2); c.fill();
      }
    }), roughness: 0.6, side: T.DoubleSide,
  }));
  screen.position.set(0.38, holeDir.y * 0.47, holeDir.z * 0.47);
  screen.lookAt(new T.Vector3(0.38 + 2, holeDir.y * 0.47 + holeDir.y, holeDir.z * 0.47 + holeDir.z));
  g.add(screen);
  // rear body (world x21.8 → 24.7) with ribs, swivel nut and hose barb
  const rear = cyl(0.44, 0.44, 2.6, M.graphitePaint, 22);
  rear.rotation.z = Math.PI / 2;
  rear.position.x = 15.9;
  rear.castShadow = true;
  g.add(rear);
  for (const rx of [14.9, 15.5, 16.1, 16.7]) {
    const rib = new T.Mesh(new T.TorusGeometry(0.45, 0.035, 8, 26), M.graphite);
    rib.rotation.y = Math.PI / 2;
    rib.position.x = rx;
    g.add(rib);
  }
  const rearFlange = cyl(0.5, 0.5, 0.12, M.steel, 24);
  rearFlange.rotation.z = Math.PI / 2;
  rearFlange.position.x = 17.2;
  g.add(rearFlange);
  const hexNut = cyl(0.3, 0.34, 0.34, M.brass, 6);
  hexNut.rotation.z = Math.PI / 2;
  hexNut.position.x = 17.4;
  g.add(hexNut);
  for (const bx of [17.62, 17.78, 17.94]) {
    const barb = cyl(0.2 - (bx - 17.62) * 0.3, 0.22 - (bx - 17.62) * 0.3, 0.14, M.graphite, 14);
    barb.rotation.z = Math.PI / 2;
    barb.position.x = bx;
    g.add(barb);
  }
  const specPlate = sign(1.5, 0.3, (c, w, h) => {
    c.fillStyle = '#141a20'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#f0a11d'; c.lineWidth = 5; c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = '#ece7db'; c.font = '700 26px system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('AURORA MK-IV · 30:1 · 60 L/MIN', w / 2, h / 2);
  });
  specPlate.position.set(15.9, -0.06, 0.45);
  g.add(specPlate);
  // supply hose: barb → sag → down onto the forecourt supply post
  const buttHosePts = [
    [20.15, -3.05, 0], [20.0, -2.5, 0.12], [19.4, -1.6, 0.2],
    [18.6, -0.6, 0.1], [17.95, 0.02, 0],
  ];
  const buttHose = tube(buttHosePts, 0.09, M.rubber, 40, 10);
  g.add(buttHose);
  items.buttCurve = new T.CatmullRomCurve3(buttHosePts.map(p => new T.Vector3(...p)));
  const buttBead = ball(0.1, emissive(0xf7b23c, 2.4));
  buttBead.visible = false;
  g.add(buttBead);
  items.buttBead = buttBead;

  return g;
}

/* ═══════════════ TANK CUTAWAY (world coords, south open) ═══════════════ */
function buildTank(items) {
  const g = new T.Group();
  const wallM = M.graphitePaint;
  const innerM = mat(0x3c434c, 0.7, 0.4);
  // west / north / east walls + floor (south open — cutaway)
  g.add(at(box(0.25, 4.1, 5.0, wallM), 4.62, 2.95, 6.0));
  g.add(at(box(5.0, 4.1, 0.25, wallM), 7.0, 2.95, 3.62));
  g.add(at(box(0.25, 4.1, 5.0, wallM), 9.38, 2.95, 6.0));
  g.add(at(box(5.0, 0.25, 5.0, innerM), 7.0, 1.02, 6.0));
  // top strips around the neck opening
  g.add(at(box(1.4, 0.25, 5.0, wallM), 5.2, 4.88, 6.0));
  g.add(at(box(1.4, 0.25, 5.0, wallM), 8.8, 4.88, 6.0));
  g.add(at(box(2.0, 0.25, 1.5, wallM), 7.0, 4.88, 4.25));
  g.add(at(box(2.0, 0.25, 1.5, wallM), 7.0, 4.88, 7.75));
  // amber cut edges along the open south rim (new identity)
  g.add(at(box(5.0, 0.08, 0.08, CUT), 7.0, 5.0, 8.45));
  g.add(at(box(0.08, 4.1, 0.08, CUT), 4.62, 2.95, 8.45));
  g.add(at(box(0.08, 4.1, 0.08, CUT), 9.38, 2.95, 8.45));
  // bolt heads along the cut rims
  const boltM = mat(0x1a1c20, 0.6, 0.7);
  for (let bx = 5.0; bx <= 9.0; bx += 0.55) g.add(at(cyl(0.045, 0.045, 0.1, boltM, 8), bx, 5.04, 8.45));
  for (const wx of [4.62, 9.38]) for (let by = 1.3; by <= 4.7; by += 0.55) {
    const b = cyl(0.045, 0.045, 0.1, boltM, 8);
    b.rotation.x = Math.PI / 2;
    b.position.set(wx, by, 8.47);
    g.add(b);
  }
  // amber identity band + plaque (new livery)
  g.add(at(box(0.06, 0.5, 4.9, M.amber), 4.47, 4.3, 6.0));
  g.add(at(box(4.9, 0.5, 0.06, M.amber), 7.0, 4.3, 3.47));
  g.add(at(box(0.06, 0.5, 4.9, M.amber), 9.53, 4.3, 6.0));
  const plaque = new T.Mesh(new T.PlaneGeometry(1.9, 0.7), fresh({
    map: canvasTex('tank-plaque-v2', 384, 140, (c, w, h) => {
      c.fillStyle = '#141a20'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#f0a11d'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16);
      c.fillStyle = '#ece7db'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '900 50px system-ui, sans-serif';
      c.fillText('UNLEADED', w / 2, h * 0.38);
      c.font = '700 32px system-ui, sans-serif';
      c.fillText('TANK · 30:1 SCALE', w / 2, h * 0.75);
    }), roughness: 0.6,
  }));
  plaque.position.set(4.44, 3.3, 6.4);
  plaque.rotation.y = -Math.PI / 2;
  g.add(plaque);
  // corner posts + flanges (industrial, amber-capped)
  for (const [px, pz] of [[4.62, 3.62], [9.38, 3.62]]) {
    g.add(at(box(0.3, 4.2, 0.3, M.graphite), px, 2.95, pz));
    g.add(at(box(0.34, 0.18, 0.34, M.amber), px, 5.1, pz));
  }
  g.add(at(box(5.5, 0.14, 0.4, M.graphite), 7.0, 5.06, 3.62));
  g.add(at(box(0.4, 0.14, 5.4, M.graphite), 4.62, 5.06, 6.0));
  g.add(at(box(0.4, 0.14, 5.4, M.graphite), 9.38, 5.06, 6.0));
  g.add(at(box(5.4, 0.24, 5.4, M.graphite), 7.0, 0.98, 6.0));

  // angled FILLER PIPE — car-tank language: flange, alu pipe, rubber boot,
  // clamp rings, open mouth, and the cap dangling on its tether
  const filler = new T.Group();
  filler.position.set(6.95, 4.88, 6.5);
  filler.rotation.set(-0.54, 0, -0.12);
  const enterRing = new T.Mesh(new T.TorusGeometry(0.7, 0.1, 10, 26), wallM);
  enterRing.rotation.x = Math.PI / 2;
  filler.add(enterRing);
  const fpipe = cyl(0.52, 0.55, 0.8, M.alu, 22);
  fpipe.position.y = 0.42;
  filler.add(fpipe);
  for (let i = 0; i < 5; i++) {                       // corrugated rubber boot
    const fold = new T.Mesh(new T.TorusGeometry(0.54, 0.055, 8, 24), M.rubber);
    fold.rotation.x = Math.PI / 2;
    fold.position.y = 0.86 + i * 0.12;
    filler.add(fold);
  }
  for (const cy of [0.78, 1.44]) {                    // clamp rings
    const clamp = new T.Mesh(new T.TorusGeometry(0.56, 0.045, 8, 24), M.steel);
    clamp.rotation.x = Math.PI / 2;
    clamp.position.y = cy;
    filler.add(clamp);
  }
  const mouth = new T.Mesh(new T.TorusGeometry(0.55, 0.06, 8, 26), M.steel);
  mouth.rotation.x = Math.PI / 2;
  mouth.position.y = 1.52;
  filler.add(mouth);
  const boreDark = cyl(0.47, 0.47, 0.1, mat(0x0a0c0f, 0.9), 20);
  boreDark.position.y = 1.47;
  filler.add(boreDark);
  // cap on a tether, hanging off the mouth (swings gently)
  const capSwing = new T.Group();
  capSwing.position.set(0.5, 1.5, 0.1);
  capSwing.add(tube([[0, 0, 0], [0.2, -0.28, 0.14], [0.32, -0.5, 0.24]], 0.02, M.rubber, 12, 6));
  const capDisc = cyl(0.4, 0.4, 0.13, M.graphite, 18);
  capDisc.position.set(0.34, -0.56, 0.26);
  capDisc.rotation.z = 0.5;
  capSwing.add(capDisc);
  const capTop = cyl(0.3, 0.3, 0.03, M.emerald, 16);
  capTop.position.set(0.34, -0.49, 0.26);
  capTop.rotation.z = 0.5;
  capSwing.add(capTop);
  filler.add(capSwing);
  g.add(filler);
  items.neckCap = capSwing;

  // litre scale on the inner north wall + gauge strip
  const scale = new T.Mesh(new T.PlaneGeometry(3.4, 3.4), fresh({
    map: canvasTex('fuel-scale-car', 384, 384, (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = 'rgba(20,26,32,0.85)';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#ece7db'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(w * 0.7, h * 0.06); c.lineTo(w * 0.7, h * 0.94); c.stroke();
      c.fillStyle = '#f0a11d';
      c.font = '700 40px system-ui, sans-serif';
      c.textAlign = 'right';
      for (const [txt, fy] of [['55L', 0.12], ['40L', 0.35], ['25L', 0.58], ['10L', 0.81]]) {
        c.fillText(txt, w * 0.58, h * fy + 12);
        c.beginPath(); c.moveTo(w * 0.62, h * fy); c.lineTo(w * 0.76, h * fy); c.stroke();
      }
    }), roughness: 0.8,
  }));
  scale.position.set(7.0, 3.0, 3.79);
  g.add(scale);

  // car-tank skin: rounded corner posts + horizontal stamping ribs
  for (const [cx, cz] of [[4.5, 3.5], [9.5, 3.5], [4.5, 8.5], [9.5, 8.5]]) {
    const post = cyl(0.26, 0.26, 4.1, wallM, 14);
    post.position.set(cx, 2.95, cz);
    g.add(post);
  }
  for (const ry of [2.3, 3.6]) {
    g.add(at(box(4.5, 0.16, 0.07, M.graphite), 7.0, ry, 3.46));      // north
    g.add(at(box(0.07, 0.16, 4.5, M.graphite), 4.46, ry, 6.0));      // west
    g.add(at(box(0.07, 0.16, 4.5, M.graphite), 9.54, ry, 6.0));      // east
  }
  // two mounting straps over the top and down the back (car-tank hardware)
  for (const sx of [5.7, 8.3]) {
    g.add(at(box(0.16, 0.06, 4.96, M.steel), sx, 5.06, 6.0));        // over the top
    g.add(at(box(0.16, 4.1, 0.06, M.steel), sx, 2.95, 3.47));        // down the north
    g.add(at(box(0.16, 0.5, 0.06, M.steel), sx, 4.75, 8.52));        // cut-edge nubs
    g.add(at(box(0.16, 0.5, 0.06, M.steel), sx, 1.3, 8.52));
    g.add(at(box(0.26, 0.16, 0.3, M.graphite), sx, 1.0, 3.32));      // floor feet
    g.add(at(box(0.26, 0.12, 0.22, M.graphite), sx, 5.0, 3.4));
  }
  // identity plate on the south lip of the opening
  const tankPlate = sign(1.9, 0.55, (c, w, h) => {
    c.fillStyle = '#141a20'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2e8b62'; c.fillRect(0, 0, 14, h);
    c.fillStyle = '#ece7db'; c.font = '900 44px system-ui, sans-serif';
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText('55 L  FUEL TANK', 30, h * 0.4);
    c.fillStyle = '#57d98f'; c.font = '700 24px system-ui, sans-serif';
    c.fillText('EMERALD FASTBACK', 30, h * 0.78);
  });
  tankPlate.position.set(7.0, 4.88, 8.54);
  g.add(tankPlate);

  // fuel body: h=4.6 so the surface PHYSICALLY reaches the hole (y5.35)
  const fuelM = fresh({
    color: 0xd9a441, emissive: 0x7a5a14, emissiveIntensity: 0.45,
    transparent: true, opacity: 0.88, roughness: 0.14, metalness: 0.18,
  });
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
  // foam ring at the sensing hole as the surface covers it
  const foam = new T.Mesh(new T.CircleGeometry(0.34, 24), fresh({
    color: 0xffffff, emissive: 0xcfe8ff, emissiveIntensity: 0.9,
    transparent: true, opacity: 0, roughness: 0.6,
  }));
  foam.position.set(7.55, 5.35, 6.5);
  foam.visible = false;
  g.add(foam);
  items.foam = foam;

  /* ── real tank construction: liners, welds, baffles, pickup, float ── */
  const linerM = mat(0x4a525c, 0.75, 0.35);
  g.add(at(box(0.05, 3.9, 4.7, linerM), 4.76, 2.95, 6.0));       // west inner face
  g.add(at(box(4.7, 3.9, 0.05, linerM), 7.0, 2.95, 3.76));       // north inner face
  g.add(at(box(0.05, 3.9, 4.7, linerM), 9.24, 2.95, 6.0));       // east inner face
  for (const [wx, wz] of [[4.79, 3.79], [9.21, 3.79], [4.79, 8.21], [9.21, 8.21]]) {
    const weld = cyl(0.022, 0.022, 3.9, M.steel, 6);
    weld.position.set(wx, 2.95, wz);
    g.add(weld);
  }
  const weldTop = cyl(0.02, 0.02, 4.5, M.steel, 6);
  weldTop.rotation.z = Math.PI / 2;
  weldTop.position.set(7.0, 4.8, 3.8);
  g.add(weldTop);
  // transverse baffles with porthole stacks (edge-on from the south cut)
  for (const bx of [5.9, 8.1]) {
    g.add(at(box(0.07, 3.7, 4.5, mat(0x39404a, 0.7, 0.5)), bx, 3.0, 6.0));
    for (const [py, pz] of [[4.0, 5.0], [2.9, 6.0], [4.0, 7.0]]) {
      const hole = cyl(0.24, 0.24, 0.09, mat(0x10141a, 0.9), 16);
      hole.rotation.z = Math.PI / 2;
      hole.position.set(bx, py, pz);
      g.add(hole);
      const rim = new T.Mesh(new T.TorusGeometry(0.24, 0.03, 8, 20), M.steel);
      rim.rotation.y = Math.PI / 2;
      rim.position.set(bx + 0.05, py, pz);
      g.add(rim);
    }
  }
  // inner ribs on the north wall
  for (const ry of [2.0, 3.0, 4.0]) g.add(at(box(4.6, 0.1, 0.06, M.graphite), 7.0, ry, 3.84));
  // sediment layer at the bottom of the fuel
  g.add(at(box(4.3, 0.3, 4.3, mat(0x6b4a12, 0.95, 0.05)), 7.0, 1.16, 6.0));
  // pickup pipe with strainer + wall outlet boss
  const pick = cyl(0.085, 0.085, 4.0, M.alu, 12);
  pick.position.set(8.7, 3.15, 6.7);
  g.add(pick);
  g.add(at(cyl(0.13, 0.11, 0.28, M.graphite, 12), 8.7, 1.3, 6.7));
  const pickRun = cyl(0.085, 0.085, 0.95, M.alu, 12);
  pickRun.rotation.z = Math.PI / 2;
  pickRun.position.set(9.2, 4.5, 6.7);
  g.add(pickRun);
  g.add(at(cyl(0.15, 0.15, 0.08, M.brass, 12), 9.45, 4.5, 6.7));   // flange
  const boss = cyl(0.12, 0.12, 0.3, M.brass, 8);
  boss.rotation.z = Math.PI / 2;
  boss.position.set(9.6, 4.5, 6.7);
  g.add(boss);
  const bossNut = cyl(0.17, 0.17, 0.1, M.steel, 6);
  bossNut.rotation.z = Math.PI / 2;
  bossNut.position.set(9.78, 4.5, 6.7);
  g.add(bossNut);
  // in-tank sender/feed module through the top skin + feed & return lines
  // arcing west toward the car (the tank belongs to the vehicle)
  const modFlange = cyl(0.46, 0.46, 0.1, M.steel, 22);
  modFlange.position.set(8.7, 5.05, 6.7);
  g.add(modFlange);
  const modCan = cyl(0.36, 0.36, 0.5, M.alu, 20);
  modCan.position.set(8.7, 5.35, 6.7);
  g.add(modCan);
  const modCap = cyl(0.39, 0.39, 0.07, M.emerald, 20);
  modCap.position.set(8.7, 5.63, 6.7);
  g.add(modCap);
  g.add(at(box(0.24, 0.16, 0.18, M.graphite), 8.7, 5.74, 7.02));     // connector
  for (const fx of [8.45, 8.95]) {
    const fit = cyl(0.09, 0.09, 0.3, M.brass, 10);
    fit.position.set(fx, 5.8, 6.5);
    g.add(fit);
    g.add(at(cyl(0.13, 0.13, 0.08, M.steel, 6), fx, 5.97, 6.5));
  }
  const feedPts = [[8.45, 6.0, 6.5], [8.0, 5.8, 5.8], [7.6, 5.4, 5.1], [7.3, 4.95, 4.6]];
  g.add(tube(feedPts, 0.085, M.rubber, 30, 8));
  const retPts = [[8.95, 6.0, 6.5], [8.55, 5.85, 5.6], [8.1, 5.45, 4.9], [7.8, 4.95, 4.4]];
  g.add(tube(retPts, 0.07, M.rubber, 30, 8));
  for (const [ex, ez] of [[7.3, 4.6], [7.8, 4.4]]) {
    const nut = cyl(0.12, 0.12, 0.14, M.brass, 6);
    nut.position.set(ex, 4.9, ez);
    nut.rotation.x = 0.7;
    g.add(nut);
  }
  // float on a guide rail: ball rides the fuel surface
  const rail = cyl(0.025, 0.025, 4.3, M.steel, 8);
  rail.position.set(9.25, 3.35, 7.45);
  g.add(rail);
  const floatBall = ball(0.13, M.bone, 12);
  floatBall.position.set(8.95, -5, 7.45);
  floatBall.visible = false;
  g.add(floatBall);
  const floatCarriage = new T.Mesh(new T.TorusGeometry(0.06, 0.02, 6, 14), M.steel);
  floatCarriage.rotation.y = Math.PI / 2;
  floatCarriage.position.set(9.25, -5, 7.45);
  floatCarriage.visible = false;
  g.add(floatCarriage);
  const floatArm = cyl(0.02, 0.02, 0.3, M.steel, 6);
  floatArm.rotation.z = Math.PI / 2;
  floatArm.position.set(9.1, -5, 7.45);
  floatArm.visible = false;
  g.add(floatArm);
  items.floatBall = floatBall;
  items.floatCarriage = floatCarriage;
  items.floatArm = floatArm;
  return g;
}

/* ═══════════════ DRUM + GANTRY + DECK DRESSING ═══════════════ */
function buildStage(items) {
  const g = new T.Group();

  /* elliptical drum plinth (new silhouette) */
  const drum = cyl(1, 1, 0.9, M.deckDark ?? M.concreteFine, 48);
  drum.scale.set(11.4, 1, 4.4);
  drum.position.set(15.5, 0.45, 6.0);
  drum.receiveShadow = true;
  drum.castShadow = true;
  g.add(drum);
  const deck = cyl(1, 1, 0.06, M.concreteFine, 48);
  deck.scale.set(11.3, 1, 4.3);
  deck.position.set(15.5, 0.93, 6.0);
  deck.receiveShadow = true;
  g.add(deck);
  // amber runway stripe under the suspended nozzle (new design element)
  g.add(at(box(17.6, 0.02, 0.8, M.amber), 15.9, 0.97, 6.0));
  g.add(at(box(17.6, 0.02, 0.1, emissive(0xffe9b0, 0.7)), 15.9, 0.98, 6.0));
  // hazard chevron strip along the drum's south edge
  const hazard = new T.Mesh(new T.PlaneGeometry(18, 0.42), fresh({
    map: canvasTex('hazard-v2', 512, 64, (c, w, h) => {
      c.fillStyle = '#141a20'; c.fillRect(0, 0, w, h);
      for (let x = -h; x < w + h; x += 44) {
        c.fillStyle = '#f0a11d';
        c.beginPath();
        c.moveTo(x, h); c.lineTo(x + h * 0.7, 0); c.lineTo(x + h * 0.7 + 20, 0);
        c.lineTo(x + 20, h); c.closePath(); c.fill();
      }
    }), roughness: 0.8,
  }));
  hazard.position.set(15.5, 0.6, 10.32);
  g.add(hazard);
  // KEEP CLEAR roundel + cone on the deck (tip-zone foreground)
  const roundel = decal(2.4, 2.4, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#f0a11d';
    c.beginPath(); c.arc(w / 2, h / 2, w * 0.46, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#141a20';
    c.beginPath(); c.arc(w / 2, h / 2, w * 0.36, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#f0a11d';
    c.font = '800 34px system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('KEEP', w / 2, h * 0.42);
    c.fillText('CLEAR', w / 2, h * 0.6);
  }, 'keep-clear-v2', 0.975);
  roundel.position.set(12.6, 0.975, 8.7);
  roundel.rotation.z = 0.3;
  g.add(roundel);
  const cone = new T.Mesh(new T.ConeGeometry(0.34, 0.9, 12), M.amber);
  cone.position.set(11.4, 1.4, 9.1);
  cone.castShadow = true;
  g.add(cone);
  g.add(at(cyl(0.4, 0.4, 0.05, M.graphite, 12), 11.4, 0.99, 9.1));

  /* gantry: four legs, two portals, a spine — the nozzle HANGS from it */
  const legM = M.graphite;
  for (const [lx, lz] of [[9.8, 2.5], [9.8, 9.5], [18.2, 2.5], [18.2, 9.5]]) {
    const leg = box(0.55, 7.6, 0.55, legM, lx, 4.7, lz);
    leg.castShadow = true;
    g.add(leg);
    g.add(at(box(0.7, 0.5, 0.7, M.graphitePaint), lx, 1.15, lz));      // foot
    g.add(at(box(0.58, 0.2, 0.58, M.amber), lx, 7.9, lz));             // amber cap band
  }
  for (const px of [9.8, 18.2]) {
    g.add(at(box(0.34, 0.4, 7.6, legM), px, 8.5, 6.0));                // crossbeam
    // X-braces on both faces
    for (const z0 of [2.5, 9.5]) {
      const brace = rod([px, 5.4, 6.0], [px, 8.3, z0], 0.05, M.steel);
      g.add(brace);
    }
  }
  g.add(at(box(17.6, 0.44, 0.36, legM), 15.9, 8.78, 6.0));            // spine beam
  // suspension rods + saddle clamps down onto the nozzle
  for (const rx of [8.6, 13.0, 16.2, 19.6, 23.2]) {
    const topY = rx > 17.4 && rx < 22 ? 7.0 : (rx >= 22 ? 6.4 : 6.2);
    g.add(at(cyl(0.045, 0.045, 8.6 - topY, M.steel, 8), rx, (8.6 + topY) / 2, 6.0));
    g.add(at(box(0.3, 0.12, 0.5, M.graphite), rx, topY + 0.05, 6.0));  // clamp
  }

  /* supply post east (kept, restyled) */
  const post = box(1.6, 2.6, 2.2, M.graphitePaint, 27.4, 1.3, 6.0);
  post.castShadow = true;
  g.add(post);
  g.add(at(box(1.7, 0.18, 2.3, M.amber), 27.4, 2.66, 6.0));
  const postSign = sign(1.3, 0.8, (c, w, h) => {
    c.fillStyle = '#141a20'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#57d98f';
    c.font = '800 40px system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('ON', w / 2, h * 0.34);
    c.fillText('FLOW', w / 2, h * 0.72);
  }, {emissive: 0.4});
  postSign.position.set(27.4, 1.6, 7.12);
  g.add(postSign);
  // drum-edge AO pools + deck plaque
  const aoDraw = (c, w, h) => {
    const gr = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.1, w / 2, h / 2, Math.min(w, h) * 0.5);
    gr.addColorStop(0, 'rgba(8,10,14,0.5)');
    gr.addColorStop(0.6, 'rgba(8,10,14,0.22)');
    gr.addColorStop(1, 'rgba(8,10,14,0)');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
  };
  for (const [k, w, h, x, z] of [
    ['ao-post-v2', 2.4, 2.4, 27.4, 6.0],
    ['ao-cone-v2', 1.1, 1.1, 11.4, 9.1],
  ]) {
    const d = decal(w, h, aoDraw, k, 0.017);
    d.position.set(x, 0.017, z);
    g.add(d);
  }

  /* supply line: tank outlet boss → drop → run east along the deck → riser
     into the supply post (fuel physically travels tank → post → nozzle) */
  const deckPts = [
    [9.85, 4.5, 6.7], [10.3, 2.4, 6.7], [10.9, 1.2, 6.7],
    [14.0, 1.15, 6.7], [20.0, 1.15, 6.7], [26.0, 1.15, 6.7],
    [26.9, 1.3, 6.72], [27.3, 2.1, 6.7], [27.4, 2.5, 6.55],
  ];
  const deckPipe = tube(deckPts, 0.07, M.steel, 72, 10);
  deckPipe.castShadow = true;
  g.add(deckPipe);
  for (const sx of [14.0, 20.0]) {
    g.add(at(box(0.14, 0.14, 0.2, M.graphite), sx, 1.02, 6.7));   // saddle feet
  }
  const deckCurve = new T.CatmullRomCurve3(deckPts.map(p => new T.Vector3(...p)));
  const deckBead = ball(0.09, emissive(0xf7b23c, 2.4));
  deckBead.visible = false;
  g.add(deckBead);
  items.deckCurve = deckCurve;
  items.deckBead = deckBead;
  return g;
}

/* ═══════════════ ASSEMBLY ═══════════════ */
export function buildExhibit(scene) {
  const items = {};
  const group = new T.Group();
  const stage = buildStage(items);
  const nozzle = buildNozzle(items);
  nozzle.position.set(7.2, 5.7, 6.0);
  const tank = buildTank(items);
  group.add(stage, nozzle, tank);

  /* lights: two heroes + click flash */
  const heroA = new T.PointLight(0xfff1d8, 55, 16, 1.7);
  heroA.position.set(13.0, 10.5, 13.0);
  group.add(heroA);
  const heroB = new T.PointLight(0xd8ecff, 75, 18, 1.7);
  heroB.position.set(20.0, 9.0, 11.5);
  group.add(heroB);
  const clickLight = new T.PointLight(0xffffff, 0, 10, 1.6);
  clickLight.position.set(21.3, 7.7, 7.1);
  group.add(clickLight);
  scene.add(group);

  const CHEV_UP = new T.Vector3(1, 0, 0);

  function update(state) {
    const t = state.t;
    const chWin = (a, b) =>
      Math.max(0, Math.min(1, (t - a) / 0.8)) * Math.max(0, Math.min(1, (b - t) / 0.8));

    /* fuel flow: discs travel butt → tip (amber-gold fuel) */
    const phase = t * 0.6;
    for (let i = 0; i < items.flow.length; i++) {
      const seg = items.flow[i];
      const u = (phase + i / items.flow.length) % 1;
      seg.position.x = 7.2 - u * 7.2;
      seg.position.y = -0.1;
      seg.visible = state.flow;
    }
    if (items.flow.length && items.flow[0].material) {
      items.flow[0].material.emissiveIntensity = 2.0 + 1.7 * chWin(26.86, 45.07);
    }
    // the tethered filler cap swings gently on the pipe
    if (items.neckCap) items.neckCap.rotation.z = Math.sin(t * 1.25) * 0.05;
    // supply beads: fuel runs tank → post → nozzle while the pump is on
    if (items.deckBead && items.buttBead) {
      const on = state.flow && t > 5.6;
      items.deckBead.visible = on;
      items.buttBead.visible = on;
      if (on) {
        items.deckBead.position.copy(items.deckCurve.getPointAt((t * 0.3) % 1));
        items.buttBead.position.copy(items.buttCurve.getPointAt((t * 0.3 + 0.4) % 1));
      }
    }
    if (items.fuel && items.fuel.material) {
      items.fuel.material.emissiveIntensity = 0.45 + 0.55 * chWin(45.07, 66.61);
    }

    /* sensing passage: air pulse + chevrons (hole → handle) */
    if (items.senseCore) {
      items.senseCore.material.emissiveIntensity = state.airDraw
        ? 1.1 + 0.9 * Math.sin(t * 9.5)
        : 0.35;
    }
    if (items.senseTube) {
      items.senseTube.material.emissiveIntensity = state.airDraw ? 0.35 : 0.1;
    }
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

    /* hero halo: pulses, flares on clicks, dies when covered */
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

    /* foam as the surface reaches the hole, fades with the wave */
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

    /* 'the airflow gets blocked' — white puff at the hole (49.13) */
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

    /* outlet pulse on 'big opening' */
    if (items.outletPulse) {
      const ou = (t - TIMES.outlet) / 1.1;
      if (ou >= 0 && ou < 1) {
        items.outletPulse.visible = true;
        items.outletPulse.material.opacity = 0.85 * (1 - ou);
        const s = 1 + ou * 0.8;
        items.outletPulse.scale.set(1, s, s);
      } else items.outletPulse.visible = false;
    }

    /* passage sweep: story wave (21.5), pressure change (50.8–54.0), press */
    if (items.sweep && items.senseCurve) {
      let u = -1;
      if (t >= 21.5 && t <= 22.7) u = (t - 21.5) / 1.2;
      else if (t >= 50.8 && t < 54.0) u = (t - 50.8) / 3.2;
      else if (t >= TIMES.press && t < TIMES.press + 0.58) u = (t - TIMES.press) / 0.58;
      if (u < 0) items.sweep.visible = false;
      else {
        items.sweep.visible = true;
        items.sweep.position.copy(items.senseCurve.getPointAt(Math.min(1, u)));
      }
    }

    /* venturi speed lines + squeeze rings */
    const inVent = t > TIMES.venturi - 1.2 && t < TIMES.drawAir + 1.0;
    if (items.speed) {
      for (let i = 0; i < items.speed.length; i++) {
        const sl = items.speed[i];
        if (!inVent || !state.flow) { sl.visible = false; continue; }
        sl.visible = true;
        const u = (t * 1.7 + i / items.speed.length) % 1;
        const x = 9.3 - u * 9.0;
        sl.position.set(x, 0.05 * Math.sin(u * 12 + i), 0.05 * Math.cos(u * 9 + i));
        sl.scale.x = 1 + 1.4 * Math.exp(-(((x - 6.49) / 1.5) ** 2));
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
    if (items.ventRing) {
      items.ventRing.material.emissiveIntensity = 0.7 + 0.5 * Math.sin(t * 4.2);
    }

    /* fuel rises until it covers the tiny opening, then holds */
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
    // float + carriage ride the fuel surface up the guide rail
    if (items.floatBall) {
      const up = state.riser > 0.03;
      items.floatBall.visible = up;
      items.floatCarriage.visible = up;
      items.floatArm.visible = up;
      if (up) {
        const surf = 0.98 + 4.6 * (0.04 + 0.94 * state.riser) + 0.07;
        items.floatBall.position.y = surf;
        items.floatCarriage.position.y = surf;
        items.floatArm.position.y = surf;
        items.floatBall.rotation.z = Math.sin(t * 3.1) * 0.06;
      }
    }

    /* diaphragm: held by the draw, pushed by the pressure wave */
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
      items.diaphragm.position.x = 11.17 + push;
      items.diaphragm.rotation.y = push * 0.8;
    }
    /* spring releases */
    if (items.springGroup) {
      let s = 1;
      if (state.springRelease) {
        const u = Math.min(1, (t - TIMES.spring) / 0.3);
        s = 1 - 0.26 * (u * u * (3 - 2 * u));
        if (t > TIMES.spring + 0.3) {
          s += 0.02 * Math.sin((t - TIMES.spring - 0.3) * 16) * Math.exp(-(t - TIMES.spring - 0.3) * 3);
        }
      }
      items.springGroup.scale.x = s;
    }
    /* latch drops, then the trigger swings back */
    if (items.latch) {
      let a = 0;
      if (state.springRelease) {
        const u = Math.min(1, (t - TIMES.spring) / 0.22);
        a = -0.38 * (u * u * (3 - 2 * u));
      }
      items.latch.rotation.z = a;
    }
    if (items.trigger) {
      let a = 0;
      if (state.triggerRelease) {
        const u = Math.min(1, (t - TIMES.trigger) / 0.28);
        a = 0.55 * (u * u * (3 - 2 * u));
        if (t > TIMES.trigger + 0.28) {
          a += 0.03 * Math.sin((t - TIMES.trigger - 0.28) * 15) * Math.exp(-(t - TIMES.trigger - 0.28) * 3.5);
        }
      }
      items.trigger.rotation.z = a;
    }
    /* valve snaps shut */
    if (items.poppet) {
      let x = 14.23;
      if (state.valveShut) {
        const u = Math.min(1, (t - TIMES.snap) / 0.16);
        x = 14.23 - 0.22 * (u * u * (3 - 2 * u));
        if (t > TIMES.snap + 0.16) {
          x += 0.015 * Math.sin((t - TIMES.snap - 0.16) * 40) * Math.exp(-(t - TIMES.snap - 0.16) * 8);
        }
      }
      items.poppet.position.x = x;
    }
    if (items.poppetSpring && items.poppet) {
      const gap = 14.5 - (items.poppet.position.x + 0.035);
      items.poppetSpring.scale.x = Math.max(0.4, gap / 0.455);
    }
    /* the CLICK light kick */
    if (clickLight) {
      const cdt = t - TIMES.click;
      clickLight.intensity = cdt >= 0 && cdt < 0.4 ? 90 * Math.exp(-cdt * 7) : 0;
    }
  }

  update({
    t: 0, flow: false, airDraw: false, riser: 0, covered: false, pressure: false,
    springRelease: false, triggerRelease: false, valveShut: false, clicked: false,
  });

  return {
    group,
    stats: {cutaways: 2, mechanismParts: ['diaphragm', 'spring', 'latch', 'trigger', 'valve'], scale: '30:1', staging: 'gantry', tank: 'car-tank-55l', rear: 'hose-barb'},
    update,
  };
}
