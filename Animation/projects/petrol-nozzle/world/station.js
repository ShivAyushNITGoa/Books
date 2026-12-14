/**
 * WORLD station — the warm day forecourt the film opens and closes on.
 * From-scratch rebuild: textured asphalt + concrete apron, brand canopy with
 * fascia and soffit, detailed pumps on a kerbed island, a properly wheeled
 * car with the hero filler, street/store/trees backdrop, and the two pigeons.
 * Every side the camera sees is finished. All motion = pure function of t.
 */
import {
  T, mat, fresh, emissive, box, cyl, ball, at, rod, tube, lathe,
  canvasTex, sign, decal, M, rng,
} from './kit.js';

/* ── texture painters ────────────────────────────────────────────────── */

function priceBoardTex() {
  return canvasTex('price-board', 1024, 192, (g, W, H) => {
    g.fillStyle = '#101319'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#c23a2e'; g.fillRect(0, 0, W, 26);
    g.font = '700 64px system-ui, sans-serif';
    g.fillStyle = '#ffd97a'; g.textBaseline = 'middle';
    g.fillText('UNLEADED', 36, H * 0.42);
    g.fillText('DIESEL', 36, H * 0.8);
    g.textAlign = 'right';
    g.fillStyle = '#7fe0a8';
    g.font = '800 72px ui-monospace, monospace';
    g.fillText('1.92', W - 210, H * 0.42);
    g.fillText('2.05', W - 210, H * 0.8);
    g.font = '700 44px system-ui, sans-serif';
    g.fillStyle = '#9fb6cf';
    g.fillText('999', W - 40, H * 0.42);
    g.fillText('999', W - 40, H * 0.8);
    g.textAlign = 'left';
  });
}
function stoppedTex() {
  return canvasTex('stopped', 512, 160, (g, W, H) => {
    g.fillStyle = '#17181c'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#e5473a'; g.lineWidth = 10; g.strokeRect(6, 6, W - 12, H - 12);
    g.font = '900 96px system-ui, sans-serif';
    g.fillStyle = '#ff5a48'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('STOPPED', W / 2, H / 2 + 4);
  });
}
function pumpScreenTex() {
  return canvasTex('pump-screen', 512, 320, (g, W, H) => {
    g.fillStyle = '#0c1116'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#123524'; g.fillRect(10, 10, W - 20, H - 20);
    g.font = '700 44px ui-monospace, monospace';
    g.fillStyle = '#7fe0a8'; g.textAlign = 'right';
    g.fillText('0.00 L', W - 30, 84);
    g.fillText('$ 0.00', W - 30, 158);
    g.textAlign = 'left';
    g.font = '700 38px system-ui, sans-serif';
    g.fillStyle = '#ffd97a';
    g.fillText('READY', 34, 246);
    g.fillStyle = '#3f6b52';
    g.fillRect(34, 272, W - 68, 14);
  });
}
function pumpDecalTex() {
  return canvasTex('pump-decal', 256, 512, (g, W, H) => {
    g.fillStyle = '#ece7db'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#c23a2e'; g.fillRect(0, 0, W, 60);
    g.font = '800 34px system-ui, sans-serif';
    g.fillStyle = '#fff'; g.textAlign = 'center';
    g.fillText('LIFT · SQUEEZE', W / 2, 42);
    const steps = [['1', 'Lift nozzle'], ['2', 'Squeeze trigger'], ['3', 'Fill tank']];
    g.font = '700 30px system-ui, sans-serif';
    steps.forEach(([n, txt], i) => {
      const y = 130 + i * 110;
      g.fillStyle = '#2e6f74'; g.beginPath(); g.arc(44, y - 10, 26, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.fillText(n, 44, y);
      g.fillStyle = '#2a2d33'; g.textAlign = 'left'; g.fillText(txt, 84, y);
      g.textAlign = 'center';
    });
    g.fillStyle = '#c23a2e';
    g.fillRect(24, H - 74, W - 48, 50);
    g.fillStyle = '#fff'; g.font = '800 26px system-ui, sans-serif';
    g.fillText('NO SMOKING', W / 2, H - 42);
  });
}
function noSmokingTex() {
  return canvasTex('no-smoking', 256, 256, (g, W, H) => {
    g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(W / 2, H / 2, 122, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#d2372b'; g.lineWidth = 26;
    g.beginPath(); g.arc(W / 2, H / 2, 104, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(52, 204); g.lineTo(204, 52); g.stroke();
    g.fillStyle = '#2a2d33';
    g.fillRect(74, 118, 96, 22);
    g.fillStyle = '#d2372b'; g.fillRect(166, 118, 22, 22);
  });
}
function wetFloorTex() {
  return canvasTex('wet-floor', 256, 352, (g, W, H) => {
    g.fillStyle = '#f2c53d'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#17181c'; g.lineWidth = 12; g.strokeRect(8, 8, W - 16, H - 16);
    g.fillStyle = '#17181c';
    g.font = '900 44px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText('CAUTION', W / 2, 92);
    g.fillText('WET FLOOR', W / 2, 146);
    g.font = '900 120px system-ui, sans-serif';
    g.fillText('!', W / 2, 288);
  });
}
function plateTex() {
  return canvasTex('plate', 512, 128, (g, W, H) => {
    g.fillStyle = '#efe9da'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#1c1e22'; g.lineWidth = 8; g.strokeRect(6, 6, W - 12, H - 12);
    g.font = '800 74px ui-monospace, monospace';
    g.fillStyle = '#1c1e22'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('GA 07 PN', W / 2, H / 2 + 4);
  });
}
function forecourtSignTex() {
  return canvasTex('totem', 512, 768, (g, W, H) => {
    g.fillStyle = '#141922'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#c23a2e'; g.fillRect(0, 0, W, 150);
    g.font = '900 74px system-ui, sans-serif';
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('FUEL', W / 2, 76);
    g.fillStyle = '#e8e0cd';
    g.font = '800 52px system-ui, sans-serif';
    g.fillText('OPEN 24H', W / 2, 210);
    g.font = '800 64px ui-monospace, monospace';
    g.fillStyle = '#ffd97a';
    g.fillText('1.92', W / 2, 330);
    g.fillText('2.05', W / 2, 440);
    g.fillStyle = '#7fe0a8';
    g.font = '700 44px system-ui, sans-serif';
    g.fillText('UNLEADED  ·  DIESEL', W / 2, 560);
    g.fillStyle = '#2e6f74'; g.fillRect(40, 620, W - 80, 96);
    g.fillStyle = '#fff'; g.font = '800 44px system-ui, sans-serif';
    g.fillText('CAR WASH', W / 2, 668);
  });
}
function storeSignTex() {
  return canvasTex('store-sign', 1024, 160, (g, W, H) => {
    g.fillStyle = '#2e6f74'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#e8a33c'; g.fillRect(0, H - 22, W, 22);
    g.font = '900 88px system-ui, sans-serif';
    g.fillStyle = '#f4f1e8'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('WAYPOINT MART', W / 2, H / 2 - 6);
  });
}
function arrowDraw(g, W, H) {
  g.clearRect(0, 0, W, H);
  g.fillStyle = 'rgba(238,232,216,0.92)';
  g.beginPath();
  g.moveTo(W / 2, H * 0.12); g.lineTo(W * 0.86, H * 0.5); g.lineTo(W * 0.64, H * 0.5);
  g.lineTo(W * 0.64, H * 0.88); g.lineTo(W * 0.36, H * 0.88); g.lineTo(W * 0.36, H * 0.5);
  g.lineTo(W * 0.14, H * 0.5); g.closePath(); g.fill();
}

/* ── car ─────────────────────────────────────────────────────────────── */
/**
 * Hatchback at (0.5,0,−6), rotation 0: local +x = world east (front),
 * local +z = world south (the side the camera lives on).
 * Hero filler at local (−1.5, 1.0, +0.94) → world (−1.0, 1.0, −5.06).
 */
function buildCar() {
  const g = new T.Group();
  const bodyM = M.paintTeal, trimM = mat(0x22262b, 0.7), glassM = M.glassDark;

  // chassis + sills
  g.add(at(box(4.7, 0.5, 2.0, bodyM), 0, 0.52, 0));
  g.add(at(box(4.74, 0.16, 2.04, trimM), 0, 0.3, 0));
  // hood and boot decks
  g.add(at(box(1.5, 0.14, 1.94, bodyM), 1.55, 0.83, 0));
  g.add(at(box(1.1, 0.14, 1.94, bodyM), -1.7, 0.85, 0));
  // greenhouse: cabin glass + pillars
  const cabin = box(2.5, 0.56, 1.8, glassM, -0.2, 1.14, 0);
  g.add(cabin);
  g.add(at(box(0.1, 0.6, 1.84, bodyM), -1.42, 1.14, 0));   // c pillar pair
  g.add(at(box(0.1, 0.6, 1.84, bodyM), 1.0, 1.14, 0));     // a pillars
  g.add(at(box(2.5, 0.1, 1.84, bodyM), -0.2, 1.44, 0));    // roof
  // raked windscreen + rear screen
  const ws = box(0.06, 0.62, 1.76, glassM, 1.18, 1.1, 0);
  ws.rotation.z = -0.6; g.add(ws);
  const rs = box(0.06, 0.56, 1.76, glassM, -1.5, 1.1, 0);
  rs.rotation.z = 0.65; g.add(rs);
  // interior hints through the glass
  g.add(at(box(0.5, 0.3, 0.5, mat(0x1a1c20, 0.9)), -0.6, 1.0, -0.42));
  g.add(at(box(0.5, 0.3, 0.5, mat(0x1a1c20, 0.9)), -0.6, 1.0, 0.42));
  g.add(at(box(0.9, 0.16, 1.5, mat(0x2a2d33, 0.85)), 0.4, 0.98, 0));

  // front: grille, lights, bumper
  g.add(at(box(0.1, 0.26, 1.5, mat(0x17181c, 0.6), 2.34, 0.66, 0)));
  for (const z of [-0.72, 0.72]) {
    g.add(at(box(0.1, 0.18, 0.44, emissive(0xfff6df, 0.35), 2.36, 0.8, z)));
  }
  g.add(at(box(0.16, 0.2, 2.0, trimM, 2.3, 0.4, 0)));
  // rear: tail lamps, bumper, plate, exhaust
  for (const z of [-0.74, 0.74]) {
    g.add(at(box(0.08, 0.2, 0.5, emissive(0xd8402f, 0.5), -2.36, 0.82, z)));
  }
  g.add(at(box(0.16, 0.2, 2.0, trimM, -2.32, 0.4, 0)));
  const plate = new T.Mesh(new T.PlaneGeometry(0.5, 0.13), fresh({map: plateTex(), roughness: 0.8}));
  plate.position.set(-2.41, 0.6, 0); plate.rotation.y = -Math.PI / 2;
  g.add(plate);
  g.add(at(cyl(0.045, 0.045, 0.22, M.chrome, 10), -2.3, 0.3, 0.55));
  // mirrors
  for (const z of [-1.02, 1.02]) {
    g.add(at(box(0.2, 0.1, 0.12, bodyM, 0.85, 1.12, z)));
    g.add(at(box(0.06, 0.05, 0.1, trimM, 0.9, 1.05, z * 0.94)));
  }

  // wheels: tyre lathe + hub, spokes on the camera-facing south pair
  const tyreProfile = [[0.20, -0.11], [0.30, -0.12], [0.335, -0.08], [0.34, 0],
    [0.335, 0.08], [0.30, 0.12], [0.20, 0.11]];
  for (const [wx, wz, south] of [[1.55, 0.96, true], [1.55, -0.96, false],
    [-1.45, 0.96, true], [-1.45, -0.96, false]]) {
    const wheel = new T.Group();
    const tyre = lathe(tyreProfile, M.tyre, 24);
    tyre.rotation.x = Math.PI / 2;
    wheel.add(tyre);
    const hub = cyl(0.19, 0.19, 0.13, M.chrome, 18);
    hub.rotation.x = Math.PI / 2;
    wheel.add(hub);
    if (south) {
      for (let s = 0; s < 5; s++) {
        const spoke = box(0.05, 0.3, 0.05, M.chrome);
        spoke.rotation.z = s * Math.PI * 2 / 5;
        spoke.position.z = 0.07;
        wheel.add(spoke);
      }
      const cap = cyl(0.05, 0.05, 0.15, mat(0x3a4149, 0.4, 0.8), 12);
      cap.rotation.x = Math.PI / 2;
      wheel.add(cap);
    }
    wheel.position.set(wx, 0.34, wz);
    g.add(wheel);
    // arch
    g.add(at(box(0.95, 0.34, 0.1, trimM, wx, 0.6, wz * 1.06)));
  }

  // wipers at the windscreen base
  for (const z of [-0.4, 0.4]) {
    const w = box(0.5, 0.03, 0.03, mat(0x14161a, 0.8), 1.05, 0.95, z);
    w.rotation.z = 0.35;
    g.add(w);
  }

  // hero: rear-left filler — open flap, dark recess, inserted nozzle, cap
  // on a tether. Local z is POSITIVE (proud of the south face at z≈+1.0).
  const fill = new T.Group();
  fill.position.set(-1.5, 1.0, 0.94);
  const recess = box(0.34, 0.3, 0.1, mat(0x101216, 0.9), 0, 0, 0.0);
  fill.add(recess);
  const flap = box(0.34, 0.3, 0.03, bodyM, -0.24, 0.02, 0.1);
  flap.rotation.y = 1.9;
  fill.add(flap);
  // inserted nozzle: chrome barrel angling up out of the recess
  const barrel = cyl(0.045, 0.05, 0.42, M.chrome, 12);
  barrel.rotation.x = Math.PI / 2 - 0.35;
  barrel.position.set(0, 0.02, 0.16);
  fill.add(barrel);
  const grip = box(0.1, 0.14, 0.2, mat(0x22262b, 0.7), 0, 0.1, 0.3);
  grip.rotation.x = -0.35;
  fill.add(grip);
  // cap on its tether
  const cap = cyl(0.06, 0.06, 0.03, M.chrome, 14);
  cap.rotation.z = Math.PI / 2;
  cap.position.set(0.16, -0.1, 0.14);
  fill.add(cap);
  fill.add(rod([0.16, -0.08, 0.12], [0.1, 0.06, 0.05], 0.008, mat(0x1a1c20, 0.9)));
  g.add(fill);

  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/* ── pigeon ──────────────────────────────────────────────────────────── */

function buildPigeon() {
  const g = new T.Group();
  const grey = mat(0x8d97a6, 0.9), dark = mat(0x4a5260, 0.9);
  const body = ball(0.14, grey, 12);
  body.scale.set(1.35, 1, 1);
  body.position.y = 0.16;
  g.add(body);
  const headG = new T.Group();
  headG.position.set(0.16, 0.26, 0);
  const head = ball(0.075, grey, 10);
  headG.add(head);
  const beak = new T.Mesh(new T.ConeGeometry(0.02, 0.06, 8), mat(0xd8a13c, 0.8));
  beak.rotation.z = -Math.PI / 2;
  beak.position.set(0.08, -0.01, 0);
  headG.add(beak);
  for (const z of [-0.04, 0.04]) {
    const eye = ball(0.014, mat(0x14161a, 0.5), 6);
    eye.position.set(0.05, 0.02, z);
    headG.add(eye);
  }
  g.add(headG);
  const tail = box(0.18, 0.03, 0.1, dark, -0.2, 0.15, 0);
  tail.rotation.z = 0.25;
  g.add(tail);
  const mkWing = side => {
    const pivot = new T.Group();
    pivot.position.set(0, 0.2, side * 0.09);
    const wing = box(0.2, 0.02, 0.16, dark, -0.05, 0, side * 0.07);
    pivot.add(wing);
    g.add(pivot);
    return pivot;
  };
  const wL = mkWing(1), wR = mkWing(-1);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return {g, wL, wR, head: headG};
}

/* ── pump ────────────────────────────────────────────────────────────── */

function buildPump(index) {
  const g = new T.Group();
  const cabinet = M.paintCream, band = M.paintRed;

  g.add(at(box(1.3, 0.14, 1.1, M.paintSlate), 0, 0.07, 0));            // base plinth
  g.add(at(box(1.16, 1.2, 0.96, cabinet), 0, 0.74, 0));                // cabinet
  g.add(at(box(1.2, 0.3, 1.0, band), 0, 0.34, 0));                     // brand band
  g.add(at(box(1.2, 0.1, 1.02, M.paintSlate), 0, 1.4, 0));             // head cap

  // display head: dark glass + lit screen, facing SOUTH (+z)
  g.add(at(box(1.1, 0.5, 0.1, mat(0x14161a, 0.5), 0, 1.15, 0.46)));
  const screen = new T.Mesh(new T.PlaneGeometry(0.94, 0.42), fresh({
    map: pumpScreenTex(), emissive: 0xffffff, emissiveMap: pumpScreenTex(),
    emissiveIntensity: 0.55, toneMapped: false,
  }));
  screen.position.set(0, 1.15, 0.515);
  g.add(screen);
  // STOPPED plate drops over the display once the shutoff fires (t ≥ 65.54)
  const stopped = new T.Mesh(new T.PlaneGeometry(1.0, 0.46), fresh({
    map: stoppedTex(), emissive: 0xffffff, emissiveMap: stoppedTex(),
    emissiveIntensity: 0.8, toneMapped: false,
  }));
  stopped.position.set(0, 1.15, 0.53);
  stopped.visible = false;
  g.add(stopped);

  // instruction decal down the face + keypad
  const decalM = fresh({map: pumpDecalTex(), roughness: 0.8});
  const face = new T.Mesh(new T.PlaneGeometry(0.5, 1.0), decalM);
  face.position.set(-0.3, 0.62, 0.49);
  g.add(face);
  g.add(at(box(0.4, 0.3, 0.06, mat(0x22262b, 0.6), 0.32, 0.78, 0.5)));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    g.add(at(box(0.08, 0.06, 0.02, mat(0x565b63, 0.5, 0.6), 0.22 + c * 0.1, 0.88 - r * 0.09, 0.535)));
  }

  // holster + parked nozzle on the east flank
  g.add(at(box(0.16, 0.4, 0.3, mat(0x17181c, 0.8), 0.64, 1.0, 0.1)));
  const nozzle = new T.Group();
  const nBody = box(0.34, 0.1, 0.09, M.chrome);
  nozzle.add(nBody);
  const nSpout = cyl(0.03, 0.035, 0.3, M.chrome, 10);
  nSpout.rotation.z = Math.PI / 2 - 0.5;
  nSpout.position.set(-0.24, 0.06, 0);
  nozzle.add(nSpout);
  const nGrip = box(0.12, 0.14, 0.07, mat(0x22262b, 0.7), 0.08, -0.1, 0);
  nozzle.add(nGrip);
  nozzle.position.set(0.7, 1.05, 0.1);
  nozzle.rotation.z = 0.5;
  g.add(nozzle);

  // hose: real curved tube from the pump flank, sagging to the holster
  const hose = tube([
    [0.6, 1.3, -0.3], [0.95, 1.1, -0.1], [1.0, 0.55, 0.1],
    [0.85, 0.3, 0.3], [0.7, 0.6, 0.28], [0.66, 0.9, 0.18],
  ], 0.035, M.rubber, 36, 8);
  g.add(hose);

  // brand plate on the north face (finished every side)
  const brand = new T.Mesh(new T.PlaneGeometry(0.8, 0.3), fresh({
    map: canvasTex(`pump-brand-${index}`, 256, 96, (c, w, h) => {
      c.fillStyle = '#c23a2e'; c.fillRect(0, 0, w, h);
      c.font = '900 56px system-ui, sans-serif';
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('FUEL', w / 2, h / 2);
    }), roughness: 0.7,
  }));
  brand.position.set(0, 1.0, -0.49);
  brand.rotation.y = Math.PI;
  g.add(brand);

  g.userData.stopped = stopped;
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

/* ── backdrop ────────────────────────────────────────────────────────── */

function buildingRow(group) {
  // convenience store on the street blocks — brick, glass front, awning
  const store = new T.Group();
  store.add(at(box(16, 6.4, 6, M.brick), -6, 3.2, -21));
  store.add(at(box(16.4, 0.5, 6.4, M.paintSlate), -6, 6.55, -21));
  // storefront glass with warm interior behind
  store.add(at(box(14, 2.6, 0.1, fresh({color: 0xffe6b8, emissive: 0xffca7a,
    emissiveIntensity: 0.22, roughness: 0.9})), -6, 1.7, -17.96));
  for (let i = 0; i < 7; i++) {
    store.add(at(box(0.16, 2.6, 0.16, M.paintSlate, -12.6 + i * 2.2, 1.7, -17.9)));
  }
  store.add(at(box(14.6, 0.3, 1.4, M.paintAmber), -6, 3.2, -17.5));     // awning
  const sSign = new T.Mesh(new T.PlaneGeometry(9, 1.4), fresh({
    map: storeSignTex(), emissive: 0xffffff, emissiveMap: storeSignTex(),
    emissiveIntensity: 0.4, toneMapped: false,
  }));
  sSign.position.set(-6, 4.9, -17.94);
  store.add(sSign);
  // side wing (block B)
  store.add(at(box(10, 4.6, 5.4, M.brickCool), 10, 2.3, -20.6));
  store.add(at(box(10.4, 0.4, 5.8, M.paintSlate), 10, 4.75, -20.6));
  for (let i = 0; i < 4; i++) {
    store.add(at(box(1.4, 1.2, 0.1, M.glassDark, 6.5 + i * 2.3, 3.1, -17.86)));
  }
  group.add(store);
}

function tree(x, z, scale = 1) {
  const g = new T.Group();
  const trunk = cyl(0.14 * scale, 0.2 * scale, 2.2 * scale, M.trunk, 10);
  trunk.position.y = 1.1 * scale;
  g.add(trunk);
  const rnd = rng(Math.round((x + 30) * 13 + (z + 30) * 7));
  for (let i = 0; i < 5; i++) {
    const blob = ball((0.9 + rnd() * 0.7) * scale, M.foliage, 10);
    blob.position.set((rnd() - 0.5) * 1.7 * scale,
      (2.4 + rnd() * 1.3) * scale, (rnd() - 0.5) * 1.7 * scale);
    blob.castShadow = true;
    g.add(blob);
  }
  g.position.set(x, 0, z);
  return g;
}

/* ── build ───────────────────────────────────────────────────────────── */

export function buildStation(scene) {
  const group = new T.Group();
  scene.add(group);

  /* ground: asphalt court + concrete apron under the canopy */
  const ground = new T.Mesh(new T.PlaneGeometry(180, 140), M.asphalt);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);
  const apron = new T.Mesh(new T.PlaneGeometry(15.6, 9.6), M.concrete);
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(-8, 0.006, -8);
  apron.receiveShadow = true;
  group.add(apron);

  /* lane paint + court markings (decals) */
  const paintM = mat(0xd8d4c8, 0.9);
  for (let i = -1; i <= 1; i++) group.add(at(box(0.14, 0.012, 26, paintM), i * 3.4, 0.011, -16));
  const arrow1 = decal(1.1, 1.6, arrowDraw, 'arrow-n', 0.013);
  arrow1.position.set(-4.9, 0.013, 1.4); arrow1.rotation.z = 0.5;
  const arrow2 = decal(1.1, 1.6, arrowDraw, 'arrow-n2', 0.013);
  arrow2.position.set(-4.0, 0.013, 1.5); arrow2.rotation.z = -0.4;
  group.add(arrow1, arrow2);
  const bayM = mat(0xd8b23c, 0.85);
  for (const bx of [-10.6, -3.4]) group.add(at(box(0.12, 0.012, 5.4, bayM), bx, 0.013, -6.5));
  group.add(at(box(7.3, 0.012, 0.12, bayM), -7, 0.013, -3.9));
  // zebra crossing on the walk to the exhibit
  for (const zx of [0.5, 1.25, 2.0]) group.add(at(box(0.42, 0.012, 2.2, paintM), zx, 0.014, 0.4));

  /* kerbed pump island */
  const island = new T.Mesh(new T.BoxGeometry(7.4, 0.14, 2.0), M.kerb);
  island.position.set(-7, 0.07, -6.5);
  island.castShadow = island.receiveShadow = true;
  group.add(island);
  group.add(at(box(7.4, 0.02, 0.1, bayM), -7, 0.15, -5.52));

  /* manhole, drains, oil stain, puddles */
  group.add(at(cyl(0.55, 0.55, 0.01, mat(0x2b2e33, 0.8, 0.4), 20), 3.2, 0.012, 3.4));
  group.add(at(cyl(0.48, 0.48, 0.012, mat(0x1c1e22, 0.85, 0.3), 20), 3.2, 0.014, 3.4));
  group.add(at(box(0.6, 0.02, 0.4, mat(0x0d0e11, 0.9)), 4.4, 0.012, 1.2));
  for (let i = 0; i < 4; i++) group.add(at(box(0.54, 0.026, 0.03, mat(0x2a2d33, 0.7)), 4.4, 0.015, 1.06 + i * 0.1));
  const oil = decal(1.4, 1.1, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const gr = g.createRadialGradient(W / 2, H / 2, 4, W / 2, H / 2, W * 0.46);
    gr.addColorStop(0, 'rgba(12,13,16,0.55)');
    gr.addColorStop(0.7, 'rgba(12,13,16,0.3)');
    gr.addColorStop(1, 'rgba(12,13,16,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }, 'oil', 0.011);
  oil.position.set(-6.4, 0.011, -3.2);
  group.add(oil);
  // damp patches: low-roughness discs pick up the sky
  const dampM = fresh({color: 0x3a4149, roughness: 0.18, metalness: 0.5,
    transparent: true, opacity: 0.75});
  for (const [px, pz, sx, sz] of [[-6.5, -1.8, 2.4, 1.1], [1.8, 3.0, 1.5, 0.8], [-11.5, -2.6, 1.8, 0.9]]) {
    const damp = new T.Mesh(new T.CircleGeometry(1, 24), dampM);
    damp.rotation.x = -Math.PI / 2;
    damp.position.set(px, 0.016, pz);
    damp.scale.set(sx, sz, 1);
    group.add(damp);
  }

  /* canopy — brand fascia, soffit, columns, fixtures */
  group.add(at(box(14.4, 0.5, 8.4, M.paintSlate), -8, 5.2, -8));          // roof slab
  group.add(at(box(14.8, 0.36, 8.8, M.paintRedDeep), -8, 5.55, -8));      // upper fascia block
  group.add(at(box(14.0, 0.08, 8.0, M.paintCream), -8, 4.94, -8));        // soffit
  // south fascia band + price board
  group.add(at(box(14.9, 0.54, 0.12, M.paintRed), -8, 5.4, -3.76));
  group.add(at(box(14.9, 0.1, 0.14, M.paintCream), -8, 5.1, -3.76));
  const priceBoard = new T.Mesh(new T.PlaneGeometry(6.4, 1.1), fresh({
    map: priceBoardTex(), emissive: 0xffffff, emissiveMap: priceBoardTex(),
    emissiveIntensity: 0.7, toneMapped: false,
  }));
  priceBoard.position.set(-8, 5.42, -3.69);
  group.add(priceBoard);
  // north fascia band (finished side)
  group.add(at(box(14.9, 0.54, 0.12, M.paintRed), -8, 5.4, -12.24));
  // columns with base collars + capitals
  for (const [dx, dz] of [[-14, -11], [-2, -11], [-14, -5], [-2, -5]]) {
    group.add(at(cyl(0.26, 0.3, 4.7, M.steelV, 16), dx, 2.5, dz));
    group.add(at(cyl(0.4, 0.44, 0.2, M.paintSlate, 16), dx, 0.1, dz));
    group.add(at(cyl(0.36, 0.3, 0.18, M.paintSlate, 16), dx, 4.84, dz));
  }
  // recessed downlights in the soffit
  for (const [dx, dz] of [[-11.5, -6], [-4.5, -6], [-11.5, -10], [-4.5, -10]]) {
    group.add(at(cyl(0.16, 0.16, 0.04, emissive(0xfff6e0, 0.8), 14), dx, 4.9, dz));
    group.add(at(cyl(0.2, 0.2, 0.02, mat(0x3a4149, 0.6), 14), dx, 4.93, dz));
  }
  // NO SMOKING roundel on the south-east column
  const noSmoke = new T.Mesh(new T.PlaneGeometry(0.56, 0.56), fresh({
    map: noSmokingTex(), emissive: 0xffffff, emissiveMap: noSmokingTex(),
    emissiveIntensity: 0.4, toneMapped: false,
  }));
  noSmoke.position.set(-2.0, 3.4, -4.64);
  group.add(noSmoke);

  /* pumps on the island — both face south */
  const pump1 = buildPump(1); pump1.position.set(-9, 0.14, -6.5); group.add(pump1);
  const pump2 = buildPump(2); pump2.position.set(-5, 0.14, -6.5); group.add(pump2);
  const stoppedPlates = [pump1.userData.stopped, pump2.userData.stopped];
  // yellow bollards guarding the island
  for (const [bx, bz] of [[-10.6, -5.35], [-7.4, -5.35], [-3.4, -5.35],
    [-10.6, -7.65], [-7.4, -7.65], [-3.4, -7.65]]) {
    group.add(at(cyl(0.08, 0.1, 0.85, M.paintYellow, 12), bx, 0.56, bz));
    group.add(at(cyl(0.1, 0.1, 0.08, mat(0x1a1c20, 0.8), 12), bx, 1.0, bz));
  }

  /* 'does your car send a signal?' — radio rings travel car → pump, then die */
  const signalRings = [];
  for (let i = 0; i < 3; i++) {
    const ring = new T.Mesh(new T.TorusGeometry(0.5, 0.05, 8, 30), fresh({
      color: 0x4fd8ff, emissive: 0x4fd8ff, emissiveIntensity: 2.4,
      transparent: true, opacity: 0,
    }));
    ring.position.set(0.5, 1.7, -6.2);
    ring.visible = false;
    group.add(ring);
    signalRings.push(ring);
  }

  /* 'Nope!' — red X stamps over the filler as the camera arrives */
  const nopeX = new T.Group();
  const xM = fresh({color: 0xff4433, emissive: 0xff2a20, emissiveIntensity: 2.6, transparent: true, opacity: 1});
  const xa = box(1.55, 0.2, 0.02, xM); xa.rotation.z = 0.78;
  const xb = box(1.55, 0.2, 0.02, xM); xb.rotation.z = -0.78;
  nopeX.add(xa, xb);
  nopeX.position.set(1.4, 1.15, -4.7);
  nopeX.visible = false;
  group.add(nopeX);

  /* hero car */
  const car = buildCar();
  car.position.set(0.5, 0, -6);
  group.add(car);

  /* 'every time you fill up' — the live fuel line: pump holster → ground sag
     → up into the car's open filler (narration-correct story detail) */
  const feedHose = tube([
    [-4.36, 1.10, -6.40], [-3.90, 0.60, -6.15], [-3.20, 0.32, -5.85],
    [-2.30, 0.34, -5.50], [-1.60, 0.62, -5.28], [-1.05, 1.05, -4.85],
  ], 0.05, M.rubber, 48, 10);
  group.add(feedHose);

  /* contact ambient occlusion: soft ground pools so nothing reads as a sticker */
  const ao = (key, w, h, x, y, z) => {
    const d = decal(w, h, (g, W, H) => {
      const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.1,
        W / 2, H / 2, Math.min(W, H) * 0.5);
      gr.addColorStop(0, 'rgba(8,10,14,0.5)');
      gr.addColorStop(0.6, 'rgba(8,10,14,0.22)');
      gr.addColorStop(1, 'rgba(8,10,14,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }, key, y);
    d.position.set(x, y, z);
    group.add(d);
  };
  ao('ao-car', 5.2, 3.0, 0.5, 0.017, -6);
  ao('ao-pump1', 1.9, 1.6, -9, 0.161, -6.5);
  ao('ao-pump2', 1.9, 1.6, -5, 0.161, -6.5);
  for (const [i, [cx, cz]] of [[-14, -11], [-2, -11], [-14, -5], [-2, -5]].entries())
    ao(`ao-col${i}`, 1.3, 1.3, cx, 0.017, cz);
  ao('ao-totem', 2.2, 2.2, -16.5, 0.017, -13.4);
  ao('ao-lampW', 1.2, 1.2, -13, 0.165, -12.5);
  ao('ao-lampE', 1.2, 1.2, 8.5, 0.165, -12.6);
  ao('ao-bin', 1.0, 1.0, -12.6, 0.017, -6.4);
  ao('ao-tree1', 3.0, 3.0, -22, 0.017, -15.5);
  ao('ao-tree2', 3.0, 3.0, 16.5, 0.017, -14.5);
  ao('ao-tree3', 3.6, 3.6, 20, 0.017, -24);
  ao('ao-tree4', 3.6, 3.6, -24, 0.017, -24);
  ao('ao-aframe', 1.2, 1.0, 3.1, 0.017, 2.6);
  ao('ao-cone', 0.8, 0.8, 4.6, 0.017, 3.6);

  /* street + backdrop */
  group.add(at(box(60, 0.02, 6, mat(0x101114, 0.95)), -2, 0.008, -15));
  for (let i = 0; i < 10; i++) group.add(at(box(1.6, 0.014, 0.12, mat(0xcfc9a8, 0.9)), -20 + i * 4.4, 0.014, -15));
  group.add(at(box(60, 0.16, 1.6, M.kerb), -2, 0.08, -12.2));           // pavement
  buildingRow(group);
  // street lamps
  for (const [lx, lz] of [[-13, -12.5], [8.5, -12.6]]) {
    group.add(at(cyl(0.07, 0.09, 5.4, M.paintSlate, 10), lx, 2.7, lz));
    group.add(at(box(0.8, 0.09, 0.12, M.paintSlate, lx + 0.4, 5.35, lz)));
    group.add(at(box(0.34, 0.12, 0.18, emissive(0xffe9a8, 0.3)), lx + 0.75, 5.28, lz));
  }
  // slack cables from the west lamp to the backdrop roofs
  const cableM = mat(0x0e0f12, 0.9);
  for (const [ex, ey, ez] of [[-15.5, 7.0, -17.5], [-7.5, 6.6, -18.0]]) {
    const span = new T.QuadraticBezierCurve3(
      new T.Vector3(-12.6, 5.3, -12.5),
      new T.Vector3((-12.6 + ex) / 2, Math.min(5.3, ey) - 0.9, (-12.5 + ez) / 2),
      new T.Vector3(ex, ey, ez),
    );
    group.add(new T.Mesh(new T.TubeGeometry(span, 16, 0.018, 5), cableM));
  }
  // price totem by the street
  const pole = cyl(0.12, 0.14, 4.4, M.paintSlate, 12);
  pole.position.set(-16.5, 2.2, -13.4);
  group.add(pole);
  const totem = new T.Mesh(new T.BoxGeometry(2.2, 3.3, 0.28), fresh({
    map: forecourtSignTex(), emissive: 0xffffff, emissiveMap: forecourtSignTex(),
    emissiveIntensity: 0.5, toneMapped: false, roughness: 0.7,
  }));
  totem.position.set(-16.5, 5.6, -13.3);
  totem.rotation.y = 0.35;
  group.add(totem);
  group.add(at(box(2.3, 0.18, 0.36, M.paintSlate, -16.5, 7.3, -13.3)));

  /* trees closing the horizon */
  group.add(tree(-22, -15.5, 1.15));
  group.add(tree(16.5, -14.5, 1.0));
  group.add(tree(20, -24, 1.3));
  group.add(tree(-24, -24, 1.25));

  /* bin + A-frame where the camera walks past */
  group.add(at(cyl(0.3, 0.26, 0.8, M.paintTeal, 14), -12.6, 0.4, -6.4));
  const aFrame = new T.Group();
  const wetM = fresh({map: wetFloorTex(), roughness: 0.75, side: T.DoubleSide});
  const legA = new T.Mesh(new T.PlaneGeometry(0.44, 0.62), wetM);
  legA.position.set(0, 0.36, 0.11); legA.rotation.x = -0.3;
  const legB = new T.Mesh(new T.PlaneGeometry(0.44, 0.62), wetM);
  legB.position.set(0, 0.36, -0.11); legB.rotation.x = 0.3; legB.rotation.y = Math.PI;
  const hinge = cyl(0.02, 0.02, 0.46, mat(0x14161a, 0.8), 8);
  hinge.rotation.z = Math.PI / 2; hinge.position.y = 0.68;
  aFrame.add(legA, legB, hinge);
  aFrame.position.set(3.1, 0, 2.6);
  aFrame.rotation.y = -0.55;
  group.add(aFrame);
  // floor roundel + cone: focal point for the t75-77 return sweep across the court
  const roundel = decal(2.6, 2.6, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    g.strokeStyle = 'rgba(232,163,60,0.95)'; g.lineWidth = 16;
    g.beginPath(); g.arc(W / 2, H / 2, W * 0.4, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(232,163,60,0.95)';
    g.font = '900 54px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('KEEP CLEAR', W / 2, H / 2);
  }, 'roundel', 0.013);
  roundel.position.set(5.6, 0.013, 4.4);
  group.add(roundel);
  const coneG = new T.Group();
  const coneBody = new T.Mesh(new T.ConeGeometry(0.16, 0.5, 12), M.paintAmber);
  coneBody.position.y = 0.3;
  coneBody.castShadow = true;
  coneG.add(coneBody);
  coneG.add(at(box(0.36, 0.05, 0.36, mat(0x1a1c20, 0.8)), 0, 0.03, 0));
  coneG.position.set(4.6, 0, 3.6);
  group.add(coneG);

  /* pigeons: one pecks on the court through the dive, one bursts to the
     canopy roof as the camera skims past (all motion = pure function of t) */
  const pw = buildPigeon();
  pw.g.position.set(1.6, 0, 6.2);
  group.add(pw.g);
  const pf = buildPigeon();
  group.add(pf.g);

  return {
    group,
    stats: {pumps: 2, canopy: true, car: true, litWindows: true},
    update(state) {
      const t = state.t;
      // pecking pigeon wanders the bay line
      pw.g.position.x = 1.6 + 0.3 * Math.sin(t * 0.5);
      pw.g.position.z = 6.2 + 0.22 * Math.sin(t * 0.37 + 1.3);
      pw.g.position.y = 0.012 * Math.sin(t * 9);
      pw.g.rotation.y = 0.5 * Math.sin(t * 0.4);
      pw.head.position.y = 0.26 - 0.07 * Math.max(0, Math.sin(t * 4.6));
      // flying pigeon: perch → arc to the canopy roof over t1.9–3.9 → idle
      if (t < 1.9) {
        pf.g.position.set(0.6, 0.02, 4.6);
        pf.g.rotation.y = -0.7;
        pf.wL.rotation.x = 0.15; pf.wR.rotation.x = -0.15;
        pf.head.position.x = 0.15;
        pf.head.position.y = 0.26 - 0.06 * Math.max(0, Math.sin(t * 5.1 + 2));
      } else if (t < 3.9) {
        const u = (t - 1.9) / 2;
        pf.g.position.set(0.6 - 8.6 * u, 0.05 + 5.75 * u + 1.5 * Math.sin(Math.PI * u), 4.6 - 12.6 * u);
        pf.g.rotation.y = Math.atan2(12.6, -8.6);
        const f = 0.5 + 0.6 * Math.sin(t * 40);
        pf.wL.rotation.x = f; pf.wR.rotation.x = -f;
        pf.head.position.x = 0.19; pf.head.position.y = 0.28;
      } else {
        pf.g.position.set(-8, 5.78, -8);
        pf.g.rotation.y = 1.1;
        pf.wL.rotation.x = 0.15; pf.wR.rotation.x = -0.15;
        pf.head.position.x = 0.15;
        pf.head.position.y = 0.26 - 0.06 * Math.max(0, Math.sin(t * 4.2 + 1));
      }
      // signal rings only during the question, travelling west toward the pumps
      const asking = t >= 3.15 && t < 4.98;
      const u = asking ? (t - 3.15) / 1.83 : 0;
      signalRings.forEach((ring, i) => {
        if (!asking) { ring.visible = false; return; }
        const phase = (u * 1.6 + i / 3) % 1;
        ring.visible = phase < 0.97;
        const s = 0.4 + phase * 2.4;
        ring.scale.set(s, s, 1);
        ring.position.x = 0.5 - phase * 4.6;
        ring.material.opacity = (1 - phase) * 0.8;
      });
      // NOPE stamp: slams on while the camera still holds the filler, fades
      // as the gaussian pre-roll starts the eastward whip (~7.7)
      if (t >= 7.27 && t < 7.9) {
        nopeX.visible = true;
        const inU = Math.min(1, (t - 7.27) / 0.12);
        const s = 0.4 + 0.6 * inU + 0.15 * Math.sin(inU * Math.PI);
        nopeX.scale.set(s, s, 1);
        xM.opacity = t > 7.7 ? (7.9 - t) / 0.2 : 1;
      } else nopeX.visible = false;
      // pump displays flip to STOPPED once the valve has snapped
      for (const plate of stoppedPlates) if (plate) plate.visible = state.stopped;
    },
  };
}
