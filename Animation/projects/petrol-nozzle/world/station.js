/**
 * WORLD station — the night forecourt the film opens and closes on.
 * Canopy, two pumps, the car with its open filler, street and backdrop.
 * Every side the camera sees is finished (lesson: finish visible sides).
 */
import {
  T, mat, fresh, emissive, box, cyl, ball, at, rod, canvasTex, sign,
} from './kit.js';

function groundTexture() {
  return canvasTex('asphalt', 512, 512, (g, W, H) => {
    g.fillStyle = '#2a2c33'; g.fillRect(0, 0, W, H);
    let seed = 77;
    const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let i = 0; i < 5200; i++) {
      const v = 34 + rnd() * 30;
      g.fillStyle = `rgb(${v},${v},${v + 3})`;
      g.fillRect(rnd() * W, rnd() * H, 1.6, 1.6);
    }
    // oil stains + tyre scuffs (deterministic)
    for (const [ox, oy, or_] of [[140, 180, 34], [380, 330, 26], [250, 430, 20]]) {
      const grad = g.createRadialGradient(ox, oy, 2, ox, oy, or_);
      grad.addColorStop(0, 'rgba(8,9,11,0.85)');
      grad.addColorStop(1, 'rgba(8,9,11,0)');
      g.fillStyle = grad;
      g.beginPath(); g.arc(ox, oy, or_, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = 'rgba(16,17,20,0.55)'; g.lineWidth = 7; g.lineCap = 'round';
    for (const [x0, y0, x1, y1] of [[60, 90, 210, 130], [300, 60, 460, 120], [90, 400, 260, 470]]) {
      g.beginPath(); g.moveTo(x0, y0);
      g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 30, x1, y1);
      g.stroke();
    }
  });
}

/** Fascia price board under the canopy — the classic forecourt glow. */
function priceBoardTex() {
  return canvasTex('price-board', 512, 128, (g, W, H) => {
    g.fillStyle = '#0a0e14'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#2c3f58'; g.lineWidth = 6; g.strokeRect(6, 6, W - 12, H - 12);
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillStyle = '#8fd0ff'; g.font = 'bold 26px Caption, sans-serif';
    g.fillText('UNLEADED 91', 26, 36);
    g.fillText('DIESEL', 26, 94);
    g.fillStyle = '#ffb02e'; g.font = 'bold 52px monospace';
    g.textAlign = 'right';
    g.fillText('187.9', W - 26, 36);
    g.fillText('184.5', W - 26, 94);
    g.fillStyle = '#ffb02e'; g.font = 'bold 22px monospace';
    g.fillText('¢/L', W - 148, 65);
  });
}

/** Pump display after the shutoff. */
function stoppedTex() {
  return canvasTex('pump-stopped', 256, 128, (g, W, H) => {
    g.fillStyle = '#16060a'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#7a1f26'; g.lineWidth = 6; g.strokeRect(6, 6, W - 12, H - 12);
    g.fillStyle = '#ff5c5c'; g.font = 'bold 44px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('STOPPED', W / 2, H * 0.4);
    g.fillStyle = '#8fd0ff'; g.font = '24px monospace';
    g.fillText('0.00  L', W / 2, H * 0.75);
  });
}

/** Pump face instruction sticker: lift → squeeze → fuel. */
function pumpDecalTex() {
  return canvasTex('pump-decal', 96, 196, (g, W, H) => {
    g.fillStyle = '#dfe4ea'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#1c4f8f'; g.fillRect(0, 0, W, 34);
    g.fillStyle = '#fff'; g.font = 'bold 17px Caption, sans-serif'; g.textAlign = 'center';
    g.fillText('HOW TO', W / 2, 24);
    g.fillStyle = '#14161a'; g.font = 'bold 15px sans-serif';
    const steps = ['1 LIFT', '2 SQUEEZE', '3 FUEL'];
    steps.forEach((s, i) => g.fillText(s, W / 2, 64 + i * 44));
    g.strokeStyle = '#1c4f8f'; g.lineWidth = 4; g.strokeRect(5, 5, W - 10, H - 10);
  });
}

/** Roundel: red ring + cigarette pictogram. */
function noSmokingTex() {
  return canvasTex('no-smoking', 128, 128, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#f2f4f8'; g.beginPath(); g.arc(W / 2, H / 2, 60, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#d92b2b'; g.lineWidth = 13;
    g.beginPath(); g.arc(W / 2, H / 2, 52, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#3a3f46'; g.fillRect(34, 58, 44, 13);
    g.fillStyle = '#d98a2b'; g.fillRect(78, 58, 12, 13);
    g.beginPath(); g.moveTo(30, 34); g.lineTo(96, 94); g.lineWidth = 13;
    g.strokeStyle = '#d92b2b'; g.stroke();
  });
}

/** 'CAUTION WET FLOOR' A-frame board. */
function wetFloorTex() {
  return canvasTex('wet-floor', 128, 192, (g, W, H) => {
    g.fillStyle = '#e8c21a'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#14161a';
    g.beginPath(); g.moveTo(W / 2, 26); g.lineTo(W - 26, 108); g.lineTo(26, 108); g.closePath(); g.fill();
    g.fillStyle = '#e8c21a'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center';
    g.fillText('!', W / 2, 98);
    g.fillStyle = '#14161a'; g.font = 'bold 22px sans-serif';
    g.fillText('CAUTION', W / 2, 140);
    g.fillText('WET FLOOR', W / 2, 168);
  });
}

function pumpScreenTex() {
  return canvasTex('pump-screen', 256, 128, (g, W, H) => {
    g.fillStyle = '#06110d'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#74ff9e'; g.font = 'bold 34px monospace'; g.textAlign = 'center';
    g.fillText('READY', W / 2, 52);
    g.font = '24px monospace';
    g.fillText('0.00  L', W / 2, 96);
    g.strokeStyle = '#1d5c3a'; g.lineWidth = 4; g.strokeRect(6, 6, W - 12, H - 12);
  });
}

function plateTex() {
  return canvasTex('plate', 256, 96, (g, W, H) => {
    g.fillStyle = '#e8e8e0'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#16161a'; g.lineWidth = 8; g.strokeRect(6, 6, W - 12, H - 12);
    g.fillStyle = '#16161a'; g.font = 'bold 52px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('PN 0719', W / 2, H / 2 + 2);
  });
}

function forecourtSign() {
  return sign(3.4, 1.4, function signArt(g, W, H) {
    g.fillStyle = '#12305a'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#e8eefb'; g.lineWidth = 14; g.strokeRect(14, 14, W - 28, H - 28);
    g.fillStyle = '#f4f7ff'; g.font = 'bold 120px Caption, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('AUTO FUEL', W / 2, H * 0.4);
    g.font = 'bold 74px Caption, sans-serif';
    g.fillStyle = '#8fd0ff';
    g.fillText('24 HOURS', W / 2, H * 0.75);
  }, {emissive: 0.9});
}

function buildingRow(group) {
  const wallM = mat(0x23262e, 0.92);
  const wallB = mat(0x1c1f27, 0.92);
  // daytime: windows are dark reflective glass, not light sources
  const winOn = emissive(0x1c2532, 0.4);
  const winCool = emissive(0x18222e, 0.4);
  const specs = [
    [-19, -20, 7, 9, wallM, true],
    [-11, -21, 6, 6.5, wallB, false],
    [-4, -20.5, 7.5, 8, wallM, true],
    [4, -21.5, 7, 5.5, wallB, false],
    [11, -20, 6, 8.5, wallM, true],
  ];
  for (const [x, z, w, h, m, lit] of specs) {
    group.add(at(box(w, h, 5, m), x, h / 2, z));
    // roof lip + side return so silhouettes read from all approach angles
    group.add(at(box(w + 0.4, 0.3, 5.4, mat(0x2c313b, 0.9)), x, h + 0.15, z));
    if (lit) {
      for (let fx = -1; fx <= 1; fx++) for (let fy = 0; fy < 2; fy++) {
        if ((fx + fy + (x | 0)) % 3 === 0) continue;
        group.add(at(box(1.1, 1.3, 0.1, fy ? winOn : winCool), x + fx * (w / 3), 2.2 + fy * 2.6, z + 2.56));
      }
    }
    // rooftop clutter so the skyline reads as a real street
    const roofM = mat(0x33383f, 0.85);
    group.add(at(box(1.1, 0.6, 0.9, roofM), x - w * 0.2, h + 0.6, z - 1));
    group.add(at(box(0.7, 0.45, 0.6, roofM), x + w * 0.18, h + 0.52, z + 0.8));
    group.add(at(cyl(0.05, 0.05, 1.7, roofM, 8), x + w * 0.3, h + 1.15, z - 1.4));
    if (h > 7) {
      group.add(at(cyl(1.0, 1.0, 1.6, mat(0x2a2d33, 0.8), 14), x - 1.6, h + 1.2, z + 0.6));
      group.add(at(cyl(0.04, 0.04, 2.4, roofM, 6), x + 1.4, h + 1.5, z));
      group.add(at(box(0.1, 0.1, 0.1, emissive(0xff3b30, 1.4)), x + 1.4, h + 2.75, z));
    }
  }
}

function buildCar() {
  const car = new T.Group();
  const paint = mat(0x7e2b2b, 0.42, 0.55);
  const paintDark = mat(0x5c1f1f, 0.5, 0.5);
  const glass = fresh({color: 0x0d1420, roughness: 0.12, metalness: 0.6, transparent: true, opacity: 0.92});
  const trim = mat(0x2a2d33, 0.7);
  const rubber = mat(0x101114, 0.95);

  car.add(at(box(4.6, 0.72, 1.9, paint), 0, 0.78, 0));
  car.add(at(box(4.2, 0.3, 1.84, paintDark), 0, 0.42, 0));
  car.add(at(box(2.5, 0.62, 1.72, paint), -0.25, 1.4, 0));           // cabin
  car.add(at(box(2.3, 0.5, 1.66, glass), -0.25, 1.44, 0));           // glass band
  car.add(at(box(2.34, 0.1, 1.7, paintDark), -0.25, 1.72, 0));       // roof
  // hood + boot slopes
  const hood = box(1.2, 0.16, 1.8, paint, 1.6, 1.1, 0); hood.rotation.z = -0.1; car.add(hood);
  const boot = box(0.9, 0.16, 1.8, paint, -1.85, 1.08, 0); boot.rotation.z = 0.08; car.add(boot);
  // bumpers
  car.add(at(box(0.2, 0.34, 1.86, trim), 2.32, 0.62, 0));
  car.add(at(box(0.2, 0.34, 1.86, trim), -2.32, 0.62, 0));
  // wheels (spokes on the camera-facing south pair)
  for (const [wx, wz] of [[1.5, 0.95], [1.5, -0.95], [-1.5, 0.95], [-1.5, -0.95]]) {
    const wheel = cyl(0.36, 0.36, 0.26, rubber, 18);
    wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.36, wz); car.add(wheel);
    const hub = cyl(0.17, 0.17, 0.28, mat(0x8f959e, 0.35, 0.8), 14);
    hub.rotation.x = Math.PI / 2; hub.position.set(wx, 0.36, wz); car.add(hub);
    if (wz > 0) {
      for (let k = 0; k < 5; k++) {
        const spoke = box(0.05, 0.27, 0.03, mat(0x8f959e, 0.35, 0.8));
        spoke.position.set(wx, 0.36, wz + 0.15);
        spoke.rotation.z = (k * Math.PI * 2) / 5;
        car.add(spoke);
      }
    }
  }
  // wipers, headrests, dash glow (seen through the south glass)
  const wiper1 = box(0.5, 0.028, 0.02, trim); wiper1.position.set(0.35, 1.3, 0.86); wiper1.rotation.z = 0.32; car.add(wiper1);
  const wiper2 = box(0.44, 0.028, 0.02, trim); wiper2.position.set(-0.5, 1.3, 0.86); wiper2.rotation.z = -0.24; car.add(wiper2);
  for (const hz of [0.35, -0.55]) car.add(at(box(0.15, 0.2, 0.3, mat(0x23262b, 0.9)), -0.75, 1.5, hz));
  car.add(at(box(0.06, 0.04, 1.3, emissive(0x8fd0ff, 0.55)), 0.85, 1.4, 0));
  // lights
  for (const lz of [0.55, -0.55]) {
    car.add(at(box(0.08, 0.16, 0.4, emissive(0xfff2cf, 1.6)), 2.3, 0.9, lz));
    car.add(at(box(0.08, 0.18, 0.3, emissive(0xff3b30, 1.4)), -2.3, 0.92, lz));
  }
  // mirror + plate + exhaust
  const mir = box(0.16, 0.1, 0.06, trim); mir.position.set(1.0, 1.3, 0.98); mir.rotation.y = 0.3; car.add(mir);
  const plate = new T.Mesh(new T.PlaneGeometry(0.5, 0.19), fresh({map: plateTex(), roughness: 0.7}));
  plate.position.set(-2.43, 0.72, 0); plate.rotation.y = -Math.PI / 2; car.add(plate);
  const exh = cyl(0.05, 0.05, 0.2, mat(0x8f959e, 0.35, 0.85), 12);
  exh.rotation.z = Math.PI / 2; exh.position.set(-2.4, 0.34, -0.55); car.add(exh);

  // rear-left filler: open flap, dark recess, inserted nozzle, cap on a tether.
  // Car sits unrotated at (0.5,0,−6): local +z is world south, so the z signs
  // below are POSITIVE (world z ≈ −5.0, proud of the south face).
  car.add(at(box(0.34, 0.3, 0.05, paintDark), -1.5, 1.0, 0.97));
  const flap = box(0.3, 0.26, 0.03, paint, -1.5, 1.0, 1.06); flap.rotation.x = -1.9; car.add(flap);
  const recess = cyl(0.14, 0.14, 0.1, mat(0x0d0e11, 0.95), 16);
  recess.rotation.x = Math.PI / 2; recess.position.set(-1.5, 1.0, 0.92); car.add(recess);
  const fillerNoz = new T.Group();
  fillerNoz.add(at(cyl(0.07, 0.06, 0.4, mat(0x9aa6b4, 0.35, 0.8), 12), 0, 0, 0.1));
  fillerNoz.add(at(box(0.14, 0.2, 0.3, mat(0x2c3036, 0.7)), 0, 0.1, 0.34));
  fillerNoz.position.set(-1.5, 1.0, 0.86); fillerNoz.rotation.x = Math.PI / 2 - 0.5;
  car.add(fillerNoz);
  car.add(at(box(0.012, 0.14, 0.012, mat(0x3a3f46, 0.7)), -1.32, 1.1, 1.0));
  const cap = cyl(0.08, 0.08, 0.03, mat(0x8f959e, 0.5, 0.6), 14);
  cap.rotation.x = Math.PI / 2 - 0.5; cap.position.set(-1.32, 0.98, 1.02); car.add(cap);
  return car;
}

/** Low-poly pigeon: body, head, beak, tail, two shoulder-pivoted wings. */
function buildPigeon() {
  const g = new T.Group();
  const bodyM = mat(0x8a93a5, 0.85);
  const wingM = mat(0x59616f, 0.85);
  const body = new T.Mesh(new T.SphereGeometry(0.11, 10, 8), bodyM);
  body.scale.set(1.5, 1.0, 1.0); body.position.y = 0.15;
  body.castShadow = true;
  g.add(body);
  const head = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), bodyM);
  head.position.set(0.15, 0.26, 0); head.castShadow = true;
  g.add(head);
  const beak = new T.Mesh(new T.ConeGeometry(0.018, 0.06, 6), mat(0xe8a13a, 0.7));
  beak.rotation.z = -Math.PI / 2; beak.position.set(0.21, 0.25, 0);
  g.add(beak);
  const tail = box(0.1, 0.02, 0.07, wingM, -0.19, 0.17, 0);
  tail.rotation.z = 0.28; g.add(tail);
  const wL = new T.Group(); wL.position.set(0.02, 0.19, 0.05);
  wL.add(at(box(0.13, 0.015, 0.1, wingM), 0, 0, 0.05));
  const wR = new T.Group(); wR.position.set(0.02, 0.19, -0.05);
  wR.add(at(box(0.13, 0.015, 0.1, wingM), 0, 0, -0.05));
  g.add(wL, wR);
  return {g, head, wL, wR};
}

function buildPump(index) {
  const pump = new T.Group();
  const body = mat(0x2f6db3, 0.55, 0.3);
  const dark = mat(0x14161a, 0.8);
  pump.add(at(box(1.1, 1.8, 0.66, body), 0, 0.9, 0));
  pump.add(at(box(1.2, 0.14, 0.76, mat(0x224a7c, 0.6)), 0, 1.86, 0));
  pump.add(at(box(1.0, 0.5, 0.06, dark), 0, 1.45, 0.35));
  const screen = new T.Mesh(new T.PlaneGeometry(0.86, 0.42), fresh({map: pumpScreenTex(), emissive: 0xffffff, emissiveMap: pumpScreenTex(), emissiveIntensity: 1.1, toneMapped: false}));
  screen.position.set(0, 1.45, 0.39); pump.add(screen);
  // 'STOPPED' plate drops over the display once the shutoff fires (t ≥ 65.54)
  const stopped = new T.Mesh(new T.PlaneGeometry(0.86, 0.42), fresh({
    map: stoppedTex(), emissive: 0xffffff, emissiveMap: stoppedTex(),
    emissiveIntensity: 1.1, toneMapped: false,
  }));
  stopped.position.set(0, 1.45, 0.395);
  stopped.visible = false;
  pump.add(stopped);
  pump.userData.stopped = stopped;
  pump.add(at(box(0.92, 0.07, 0.03, emissive(0x4fa8ff, 1.1)), 0, 1.98, 0.3));
  // instruction decal down the face
  const decal = new T.Mesh(new T.PlaneGeometry(0.3, 0.62), fresh({
    map: pumpDecalTex(), roughness: 0.7,
  }));
  decal.position.set(-0.34, 1.0, 0.36);
  pump.add(decal);
  // keypad
  pump.add(at(box(0.2, 0.24, 0.03, dark), 0.3, 1.02, 0.35));
  for (let kb = 0; kb < 6; kb++) {
    pump.add(at(box(0.045, 0.038, 0.014, mat(0x394048, 0.6)),
      0.25 + (kb % 2) * 0.08, 1.09 - Math.floor(kb / 2) * 0.06, 0.37));
  }
  // holster + parked nozzle
  pump.add(at(box(0.1, 0.3, 0.12, mat(0x2f343b, 0.65)), 0.58, 1.5, 0.1));
  const noz = new T.Group();
  noz.add(at(cyl(0.05, 0.045, 0.5, mat(0x9aa6b4, 0.35, 0.8), 10), 0, 0.1, 0));
  noz.add(at(box(0.16, 0.3, 0.14, mat(0x2c3036, 0.7)), 0, -0.15, 0));
  noz.add(at(box(0.05, 0.16, 0.05, mat(0x1a1c20, 0.8)), 0.0, -0.3, 0.02));
  noz.position.set(0.62, 1.62, 0.08); noz.rotation.z = 0.5;
  pump.add(noz);
  // hose loop
  const hose = new T.CatmullRomCurve3([
    new T.Vector3(0.55, 1.4, -0.2), new T.Vector3(0.95, 1.0, -0.3),
    new T.Vector3(0.9, 0.5, -0.1), new T.Vector3(0.66, 1.3, 0.05),
  ]);
  pump.add(new T.Mesh(new T.TubeGeometry(hose, 24, 0.03, 8), mat(0x1a1c20, 0.85)));
  pump.add(at(box(1.14, 0.1, 0.7, mat(0x224a7c, 0.6)), 0, 0.05, 0));
  return pump;
}

export function buildStation(scene) {
  const group = new T.Group();
  scene.add(group);

  // ground
  const asphaltTex = groundTexture();
  asphaltTex.wrapS = asphaltTex.wrapT = T.RepeatWrapping;
  asphaltTex.repeat.set(6, 5);
  const ground = new T.Mesh(new T.PlaneGeometry(180, 140), fresh({map: asphaltTex, roughness: 0.96}));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  group.add(ground);
  // lane paint + forecourt markings
  const paintM = mat(0xd8d4c8, 0.9);
  for (let i = -1; i <= 1; i++) group.add(at(box(0.14, 0.012, 26, paintM), i * 3.4, 0.011, -16));
  const arrow1 = box(0.14, 0.012, 1.4, paintM, -4.7, 0.012, 1.6); arrow1.rotation.y = 0.5; group.add(arrow1);
  const arrow2 = box(0.14, 0.012, 1.4, paintM, -3.9, 0.012, 1.6); arrow2.rotation.y = -0.5; group.add(arrow2);
  // yellow pump-bay lines + a zebra crossing on the walk to the exhibit
  const bayM = mat(0xd8b23c, 0.85);
  for (const bx of [-10.6, -3.4]) group.add(at(box(0.12, 0.012, 5.4, bayM), bx, 0.013, -6.5));
  group.add(at(box(7.3, 0.012, 0.12, bayM), -7, 0.013, -3.9));
  for (const zx of [0.5, 1.25, 2.0]) group.add(at(box(0.42, 0.012, 2.2, paintM), zx, 0.014, 0.4));
  // puddles: low-roughness discs pick up the night IBL like wet asphalt
  const puddleM = fresh({color: 0x0d131e, roughness: 0.06, metalness: 0.85});
  for (const [px, pz, sx, sz] of [[-6.5, -1.8, 2.4, 1.1], [1.8, 3.0, 1.5, 0.8], [-11.5, -2.6, 1.8, 0.9]]) {
    const puddle = new T.Mesh(new T.CircleGeometry(1, 24), puddleM);
    puddle.rotation.x = -Math.PI / 2;
    puddle.position.set(px, 0.016, pz);
    puddle.scale.set(sx, sz, 1);
    group.add(puddle);
  }
  // drain grate + oil stain
  group.add(at(box(0.6, 0.02, 0.4, mat(0x0d0e11, 0.9)), 4.4, 0.012, 1.2));
  for (let i = 0; i < 4; i++) group.add(at(box(0.54, 0.026, 0.03, mat(0x2a2d33, 0.7)), 4.4, 0.015, 1.06 + i * 0.1));
  group.add(at(cyl(0.55, 0.55, 0.006, mat(0x0e0f12, 1), 20), 3.2, 0.013, 3.4));

  // canopy
  const roofM = mat(0x2c313b, 0.9);
  group.add(at(box(14.4, 0.5, 8.4, roofM), -8, 5.2, -8));
  group.add(at(box(14.8, 0.36, 8.8, mat(0x383f4a, 0.85)), -8, 5.55, -8));
  group.add(at(box(14.5, 0.1, 0.08, emissive(0xfff2d8, 0.3)), -8, 4.98, -3.78));
  group.add(at(box(14.5, 0.1, 0.08, emissive(0xfff2d8, 0.3)), -8, 4.98, -12.22));
  // downlight fixtures stay (geometry), but the day sun carries the court
  // fascia price board on the canopy's south face
  const priceBoard = new T.Mesh(new T.PlaneGeometry(6.4, 1.1), fresh({
    map: priceBoardTex(), emissive: 0xffffff, emissiveMap: priceBoardTex(),
    emissiveIntensity: 0.85, toneMapped: false,
  }));
  priceBoard.position.set(-8, 5.0, -3.72);
  group.add(priceBoard);
  // NO SMOKING roundel on the south-east column
  const noSmoke = new T.Mesh(new T.PlaneGeometry(0.56, 0.56), fresh({
    map: noSmokingTex(), emissive: 0xffffff, emissiveMap: noSmokingTex(),
    emissiveIntensity: 0.5, toneMapped: false,
  }));
  noSmoke.position.set(-2.0, 3.4, -4.64);
  group.add(noSmoke);
  for (const [dx, dz] of [[-14, -11], [-2, -11], [-14, -5], [-2, -5]]) {
    group.add(at(cyl(0.26, 0.3, 5.0, mat(0x3a4148, 0.7), 14), dx, 2.5, dz));
    group.add(at(cyl(0.4, 0.4, 0.16, mat(0x2c313b, 0.85), 14), dx, 0.08, dz));
  }
  for (const [dx, dz] of [[-11.5, -6], [-4.5, -6], [-11.5, -10], [-4.5, -10]]) {
    group.add(at(cyl(0.14, 0.14, 0.05, emissive(0xfff6e0, 2.4), 14), dx, 4.92, dz));
  }

  // pumps
  const pump1 = buildPump(1); pump1.position.set(-9, 0, -6.5); group.add(pump1);
  // both pumps face south so the READY → STOPPED display reads on the return
  const pump2 = buildPump(2); pump2.position.set(-5, 0, -6.5); group.add(pump2);
  const stoppedPlates = [pump1.userData.stopped, pump2.userData.stopped];

  // 'does your car send a signal?' — radio rings travel car → pump, then die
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

  // 'Nope!' — red X stamps over the filler as the camera arrives
  const nopeX = new T.Group();
  const xM = fresh({color: 0xff4433, emissive: 0xff2a20, emissiveIntensity: 2.6, transparent: true, opacity: 1});
  const xa = box(1.55, 0.2, 0.02, xM); xa.rotation.z = 0.78;
  const xb = box(1.55, 0.2, 0.02, xM); xb.rotation.z = -0.78;
  nopeX.add(xa, xb);
  nopeX.position.set(1.4, 1.15, -4.7);
  nopeX.visible = false;
  group.add(nopeX);
  // (daytime: the sun front-lights the filler — no warm pool needed)

  // car
  const car = buildCar();
  car.position.set(0.5, 0, -6);
  group.add(car);

  // street, lamp, sign, backdrop
  group.add(at(box(60, 0.02, 6, mat(0x101114, 0.95)), -2, 0.008, -15));
  for (let i = 0; i < 10; i++) group.add(at(box(1.6, 0.014, 0.12, mat(0xcfc9a8, 0.9)), -20 + i * 4.4, 0.014, -15));
  group.add(at(box(60, 0.16, 1.6, mat(0x23262b, 0.9)), -2, 0.08, -12.2));
  buildingRow(group);
  // street lamp
  group.add(at(cyl(0.07, 0.09, 5.4, mat(0x23262b, 0.7), 10), -13, 2.7, -12.5));
  group.add(at(box(0.8, 0.09, 0.12, mat(0x23262b, 0.7)), -12.6, 5.35, -12.5));
  group.add(at(box(0.34, 0.12, 0.18, emissive(0xffe9a8, 0.3)), -12.25, 5.28, -12.5));
  // slack cables from the lamp to the backdrop roofs
  const cableM = mat(0x0e0f12, 0.9);
  for (const [ex, ey, ez] of [[-15.5, 7.0, -17.5], [-7.5, 6.6, -18.0]]) {
    const span = new T.QuadraticBezierCurve3(
      new T.Vector3(-12.6, 5.3, -12.5),
      new T.Vector3((-12.6 + ex) / 2, Math.min(5.3, ey) - 0.9, (-12.5 + ez) / 2),
      new T.Vector3(ex, ey, ez),
    );
    group.add(new T.Mesh(new T.TubeGeometry(span, 16, 0.018, 5), cableM));
  }
  // forecourt sign
  const signPole = cyl(0.1, 0.12, 4.6, mat(0x2c313b, 0.7), 12);
  signPole.position.set(-16.5, 2.3, -13.4); group.add(signPole);
  const board = forecourtSign();
  board.position.set(-16.5, 5.0, -13.3); board.rotation.y = 0.35; group.add(board);
  // bollards + bin
  for (const [bx, bz] of [[-10.6, -5.2], [-7.4, -5.2], [-3.4, -5.2]]) {
    group.add(at(cyl(0.09, 0.11, 0.9, mat(0xd8b23c, 0.6), 12), bx, 0.45, bz));
    group.add(at(cyl(0.11, 0.11, 0.1, mat(0x1a1c20, 0.8), 12), bx, 0.9, bz));
  }
  group.add(at(cyl(0.3, 0.26, 0.8, mat(0x2c313b, 0.85), 14), -12.6, 0.4, -6.4));
  // A-frame wet-floor sign where the camera passes on its way to the exhibit
  const aFrame = new T.Group();
  const wetM = fresh({map: wetFloorTex(), roughness: 0.75});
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

  // pigeons: one pecks on the court through the dive, one bursts to the
  // canopy roof as the camera skims past (all motion is a pure function of t)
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
