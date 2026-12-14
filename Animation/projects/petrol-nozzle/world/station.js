/**
 * Forecourt — FROM SCRATCH (pass 10): slatted pergola on graphite columns,
 * two slim monolith pumps with live screens, an emerald fastback being
 * filled (hose + inserted nozzle), a glass service garage west, a price
 * pylon north, cypress spires, and the narration's picture beats:
 * signal rings → flap → NOPE! stamp → STOPPED displays.
 */
import {
  T, mat, fresh, emissive, box, cyl, ball, at, rod, tube,
  canvasTex, sign, decal, M, rng,
} from './kit.js';

/* ── ground & markings ─────────────────────────────────────────────── */
function buildGround(g) {
  const asphalt = new T.Mesh(new T.PlaneGeometry(240, 240), M.asphalt);
  asphalt.rotation.x = -Math.PI / 2;
  asphalt.receiveShadow = true;
  g.add(asphalt);

  // forecourt apron under canopy + journey
  const apron = new T.Mesh(new T.PlaneGeometry(17, 11), M.concrete);
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(-7.5, 0.006, -7.6);
  apron.receiveShadow = true;
  g.add(apron);

  // north pavement + street
  const pavement = box(46, 0.16, 1.7, M.kerb, -4, 0.08, -12.6);
  pavement.receiveShadow = true;
  g.add(pavement);
  const street = new T.Mesh(new T.PlaneGeometry(60, 5.4), fresh({
    map: canvasTex('street-new', 256, 64, (c, w, h) => {
      c.fillStyle = '#565b61'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#d8d3b8';
      for (let x = 8; x < w; x += 44) c.fillRect(x, h / 2 - 2, 26, 4);
    }), roughness: 0.96,
  }));
  street.rotation.x = -Math.PI / 2;
  street.position.set(-4, 0.01, -14.9);
  g.add(street);

  // diagonal hatch bay where the hero car stands (new marking language)
  const hatch = decal(7.4, 4.6, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = 'rgba(226,214,160,0.85)';
    c.lineWidth = 7;
    for (let x = -h; x < w + h; x += 34) {
      c.beginPath(); c.moveTo(x, h); c.lineTo(x + h, 0); c.stroke();
    }
    c.strokeStyle = 'rgba(238,230,190,0.95)';
    c.lineWidth = 9;
    c.strokeRect(6, 6, w - 12, h - 12);
  }, 'bay-hatch-new', 0.013);
  hatch.position.set(0.5, 0.013, -6);
  g.add(hatch);

  // zebra crossing west end of the street
  for (let i = 0; i < 5; i++) {
    const bar = box(0.6, 0.014, 4.4, M.paintWhite, -10.2 + i * 0.95, 0.016, -14.9);
    g.add(bar);
  }

  // one bold journey arrow pointing east across the forecourt
  const arrow = decal(3.4, 2.2, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = 'rgba(235,226,180,0.9)';
    c.beginPath();
    c.moveTo(w * 0.9, h * 0.5);
    c.lineTo(w * 0.5, h * 0.12);
    c.lineTo(w * 0.5, h * 0.32);
    c.lineTo(w * 0.08, h * 0.32);
    c.lineTo(w * 0.08, h * 0.68);
    c.lineTo(w * 0.5, h * 0.68);
    c.lineTo(w * 0.5, h * 0.88);
    c.closePath();
    c.fill();
  }, 'arrow-east-new', 0.014);
  arrow.position.set(-3.4, 0.014, -2.2);
  g.add(arrow);
}

/* ── pergola canopy: white slats on graphite beams ─────────────────── */
function buildPergola(g) {
  const beamM = M.graphite;
  // two long beams
  g.add(at(box(14.4, 0.3, 0.34, beamM), -8, 4.78, -11.4));
  g.add(at(box(14.4, 0.3, 0.34, beamM), -8, 4.78, -4.6));
  // six white slats across (the roof — SOLID 'pergola roof')
  for (let i = 0; i < 6; i++) {
    const slat = box(0.62, 0.22, 8.2, M.paintWhite, -14.2 + i * 2.44, 5.16, -8);
    slat.receiveShadow = true;
    slat.castShadow = true;
    g.add(slat);
  }
  // four round graphite columns (SOLIDS: pergola col ×4)
  for (const [cx, cz] of [[-13.9, -10.9], [-2.1, -10.9], [-13.9, -5.1], [-2.1, -5.1]]) {
    const col = cyl(0.28, 0.32, 5.0, beamM, 14);
    col.position.set(cx, 2.5, cz);
    col.castShadow = true;
    g.add(col);
    g.add(at(cyl(0.42, 0.46, 0.16, M.graphite, 14), cx, 0.08, cz));
  }
}

/* ── monolith pump with live screen ────────────────────────────────── */
function screenArt(text, glow) {
  return function (c, w, h) {
    c.fillStyle = '#101418';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = glow;
    c.lineWidth = 6;
    c.strokeRect(5, 5, w - 10, h - 10);
    c.fillStyle = glow;
    c.font = '700 44px system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, w / 2, h / 2 + 2);
  };
}

function buildPump(g, x) {
  const pump = new T.Group();
  pump.add(at(box(1.24, 0.16, 1.0, M.concreteFine), 0, 0.08, 0));
  const tower = box(0.95, 2.3, 0.75, M.graphitePaint, 0, 1.31, 0);
  tower.castShadow = true;
  pump.add(tower);
  // amber crown strip
  pump.add(at(box(0.97, 0.1, 0.77, emissive(0xf0a11d, 0.9)), 0, 2.4, 0));
  // twin screens: READY ⇄ STOPPED
  const ready = sign(0.68, 0.44, screenArt('READY', '#f0a11d'), {emissive: 0.5});
  ready.position.set(0, 1.86, 0.39);
  pump.add(ready);
  const stopped = sign(0.68, 0.44, screenArt('STOPPED', '#57d98f'), {emissive: 0.5});
  stopped.position.set(0, 1.86, 0.395);
  stopped.visible = false;
  pump.add(stopped);
  // holster arm + resting mini nozzle on the east face
  pump.add(at(box(0.14, 0.6, 0.22, M.graphite), 0.54, 1.5, 0.1));
  const mini = cyl(0.05, 0.05, 0.5, M.alu, 10);
  mini.rotation.z = -0.5;
  mini.position.set(0.62, 1.7, 0.1);
  pump.add(mini);
  pump.add(at(box(0.1, 0.26, 0.12, M.graphitePaint), 0.66, 1.5, 0.1));
  // side vents
  for (let v = 0; v < 3; v++) {
    pump.add(at(box(0.03, 0.06, 0.5, M.graphite), -0.49, 0.7 + v * 0.16, 0));
  }
  pump.position.set(x, 0, -6.5);
  pump.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.add(pump);
  return {group: pump, ready, stopped};
}

/* ── the hero car: emerald fastback, mid-fill ──────────────────────── */
function buildCar(g) {
  const car = new T.Group();
  const em = M.emerald;

  const skirt = box(4.4, 0.34, 1.94, M.graphitePaint, 0, 0.33, 0);
  const body = box(4.6, 0.72, 1.9, em, 0, 0.82, 0);
  const bonnet = box(1.5, 0.1, 1.72, em, 1.45, 1.2, 0);
  const boot = box(0.9, 0.12, 1.74, M.emeraldDeep, -1.75, 1.2, 0);
  const lip = box(0.34, 0.09, 1.7, M.graphite, -2.2, 1.32, 0);
  car.add(skirt, body, bonnet, boot, lip);

  // cabin: wedge greenhouse with sloped screen + fastback rear glass
  const cabin = box(2.1, 0.56, 1.6, M.emeraldDeep, -0.2, 1.5, 0);
  const screen = box(1.05, 0.05, 1.56, M.glass, 0.72, 1.44, 0);
  screen.rotation.z = 0.52;
  const rearGlass = box(1.35, 0.05, 1.56, M.glass, -1.3, 1.4, 0);
  rearGlass.rotation.z = -0.6;
  car.add(cabin, screen, rearGlass);
  for (const z of [0.82, -0.82]) {
    car.add(at(box(1.7, 0.4, 0.05, M.glass), -0.25, 1.5, z));
    car.add(at(box(0.22, 0.1, 0.14, M.graphite), 0.9, 1.42, z * 1.06));  // mirrors
  }

  // wheels
  for (const [wx, wz] of [[1.5, 0.97], [1.5, -0.97], [-1.5, 0.97], [-1.5, -0.97]]) {
    const tyre = cyl(0.37, 0.37, 0.24, M.tyre, 18);
    tyre.rotation.x = Math.PI / 2;
    tyre.position.set(wx, 0.37, wz);
    car.add(tyre);
    const hub = cyl(0.19, 0.19, 0.26, M.alu, 12);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(wx, 0.37, wz);
    car.add(hub);
  }

  // light bars (day: unlit amber / deep red)
  car.add(at(box(0.07, 0.13, 1.5, mat(0xe8a33c, 0.3, 0.4)), 2.28, 0.98, 0));
  car.add(at(box(0.07, 0.13, 1.5, mat(0x8e2721, 0.35, 0.3)), -2.3, 1.0, 0));

  // filler assembly on the rear-left quarter (narration contract point)
  const fill = new T.Group();
  fill.position.set(-1.5, 1.0, 0.94);
  const flapPivot = new T.Group();
  const flap = box(0.36, 0.32, 0.05, em, 0, 0, 0);
  flapPivot.add(flap);
  flapPivot.position.set(0, 0, 0.02);
  fill.add(flapPivot);
  // real pistol-grip petrol nozzle, inserted on the knock (5.1 → 5.6)
  const nozzleIn = new T.Group();
  const spout = tube([
    [0, 0.04, -0.16], [0, 0.05, 0.1], [0, 0.02, 0.42],
  ], 0.045, M.alu, 16, 8);
  nozzleIn.add(spout);
  const tipRing = new T.Mesh(new T.TorusGeometry(0.055, 0.016, 8, 20), M.chrome);
  tipRing.position.set(0, 0.04, -0.1);
  nozzleIn.add(tipRing);
  nozzleIn.add(at(box(0.15, 0.19, 0.4, M.graphitePaint), 0, 0.05, 0.62));       // body
  nozzleIn.add(at(box(0.17, 0.21, 0.14, M.amber), 0, 0.05, 0.87));              // amber boot
  nozzleIn.add(at(box(0.13, 0.07, 0.22, M.alu), 0, 0.16, 0.5));                 // horn
  const guardPts = [];
  for (let i = 0; i <= 6; i++) {                                                // trigger guard
    const u = i / 6;
    guardPts.push(new T.Vector3(
      0,
      (1 - u) * (1 - u) * -0.05 + 2 * (1 - u) * u * -0.30 + u * u * -0.14,
      (1 - u) * (1 - u) * 0.48 + 2 * (1 - u) * u * 0.60 + u * u * 0.76));
  }
  nozzleIn.add(tube(guardPts, 0.018, M.graphite, 14, 6));
  nozzleIn.add(at(box(0.05, 0.12, 0.045, M.alu), 0, -0.08, 0.6));               // trigger
  const grip = box(0.12, 0.3, 0.16, M.graphitePaint, 0, -0.26, 0.75);           // grip
  grip.rotation.x = 0.3;
  nozzleIn.add(grip);
  for (const gy of [-0.18, -0.26, -0.34]) {
    nozzleIn.add(at(box(0.13, 0.025, 0.17, M.graphite), 0, gy, 0.75 + gy * 0.3));
  }
  const swivel = cyl(0.05, 0.055, 0.1, M.brass, 6);                              // hose swivel
  swivel.position.set(0, -0.43, 0.88);
  swivel.rotation.x = 0.3;
  nozzleIn.add(swivel);
  nozzleIn.position.z = 0.55;                                                    // withdrawn until the knock
  fill.add(nozzleIn);
  const cap = cyl(0.07, 0.07, 0.04, M.graphite, 12);
  cap.rotation.x = Math.PI / 2;
  cap.position.set(0.3, -0.12, 0.05);
  fill.add(cap);
  car.add(fill);

  car.position.set(0.5, 0, -6);
  car.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.add(car);

  /* NOPE! stamp — two crossed bars that slam on at t7.34 */
  const stampM = emissive(0xd8352a, 1.6);
  const stamp = new T.Group();
  for (const rz of [0.72, -0.72]) {
    const bar = box(1.05, 0.17, 0.06, stampM);
    bar.rotation.z = rz;
    stamp.add(bar);
  }
  stamp.position.set(1.4, 1.15, -4.7);
  stamp.scale.setScalar(0.001);
  g.add(stamp);

  /* signal rings: 'does your car send it a signal?' — travel to the pump */
  const rings = [];
  for (let i = 0; i < 4; i++) {
    const ring = new T.Mesh(new T.TorusGeometry(0.3, 0.035, 8, 26),
      emissive(0x66e0ff, 1.6, {transparent: true, opacity: 0.9}));
    ring.visible = false;
    g.add(ring);
    rings.push(ring);
  }

  /* feed hose: pump holster → ground sag → up into the nozzle swivel,
     with amber fuel-pulse beads travelling pump → car while fuel flows */
  const hosePts = [
    [-4.36, 1.1, -6.42], [-3.9, 0.58, -6.18], [-3.2, 0.3, -5.88],
    [-2.3, 0.32, -5.5], [-1.7, 0.34, -4.9], [-1.3, 0.44, -4.46],
    [-1.0, 0.58, -4.18],
  ];
  const hose = tube(hosePts, 0.05, M.rubber, 56, 10);
  hose.castShadow = true;
  g.add(hose);
  const hoseCurve = new T.CatmullRomCurve3(hosePts.map(p => new T.Vector3(...p)));
  const beads = [];
  for (let i = 0; i < 2; i++) {
    const bead = ball(0.07, emissive(0xf7b23c, 2.4));
    bead.visible = false;
    g.add(bead);
    beads.push(bead);
  }

  return {car, fill, flapPivot, cap, stamp, rings, nozzleIn, beads, hoseCurve};
}

/* ── backdrop: glass garage west, price pylon north ────────────────── */
function buildBackdrop(g) {
  // service garage (west)
  const garage = new T.Group();
  const shell = box(9, 7, 9, M.bone, -19.5, 3.5, -10.5);
  shell.castShadow = true;
  garage.add(shell);
  garage.add(at(box(9.3, 0.5, 9.3, M.graphitePaint), -19.5, 7.2, -10.5));   // parapet
  // east face: glass band + roller shutter
  garage.add(at(box(0.1, 2.3, 7.4, M.glass), -14.96, 4.4, -10.5));
  const shutter = box(0.12, 2.7, 4.2, fresh({
    map: canvasTex('shutter', 64, 128, (c, w, h) => {
      c.fillStyle = '#9aa2ab'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#818a93';
      for (let y = 0; y < h; y += 8) c.fillRect(0, y, w, 3);
    }), roughness: 0.5, metalness: 0.7,
  }), -14.95, 1.45, -8.4);
  garage.add(shutter);
  const svc = sign(3.4, 0.7, (c, w, h) => {
    c.fillStyle = '#31363c'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f0a11d';
    c.font = '800 46px system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('SERVICE', w / 2, h / 2);
  }, {emissive: 0.35});
  svc.position.set(-14.9, 6.2, -10.5);
  svc.rotation.y = Math.PI / 2;
  garage.add(svc);
  g.add(garage);

  // price pylon (north edge of the forecourt)
  const pylon = new T.Group();
  pylon.add(at(box(1.15, 6.3, 1.15, M.graphitePaint), 0, 3.15, 0));
  pylon.add(at(box(1.3, 0.24, 1.3, emissive(0xf0a11d, 0.7)), 0, 6.4, 0));
  const price = sign(1.9, 1.5, (c, w, h) => {
    c.fillStyle = '#141a20'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#f0a11d'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = '#ece7db';
    c.font = '800 58px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillText('87.9', w / 2, h * 0.42);
    c.fillStyle = '#57d98f';
    c.font = '700 40px system-ui, sans-serif';
    c.fillText('OPEN 24H', w / 2, h * 0.76);
  }, {emissive: 0.45});
  price.position.set(0, 4.6, 0.62);
  pylon.add(price);
  pylon.position.set(7.8, 0, -15.9);
  pylon.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.add(pylon);

  // far street block (north, behind the street)
  const block = box(18, 7, 6, M.bone, 7, 3.5, -21);
  block.castShadow = true;
  g.add(block);
  g.add(at(box(18.3, 0.5, 6.3, M.graphitePaint), 7, 7.2, -21));
  for (let i = 0; i < 5; i++) {
    g.add(at(box(2.0, 1.6, 0.1, M.glass), 0.5 + i * 3.3, 4.4, -17.95));
  }
}

/* ── props: cypress spires, lamp, bollards, A-frame, pigeons ───────── */
function buildProps(g) {
  // cypress spires (new tree language) + one round tree
  for (const [tx, tz, h] of [[-22, -15.5, 5.2], [16.5, -14.5, 4.6], [-24, -24, 5.6]]) {
    const trunk = cyl(0.14, 0.18, 0.7, M.trunk, 8);
    trunk.position.set(tx, 0.35, tz);
    g.add(trunk);
    const spire = new T.Mesh(new T.ConeGeometry(0.85, h, 10), M.foliage);
    spire.position.set(tx, 0.7 + h / 2, tz);
    spire.castShadow = true;
    g.add(spire);
  }
  const rt = new T.Group();
  rt.add(at(cyl(0.2, 0.26, 1.6, M.trunk, 8), 0, 0.8, 0));
  for (const [ox, oy, oz, r] of [[0, 2.2, 0, 1.5], [-0.9, 1.8, 0.4, 1.0], [0.8, 1.9, -0.4, 1.1]]) {
    const crown = ball(r, M.foliage, 12);
    crown.position.set(ox, oy, oz);
    crown.castShadow = true;
    rt.add(crown);
  }
  rt.position.set(20, 0, -24);
  g.add(rt);

  // lamp + bollards along the pavement
  const lamp = cyl(0.09, 0.12, 5.4, M.graphite, 10);
  lamp.position.set(-13, 2.7, -12.5);
  lamp.castShadow = true;
  g.add(lamp);
  g.add(at(box(0.7, 0.16, 0.3, M.graphite), -12.7, 5.4, -12.5));
  g.add(at(box(0.5, 0.06, 0.2, emissive(0xf5efdc, 0.5)), -12.6, 5.3, -12.5));
  for (const bx of [-10.5, -7.5, -4.5]) {
    const bollard = cyl(0.07, 0.09, 0.85, M.graphite, 10);
    bollard.position.set(bx, 0.42, -11.9);
    bollard.castShadow = true;
    g.add(bollard);
    g.add(at(cyl(0.075, 0.075, 0.08, emissive(0xf0a11d, 0.6), 10), bx, 0.8, -11.9));
  }

  // A-frame sign on the forecourt edge
  const af = new T.Group();
  for (const rz of [0.24, -0.24]) {
    const panel = box(0.9, 1.2, 0.06, M.bone, 0, 0.6, rz * 2.4);
    panel.rotation.x = rz;
    af.add(panel);
  }
  const afFace = sign(0.7, 0.5, (c, w, h) => {
    c.fillStyle = '#ece7db'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#0f6b4f';
    c.font = '800 44px system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('OPEN', w / 2, h / 2);
  });
  afFace.position.set(0, 0.78, 0.16);
  af.add(afFace);
  af.position.set(3.4, 0, -2.4);
  af.rotation.y = -0.5;
  af.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.add(af);
}

function buildPigeons(g) {
  const flock = [];
  const grey = mat(0x8d939b, 0.9);
  const neck = mat(0x2f6f5e, 0.6, 0.3);
  for (const [px, pz, phase] of [[-12.2, -8.6, 0], [-7.8, -12.9, 2.1], [2.3, -2.7, 4.2]]) {
    const bird = new T.Group();
    const body = ball(0.1, grey, 10);
    body.scale.set(1.25, 0.9, 0.95);
    body.position.y = 0.13;
    bird.add(body);
    const head = ball(0.055, neck, 8);
    head.position.set(0.1, 0.24, 0);
    bird.add(head);
    const beak = new T.Mesh(new T.ConeGeometry(0.02, 0.07, 6), M.amber);
    beak.rotation.z = -Math.PI / 2;
    beak.position.set(0.17, 0.23, 0);
    bird.add(beak);
    const tail = box(0.14, 0.03, 0.08, grey, -0.14, 0.15, 0);
    tail.rotation.z = 0.25;
    bird.add(tail);
    bird.position.set(px, 0, pz);
    bird.traverse(o => { if (o.isMesh) o.castShadow = true; });
    bird.userData = {home: [px, pz], phase};
    g.add(bird);
    flock.push(bird);
  }
  return flock;
}

/* ── the attendant: a real figure at the filler, picture-driven idle ── */
function buildPerson(g) {
  const p = new T.Group();
  const skin = mat(0xc98d5e, 0.85);
  const shirt = M.bone, pants = M.graphitePaint;
  // shoes + legs (built facing −z, toward the car)
  for (const sx of [-0.12, 0.12]) {
    p.add(at(box(0.11, 0.07, 0.26, M.graphite), sx, 0.035, -0.06));
    p.add(at(box(0.14, 0.74, 0.16, pants), sx, 0.44, 0));
  }
  p.add(at(box(0.32, 0.16, 0.2, pants), 0, 0.87, 0));
  // torso on a hip pivot (breathing / lean)
  const torso = new T.Group();
  torso.position.y = 0.95;
  torso.add(at(box(0.37, 0.5, 0.23, shirt), 0, 0.26, 0));
  torso.add(at(box(0.09, 0.52, 0.02, M.amber), 0.1, 0.26, -0.125));   // safety sash
  torso.add(at(box(0.37, 0.06, 0.23, M.amber), 0, 0.04, 0));          // belt
  torso.add(at(box(0.1, 0.14, 0.02, M.graphite), -0.08, 0.3, -0.125)); // id badge
  p.add(torso);
  // head on its own pivot (glances to the pump)
  const head = new T.Group();
  head.position.y = 1.34;
  head.add(at(ball(0.115, skin), 0, 0.15, 0));
  const dome = new T.Mesh(
    new T.SphereGeometry(0.12, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), M.amber);
  dome.position.y = 0.17;
  head.add(dome);
  head.add(at(box(0.2, 0.03, 0.12, M.amber), 0, 0.17, -0.13));        // brim (north)
  head.add(at(box(0.03, 0.03, 0.02, M.graphite), -0.045, 0.16, -0.105));
  head.add(at(box(0.03, 0.03, 0.02, M.graphite), 0.045, 0.16, -0.105)); // eyes
  p.add(head);
  // right arm reaches the nozzle grip, left arm hangs
  const armR = new T.Group();
  armR.position.set(0.19, 1.32, 0);
  const upperR = cyl(0.05, 0.045, 0.3, shirt, 8);
  upperR.position.set(-0.02, -0.14, -0.07);
  upperR.rotation.x = 0.45;
  armR.add(upperR);
  const foreR = cyl(0.042, 0.04, 0.28, skin, 8);
  foreR.position.set(-0.05, -0.33, -0.17);
  foreR.rotation.x = 0.75;
  armR.add(foreR);
  armR.add(at(ball(0.052, skin), -0.07, -0.45, -0.28));               // hand on the grip
  p.add(armR);
  const armL = new T.Group();
  armL.position.set(-0.19, 1.32, 0);
  const upperL = cyl(0.05, 0.045, 0.3, shirt, 8);
  upperL.position.set(0.01, -0.15, 0.01);
  armL.add(upperL);
  const foreL = cyl(0.042, 0.04, 0.27, skin, 8);
  foreL.position.set(0.02, -0.42, 0.02);
  armL.add(foreL);
  armL.add(at(ball(0.05, skin), 0.02, -0.56, 0.03));
  p.add(armL);
  p.position.set(-0.85, 0, -4.35);
  p.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.add(p);
  return {group: p, torso, head};
}

/* ── assembly ──────────────────────────────────────────────────────── */
export function buildStation(scene) {
  const group = new T.Group();
  buildGround(group);
  buildPergola(group);
  const pump1 = buildPump(group, -9);
  const pump2 = buildPump(group, -5);
  const hero = buildCar(group);
  const attendant = buildPerson(group);
  buildBackdrop(group);
  buildProps(group);
  const flock = buildPigeons(group);
  scene.add(group);

  const update = (state) => {
    const t = state.t;
    // 'Does your car send it a signal?' — rings travel car → pump (3.15–5.6)
    for (let i = 0; i < hero.rings.length; i++) {
      const ring = hero.rings[i];
      const u = (t - 3.15 - i * 0.28) / 1.5;
      if (u <= 0 || u >= 1.15) { ring.visible = false; continue; }
      ring.visible = true;
      const p = Math.min(1, u);
      ring.position.set(0.5 - p * 4.9, 1.7 - p * 0.2, -6.2 - p * 0.25);
      const s = 0.5 + 0.5 * Math.sin(Math.min(1, u) * Math.PI);
      ring.scale.setScalar(0.6 + 0.6 * s);
      ring.material.opacity = 0.95 * Math.max(0, 1 - Math.max(0, u - 1) / 0.15);
      ring.quaternion.identity();
    }
    // flap pops open at the knock (5.1), nozzle slides in behind it (5.1–5.6),
    // cap tinkers (6.1)
    const open = Math.max(0, Math.min(1, (t - 5.1) / 0.4));
    hero.flapPivot.rotation.y = -1.05 * open * open * (3 - 2 * open);
    const ins = Math.max(0, Math.min(1, (t - 5.1) / 0.5));
    hero.nozzleIn.position.z = 0.55 * (1 - ins * ins * (3 - 2 * ins));
    const tap = t - 6.1;
    hero.cap.rotation.z = tap >= 0 && tap < 0.6 ? 0.5 * Math.sin(tap * 22) * Math.exp(-tap * 4) : 0;
    // fuel-pulse beads run pump → car while the fuel flows
    for (let i = 0; i < hero.beads.length; i++) {
      const bead = hero.beads[i];
      const on = state.flow && t > 5.6;
      bead.visible = on;
      if (on) {
        const u = ((t - 5.6) * 0.45 + i / hero.beads.length) % 1;
        bead.position.copy(hero.hoseCurve.getPointAt(u));
        const pump = 0.75 + 0.45 * Math.sin(t * 7 + i * 2);
        bead.scale.setScalar(pump);
      }
    }
    // the attendant: breathing, glances to the pump, click flinch, closing step
    const breath = Math.sin(t * 1.7) * 0.012;
    attendant.torso.position.y = 0.95 + breath;
    attendant.torso.rotation.x = 0.03 + Math.sin(t * 0.9) * 0.015;
    const glance =
      Math.max(0, Math.min(1, (t - 19.2) / 0.7)) * (1 - Math.max(0, Math.min(1, (t - 22.5) / 0.8))) +
      Math.max(0, Math.min(1, (t - 65.6) / 0.6)) * (1 - Math.max(0, Math.min(1, (t - 71.5) / 1.0)));
    attendant.head.rotation.y = Math.sin(t * 0.45) * 0.05 + glance * 0.55;
    let flinch = 0;
    for (const ct of [24.49, 64.19]) {
      const dt = t - ct;
      if (dt >= 0 && dt < 0.5) flinch += Math.sin(dt * 18) * Math.exp(-dt * 6) * 0.05;
    }
    const step = Math.max(0, Math.min(1, (t - 76.93) / 2.5));
    const stepEase = step * step * (3 - 2 * step);
    attendant.group.position.z = -4.35 + 0.35 * stepEase + flinch;
    attendant.head.rotation.x = 0.12 * stepEase;
    attendant.group.position.y = Math.abs(Math.sin(t * 1.6)) * 0.008 * (1 - stepEase * 0.6);
    // 'Nope!' stamp slams on (7.34), clears as we leave (8.6–9.2)
    const slam = Math.max(0, Math.min(1, (t - 7.34) / 0.16));
    const clear = 1 - Math.max(0, Math.min(1, (t - 8.6) / 0.6));
    const s = slam * slam * (3 - 2 * slam) * clear;
    hero.stamp.scale.setScalar(Math.max(0.001, s));
    hero.stamp.visible = s > 0.01;
    // STOPPED displays on both pumps once the click lands
    pump1.ready.visible = !state.stopped;
    pump1.stopped.visible = state.stopped;
    pump2.ready.visible = !state.stopped;
    pump2.stopped.visible = state.stopped;
    // pigeons: slow drift + peck bob (pure functions of t)
    for (const bird of flock) {
      const {home, phase} = bird.userData;
      const w = t * 0.35 + phase;
      bird.position.x = home[0] + Math.sin(w) * 0.55;
      bird.position.z = home[1] + Math.cos(w * 0.8) * 0.4;
      bird.rotation.y = Math.atan2(Math.cos(w) * 0.55 * 0.35, -Math.sin(w * 0.8) * 0.4 * 0.28);
      const peck = Math.max(0, Math.sin(t * 5 + phase * 2));
      bird.children[1].position.y = 0.24 - peck * 0.045;
      bird.children[1].rotation.z = peck * 0.5;
    }
  };

  update(stateAt0());
  return {
    group,
    stats: {pumps: 2, car: 'fastback', forecourt: 'pergola-day', attendant: 'fuel-attendant'},
    update,
  };
}

function stateAt0() {
  return {
    t: 0, stopped: false, flow: false, covered: false, clicked: false,
    riser: 0, airDraw: false, pressure: false, diaphragm: false,
    springRelease: false, triggerRelease: false, valveShut: false,
  };
}
