// Skinner's laboratory: brick building with a wide doorway the camera enters.
// Outside: Skinner pitches the idea, pigeon on his hand, to two laughing
// officers beside a table-top missile model. Inside: the slide projector and
// pull-down screen with target photographs, six training boxes on the back
// bench (choice cards, grain hoppers, lamps, recorders), six pigeon
// "employees" in garrison caps, holding cages, chalkboard, and the payroll
// desk where the birds line up to be paid in seeds.
import {T, mat, mesh, box, ball, rod, batch} from './kit.js';
import {ZONES} from './layout.js';
import {signPlane, crate, chair, table, lamp, barrel} from './build.js';
import {pigeon, peckWave, aimPoint} from './pigeon.js';
import {missile} from './missile.js';
import {person, handWorld} from './people.js';
import {brick, choiceCard, seaPhoto, shipSprite, sign, planks} from './textures.js';
import {ramp, clamp, hash} from '../direction/math.js';

const glow = (c, o = 1) => new T.MeshBasicMaterial({color: c, toneMapped: false, transparent: o < 1, opacity: o, depthWrite: o >= 1});

/** Aerial target photographs for the big screen (ship, harbour, bridge). */
function targetPhoto(kind) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d');
  if (kind === 0) { g.drawImage(seaPhoto().image, 0, 0, 512, 384); g.drawImage(shipSprite().image, 120, 120, 300, 150); }
  else if (kind === 1) { g.fillStyle = '#7a8a5a'; g.fillRect(0, 0, 512, 384); g.fillStyle = '#2f6d84'; g.beginPath(); g.moveTo(0, 220); g.bezierCurveTo(200, 180, 300, 300, 512, 250); g.lineTo(512, 384); g.lineTo(0, 384); g.fill();
    g.fillStyle = '#c9c2b4'; for (let i = 0; i < 40; i++) g.fillRect(30 + (i % 10) * 46, 30 + Math.floor(i / 10) * 40, 30, 24); g.fillStyle = '#5d6468'; g.fillRect(180, 250, 130, 18); g.fillRect(330, 290, 110, 16); }
  else { g.fillStyle = '#8a9a5a'; g.fillRect(0, 0, 512, 384); g.fillStyle = '#2f6d84'; g.fillRect(0, 150, 512, 90); g.fillStyle = '#6a6460'; g.fillRect(60, 175, 400, 40); g.fillStyle = '#4a4440'; for (let x = 80; x < 460; x += 48) g.fillRect(x, 160, 10, 70); }
  g.strokeStyle = '#2a2a2a'; g.lineWidth = 10; g.strokeRect(0, 0, 512, 384);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

export function buildLab(scene) {
  const L = ZONES.lab, group = new T.Group(); group.name = 'skinner-lab'; scene.add(group);
  const x0 = L.x - L.w / 2, x1 = L.x + L.w / 2, zb = L.z - L.d / 2, zf = L.z + L.d / 2;
  const shell = new T.Group(); group.add(shell); shell.userData.noShadowCast = true;
  const bt = brick(); bt.wrapS = bt.wrapT = T.RepeatWrapping; bt.repeat.set(6, 2);
  const brickM = new T.MeshStandardMaterial({map: bt, roughness: .9});
  const inside = mat(0xe9e2cc, .9);
  const W = (x, y, z, w, h, d, m = brickM) => mesh(shell, new T.BoxGeometry(w, h, d), m, [x, y, z]);
  // Walls: back, sides, front split around the 6 m doorway.
  W(L.x, L.h / 2, zb + 0.25, L.w, L.h, 0.5);
  W(x0 + 0.25, L.h / 2, L.z, 0.5, L.h, L.d); W(x1 - 0.25, L.h / 2, L.z, 0.5, L.h, L.d);
  W((x0 + L.x - 3) / 2, L.h / 2, zf - 0.25, L.x - 3 - x0, L.h, 0.5); W((x1 + L.x + 3) / 2, L.h / 2, zf - 0.25, x1 - L.x - 3, L.h, 0.5);
  W(L.x, 7.1, zf - 0.25, 6, 3.8, 0.5);
  // Interior plaster skin (inside faces) + floor + ceiling.
  box(shell, inside, [L.x, 4.5, zb + 0.53], [L.w - 1.1, 8.9, 0.04]);
  box(shell, mat(0x8a7a62, .85), [L.x, 0.05, L.z], [L.w - 1, 0.1, L.d - 1]);
  box(shell, mat(0xd9d2c0, .9), [L.x, 8.7, L.z], [L.w - 1, 0.2, L.d - 1]);
  box(shell, mat(0x6a5a4a, .7), [L.x, 9.35, L.z], [L.w + 1.4, 0.7, L.d + 1.4]);
  for (const x of [x0 + 5, x0 + 11, x1 - 11, x1 - 5]) { box(shell, mat(0xe9e4d6, .4), [x, 4.6, zf + 0.02], [2.6, 2.8, 0.06]); box(shell, mat(0x9fb8be, .12, .3), [x, 4.6, zf + 0.05], [2.2, 2.4, 0.04]); box(shell, mat(0x9fb8be, .12, .3), [x, 4.6, zf - 0.55], [2.2, 2.4, 0.04]); }
  box(shell, mat(0x6a5a4a, .8), [L.x, 0.15, zf + 1.4], [8, 0.3, 2.6]);
  box(shell, mat(0x6a5a4a, .8), [L.x, 5.1, zf + 0.9], [7.2, 0.18, 2.0]);
  batch(shell);
  signPlane(group, 'LABORATORY', [L.x, 7.4, zf + 0.04], [8, 1.3], 0, {bg: '#e9dfc4', ink: '#5a2a1e', border: '#5a2a1e'});
  signPlane(group, 'B. F. SKINNER · ANIMAL BEHAVIOR', [L.x, 5.6, zf + 0.04], [5.6, 0.5], 0, {w: 1024, h: 96, bg: '#2a3a40', ink: '#e9dfc4', font: 'bold 54px Caption, Arial Black, sans-serif'});
  const dress = new T.Group(); group.add(dress);
  // Exterior: flowerbeds, bicycle rack, crates, a rooftop coop with a flock.
  for (const s of [-1, 1]) { box(dress, mat(0x6a5a3a, .9), [L.x + s * 9, 0.2, zf + 1.4], [6, 0.4, 1.2]); for (let i = 0; i < 6; i++) ball(dress, mat([0xd8573a, 0xe9c84a, 0xf1eee4][i % 3], .8), [L.x + s * 9 - 2.5 + i, 0.6, zf + 1.4], 0.32); }
  for (let i = 0; i < 4; i++) crate(dress, [x1 + 2, 0.45 + (i > 2 ? 0.9 : 0), zf - 3 - i * 1.2], [1, 0.9, 1]);
  // Interior: back bench with six training boxes.
  const benchY = 0.95, boxZ = zb + 2.1, X = i => L.x - 3.75 + i * 1.5, BIRD_Z = boxZ - 0.15;
  box(dress, mat(0x6a4f34, .7), [L.x, benchY - 0.04, boxZ - 0.05], [11, 0.08, 1.1]);
  for (const x of [L.x - 5.3, L.x - 1.8, L.x + 1.8, L.x + 5.3]) box(dress, mat(0x5a3f2c, .7), [x, benchY / 2, boxZ - 0.05], [0.12, benchY - 0.08, 1.0]);
  // Cards sit at the birds' head height, one neck-length ahead, so each peck lands on the picture.
  const choice = choiceCard(), employees = [], trays = [], flashes = [], lamps = [], cards = [], targets = [], CARD_Y = benchY + 0.32;
  const aims = Array.from({length: 6}, () => new T.Vector3());
  for (let i = 0; i < 6; i++) {
    const x = X(i), bx = new T.Group(); bx.position.set(x, benchY, boxZ); dress.add(bx);
    const wood = mat(0xb08a5a, .8);
    box(bx, wood, [0, 0.4, -0.36], [1.04, 0.8, 0.04]);
    for (const s of [-1, 1]) box(bx, wood, [s * 0.5, 0.4, 0], [0.04, 0.8, 0.72]);
    box(bx, wood, [0, 0.82, 0], [1.08, 0.04, 0.76]);
    box(bx, mat(0x8a6a44, .8), [0, 0.01, 0], [1.04, 0.02, 0.72]);
    box(bx, mat(0x2a2e30, .5, .4), [0.38, 0.95, -0.2], [0.18, 0.22, 0.2]);
    mesh(bx, new T.CylinderGeometry(0.06, 0.06, 0.18, 14), mat(0xc9a35a, .3, .7), [-0.32, 0.92, -0.15]).rotation.z = Math.PI / 2;
  }
  batch(dress);
  for (let i = 0; i < 6; i++) {
    const x = X(i);
    const card = mesh(group, new T.PlaneGeometry(0.8, 0.4), new T.MeshBasicMaterial({map: i === 2 ? choice : seaPhoto(), toneMapped: false}), [x, CARD_Y, boxZ - 0.335]);
    cards.push(card);
    // Peck target: the ship. On the choice card it is the left photo (canvas x 270 of 1024 → −0.189 m).
    if (i !== 2) targets.push([mesh(group, new T.PlaneGeometry(0.36, 0.18), new T.MeshBasicMaterial({map: shipSprite(), transparent: true, alphaTest: .05, toneMapped: false}), [x + 0.05 * Math.sin(i), CARD_Y, boxZ - 0.33]), [0, 0, 0]]);
    else targets.push([card, [(270 / 1024 - 0.5) * 0.8, 0, 0]]);
    if (i === 2) card.name = 'choice-card';
    const fl = mesh(group, new T.RingGeometry(0.03, 0.05, 20), glow(0xffe08a), [x - 0.2, CARD_Y, boxZ - 0.325]); flashes.push(fl);
    const tray = new T.Group(); tray.position.set(x + 0.3, benchY + 0.02, boxZ - 0.26); group.add(tray);
    box(tray, mat(0x6a6f72, .4, .6), [0, 0, 0], [0.18, 0.04, 0.12]);
    for (let k = 0; k < 9; k++) ball(tray, mat(0xe0b55a, .7), [-0.06 + (k % 3) * 0.06, 0.03, -0.03 + Math.floor(k / 3) * 0.03], 0.016);
    trays.push(tray);
    const lt = ball(group, new T.MeshBasicMaterial({color: 0x554a30, toneMapped: false}), [x + 0.3, benchY + 0.6, boxZ - 0.33], 0.03); lamps.push(lt);
    const b = pigeon(group, {scale: 1, cap: true, palette: ['rock', 'checker', 'rock', 'dark', 'pale', 'rock'][i], phase: i * 0.37, name: i === 2 ? 'hero-trainee' : `employee-${i}`});
    b.root.position.set(x - (i === 2 ? 0.16 : 0.05), benchY + 0.02, BIRD_Z); b.root.rotation.y = Math.PI + (i === 2 ? 0.0 : 0);
    employees.push(b);
  }
  signPlane(group, 'TRAINING', [L.x, benchY + 1.55, zb + 0.56], [3, 0.5], 0, {bg: '#2a3a40', ink: '#ffd97a', font: 'bold 60px Caption, Arial Black, sans-serif'});
  // Slide projector on a cart + pull-down screen on the west back wall.
  const sx = x0 + 6;
  box(group, mat(0xe9e4d6, .7), [sx, 3.6, zb + 0.62], [4.4, 3.2, 0.04]);
  mesh(group, new T.CylinderGeometry(0.08, 0.08, 4.6, 10), mat(0x2a2e30, .5, .5), [sx, 5.3, zb + 0.66]).rotation.z = Math.PI / 2;
  const photos = [0, 1, 2].map(targetPhoto);
  const slide = mesh(group, new T.PlaneGeometry(4.0, 2.9), new T.MeshBasicMaterial({map: photos[0], toneMapped: false}), [sx, 3.6, zb + 0.66]); slide.name = 'target-slides';
  table(group, sx + 4.2, zb + 8.6, 1.0, 0.7, 0.9, 0x5a6266);
  const proj = new T.Group(); proj.position.set(sx + 4.2, 0.9, zb + 8.6); group.add(proj);
  box(proj, mat(0x3a4448, .5, .4), [0, 0.18, 0], [0.42, 0.34, 0.5]);
  mesh(proj, new T.CylinderGeometry(0.09, 0.11, 0.24, 14), mat(0x1d2124, .3, .6), [0, 0.2, -0.34]).rotation.x = Math.PI / 2;
  const beamV = new T.Vector3(sx, 3.6, zb + 0.7).sub(new T.Vector3(sx + 4.2, 1.1, zb + 8.2));
  const beam = mesh(group, new T.CylinderGeometry(1.5, 0.08, beamV.length(), 20, 1, true), new T.MeshBasicMaterial({color: 0xfff4d0, transparent: true, opacity: 0.08, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide}), new T.Vector3(sx + 4.2, 1.1, zb + 8.2).addScaledVector(beamV, 0.5).toArray());
  beam.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), beamV.clone().normalize());
  // Holding cages on the west wall, chalkboard, lab tables, lamps.
  const cages = new T.Group(); group.add(cages);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
    const cx = x0 + 1.0, cy = 0.6 + r * 1.0, cz = L.z - 3 + c * 1.6;
    box(cages, mat(0x8a6f4c, .8), [cx, cy - 0.38, cz], [1.0, 0.04, 1.4]);
    for (const dz of [-0.68, 0.68]) for (const dx of [-0.46, 0.46]) rod(cages, mat(0x9aa4a8, .4, .6), [cx + dx, cy - 0.36, cz + dz], [cx + dx, cy + 0.42, cz + dz], 0.012);
    for (let k = -5; k <= 5; k++) rod(cages, mat(0x9aa4a8, .4, .6), [cx + 0.47, cy - 0.36, cz + k * 0.13], [cx + 0.47, cy + 0.42, cz + k * 0.13], 0.006);
    box(cages, mat(0x9aa4a8, .4, .6), [cx, cy + 0.42, cz], [1.0, 0.02, 1.4]);
  }
  batch(cages);
  const caged = [];
  for (let k = 0; k < 6; k++) { const p = pigeon(group, {scale: 0.95, palette: ['rock', 'pale', 'dark', 'checker', 'rock', 'pale'][k], phase: k}); p.root.position.set(x0 + 1.0, 0.24 + (k % 2) * 1.0, L.z - 3 + Math.floor(k / 2) * 1.6 + 0.2); p.root.rotation.y = Math.PI / 2; caged.push(p); }
  const chalk = mesh(group, new T.PlaneGeometry(3.6, 1.8), new T.MeshStandardMaterial({map: sign('PECK = FOOD', {w: 1024, h: 512, bg: '#28473b', ink: '#ecefe6', font: 'bold 120px Caption, Arial Black, sans-serif', lines: ['PECK  →  FOOD', 'TARGET ✓']}), roughness: .9}), [x1 - 0.56, 2.6, L.z - 2.5]);
  chalk.rotation.y = -Math.PI / 2;
  table(group, L.x - 6, L.z + 1.5, 2.4, 1.1, 0.9, 0x6a4f34); table(group, L.x + 1, L.z + 2, 2.4, 1.1, 0.9, 0x6a4f34);
  for (const [x, z] of [[L.x - 6.6, L.z + 1.4], [L.x + 0.6, L.z + 2.1]]) { box(group, mat(0xf2ead2, .9), [x, 0.91, z], [0.32, 0.02, 0.42]); box(group, mat(0x2a3a40, .7), [x + 0.6, 0.93, z + 0.1], [0.2, 0.06, 0.28]); }
  for (const x of [L.x - 10, L.x - 3, L.x + 4, L.x + 11]) lamp(group, [x, 8.6, L.z - 1], 3.2);
  // East end of the back wall (the turn from the row to the payroll sweeps
  // across it): Skinner's cumulative recorders inking each bird's peck count
  // on paper rolls, a PECKS-PER-MINUTE wall chart, binders, and the seed store.
  const rec = new T.Group(); group.add(rec); const recZ = zb + 1.05;
  box(rec, mat(0x6a4f34, .7), [x1 - 6.2, benchY - 0.04, recZ], [8.6, 0.08, 0.9]);
  for (const x of [x1 - 10, x1 - 6.2, x1 - 2.4]) box(rec, mat(0x5a3f2c, .7), [x, benchY / 2, recZ], [0.12, benchY - 0.08, 0.8]);
  box(rec, mat(0x6a4f34, .7), [x1 - 6.2, 2.75, zb + 0.75], [8.6, 0.05, 0.4]);
  for (let k = 0; k < 14; k++) box(rec, mat([0x2b3a55, 0x7a2a22, 0x3c5a3a, 0xb08a42][k % 4], .7), [x1 - 9.9 + k * 0.26 + (k > 6 ? 1.6 : 0), 3.0, zb + 0.75], [0.07, 0.42, 0.3]);
  for (let i = 0; i < 3; i++) {
    const rx = x1 - 9.4 + i * 1.5;
    box(rec, mat(0x3a4448, .45, .5), [rx, benchY + 0.16, recZ], [0.9, 0.32, 0.5]);
    for (const dx of [-0.32, 0.32]) mesh(rec, new T.CylinderGeometry(0.08, 0.08, 0.36, 14), mat(0xece6d4, .8), [rx + dx, benchY + 0.4, recZ - 0.02]).rotation.x = Math.PI / 2;
  }
  for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) mesh(rec, new T.SphereGeometry(0.4, 12, 8), mat(0xc9b58a, .95), [x1 - 2.6 + k * 0.85, 0.4, recZ + 0.1 + i * 0.05 - (i ? 0 : 0)], [1, 1.1 + 0.1 * i, 0.8]).position.z = zb + 1.0 + i * 0.95;
  batch(rec);
  const recPaper = [0, 1, 2].map(i => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#f4efe0'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#c9d6dc'; g.lineWidth = 1;
    for (let x = 0; x < 256; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); }
    g.strokeStyle = '#1d3a6a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 118);
    let y = 118; for (let x = 0; x <= 256; x += 4) { y -= (hash(x, i + 7) > 0.35 ? 1.6 + i * 0.4 : 0); if (y < 10) y = 118; g.lineTo(x, y); } g.stroke();
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = T.RepeatWrapping; tx.repeat.set(0.5, 1);
    const m = mesh(group, new T.PlaneGeometry(0.62, 0.3), new T.MeshBasicMaterial({map: tx, toneMapped: false}), [x1 - 9.4 + i * 1.5, benchY + 0.33, recZ + 0.26]);
    m.rotation.x = -0.9; return tx;
  });
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d');
    g.fillStyle = '#ece4cc'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#2a3a40'; g.lineWidth = 6; g.strokeRect(3, 3, 506, 378);
    g.fillStyle = '#2a3a40'; g.font = 'bold 40px Caption, Arial Black, sans-serif'; g.textAlign = 'center'; g.fillText('PECKS PER MINUTE', 256, 52);
    g.lineWidth = 4; g.beginPath(); g.moveTo(60, 80); g.lineTo(60, 340); g.lineTo(480, 340); g.stroke();
    g.strokeStyle = '#b8322a'; g.lineWidth = 8; g.beginPath(); g.moveTo(60, 330);
    for (let k = 1; k <= 10; k++) g.lineTo(60 + k * 42, 330 - 240 * (1 - Math.exp(-k / 3.2)));
    g.stroke(); g.fillStyle = '#2a3a40'; g.font = 'bold 26px Caption, Arial Black, sans-serif'; g.fillText('WEEKS OF TRAINING', 280, 372);
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
    mesh(group, new T.PlaneGeometry(2.4, 1.8), new T.MeshStandardMaterial({map: tx, roughness: .8}), [x1 - 4.6, 4.4, zb + 0.59]);
  }
  signPlane(group, 'SEED STORE', [x1 - 2.2, 2.0, zb + 0.59], [1.8, 0.4], 0, {bg: '#2a3a40', ink: '#ffd97a', font: 'bold 56px Caption, Arial Black, sans-serif'});
  // Payroll desk: counter, sign, seed sack, three capped pigeons queueing.
  const PX = x1 - 4.5, PZ = L.z + 2.5;
  box(group, mat(0x7a5a3a, .7), [PX, 0.55, PZ], [2.6, 1.1, 0.9]);
  box(group, mat(0x6a4a2e, .7), [PX, 1.12, PZ], [2.8, 0.06, 1.0]);
  signPlane(group, 'PAYROLL', [PX, 2.5, PZ - 0.2], [2.4, 0.6], 0, {bg: '#2a3a40', ink: '#ffd97a', border: '#ffd97a'});
  signPlane(group, 'WAGES: SEEDS ONLY', [PX, 0.62, PZ + 0.46], [2.3, 0.4], 0, {w: 1024, h: 160, bg: '#e9dfc4', ink: '#5a2a1e', font: 'bold 84px Caption, Arial Black, sans-serif'});
  for (const s of [-1, 1]) rod(group, mat(0x2a2e30), [PX + s * 1.1, 2.8, PZ - 0.2], [PX + s * 1.1, 8.6, PZ - 0.2], 0.01);
  const sack = mesh(group, new T.SphereGeometry(0.42, 14, 10), mat(0xc9b58a, .95), [PX + 1.7, 0.42, PZ - 0.3], [1, 1.15, 0.85]);
  mesh(group, new T.CylinderGeometry(0.34, 0.3, 0.1, 14), mat(0xe0b55a, .9), [PX + 1.7, 0.92, PZ - 0.3]);
  const plate = mesh(group, new T.CylinderGeometry(0.13, 0.1, 0.03, 18), mat(0xe9e4d6, .4), [PX - 0.6, 1.165, PZ + 0.1]);
  const payPile = [];
  for (let k = 0; k < 14; k++) payPile.push(ball(group, mat(0xe0b55a, .7), [PX - 0.6 + (hash(k, 3) - 0.5) * 0.15, 1.19 + hash(k, 4) * 0.02, PZ + 0.1 + (hash(k, 5) - 0.5) * 0.12], 0.014));
  const queue = [0, 1, 2].map(i => { const p = pigeon(group, {scale: 1.05, cap: true, palette: ['dark', 'rock', 'checker'][i], phase: i * 0.9, name: `payroll-pigeon-${i}`}); p.root.position.set(PX - 0.15 + i * 0.45, 1.15, PZ + 0.1); p.root.rotation.y = -Math.PI / 2; return p; });
  // Missile model on a little stand for the pitch outside.
  const stand = new T.Group(); stand.position.set(L.x - 2.2, 0, zf + 1.6); group.add(stand);
  table(stand, 0, 0, 0.8, 0.6, 1.0, 0x5a3f2c);
  const model = missile(stand, {name: 'model-missile'}); model.root.scale.setScalar(0.12); model.root.position.set(0, 1.12, 0); model.root.rotation.y = 0.5; model.birds.forEach(b => { b.root.visible = false; });
  rod(stand, mat(0x2a2e30), [0, 1.0, 0], [0, 1.1, 0], 0.01);

  /* ---------------------------------------------------------- people */
  const cast = [];
  const outside = t => t < 18.3 || t > 29.2;
  const sk = person(group, 'skinner-pitch', 'skinner', L.x, zf + 1.4, 0, t => ({hidden: outside(t), arms: t > 25.2 ? [-1.25, -2.4, 0.3, -0.15] : [-0.2, -1.5, 0.12, -0.12], look: t > 25.2 && t < 26.8 ? -0.5 : 0, mouth: t > 25.3 && t < 27.2}));
  cast.push(sk);
  const pitchBird = pigeon(group, {scale: 1.05, name: 'pitch-pigeon'});
  // The officers flank Skinner, half-turned to the camera, so one frame holds all three faces.
  for (const [i, dx] of [[0, -1.45], [1, 1.45]]) cast.push(person(group, `laughing-officer-${i}`, i ? 'officer2' : 'officer', L.x + dx, zf + 1.9, -0.5 * Math.sign(dx), t => ({hidden: outside(t), laugh: t > 21.9 && t < 25.0 ? 1 : 0, mouth: t > 21.9 && t < 25.0, arms: t > 21.9 && t < 25.0 ? [-0.6 - 0.2 * Math.sin(t * 13), -0.6, 0.6, -0.6] : null})));
  cast.push(person(group, 'lab-skinner-projector', 'skinner', sx + 5.2, zb + 8.0, -2.3, t => ({hidden: t < 28.5 || t > 34.6, pose: t > 31.6 && t < 34.4 ? 'point' : null, look: -0.2})));
  cast.push(person(group, 'lab-skinner-box', 'skinner', X(2) + 1.05, boxZ + 1.0, -2.6, t => ({hidden: t < 34.6 || t > 46, nod: 0.25, look: t > 37.3 && t < 38.6 ? 0.3 : 0, pose: t > 38.9 && t < 41 ? 'present' : null}), {spec: {accessory: 'clipboard'}}));
  cast.push(person(group, 'lab-assistant', 'assistant', PX, PZ - 1.0, 0, t => ({arms: t > 43.6 ? [-0.8 - 0.3 * Math.max(0, Math.sin((t - 43.6) * 4)), -0.5, 0.2, -0.1] : null, look: t > 43.6 ? -0.4 : 0})));
  cast.push(person(group, 'lab-assistant-2', 'assistant2', L.x - 6, L.z + 0.4, 0.4, t => ({pose: t > 38.9 && t < 43 ? 'hold' : null, look: Math.sin(t * 0.5) * 0.3})));

  return {
    group, cast, employees,
    focus: {pitch: [L.x - 0.6, 1.9, zf + 1.6], door: [L.x, 2.5, zf], screen: [sx, 3.6, zb + 0.7], hero: [X(2) - 0.12, benchY + 0.35, boxZ - 0.2], tray: [X(2) + 0.3, benchY + 0.1, boxZ - 0.26], row: [L.x, benchY + 0.4, boxZ], payroll: [PX, 1.3, PZ]},
    stats: {trainingBoxes: 6, employees: employees.length, holdingCages: 8},
    update(t) {
      // Pigeon perched on Skinner's raised hand.
      pitchBird.root.visible = !outside(t);
      if (pitchBird.root.visible) { const h = handWorld(sk, 1, 0.12); pitchBird.root.position.set(h.x, h.y + 0.02, h.z); pitchBird.root.rotation.y = t > 25.2 ? 0.6 : 0.2; pitchBird.update(t, {look: t > 21.9 && t < 25 ? 0.6 * Math.sin(t * 3) : 0, flap: t > 25.25 && t < 25.8 ? 0.6 : 0}); }
      recPaper.forEach((tx, i) => { tx.offset.x = (t * (0.03 + i * 0.01)) % 1; });
      // Slides: ship → harbour → bridge at "pictures of targets".
      slide.material.map = photos[t < 32.85 ? 0 : t < 33.7 ? 1 : 2];
      beam.material.opacity = t > 28 && t < 46 ? 0.08 : 0.0;
      // Training: hero bird pecks the ship side, flash, hopper rises with grain.
      employees.forEach((b, i) => {
        const hero = i === 2;
        let peck = 0, look = 0, aim = null;
        const [tgt, local] = targets[i];
        if (hero) {
          b.root.position.x = X(2) - 0.16 + (t > 37.3 && t < 39 ? 0.28 : 0);
          if (t > 34.9 && t < 37.3) peck = peckWave(t, 1.8);
          else if (t >= 37.3 && t < 39.0) { peck = 0.5 + 0.5 * peckWave(t, 3); look = -0.75; }  // eating at the hopper
          else if (t >= 39.0) peck = peckWave(t, 2.4, 0.2);
          if (!(t >= 37.3 && t < 39.0)) aim = aimPoint(tgt, local, 0.003, aims[i]);
        } else {
          peck = t > 38.9 ? peckWave(t, 2.3 + 0.1 * i, i * 0.23) : (t > 30 ? peckWave(t, 1.2, i * 0.3) : 0);
          aim = aimPoint(tgt, local, 0.003, aims[i]);
        }
        b.update(t, aim ? {peck, aim} : {peck, look});
        // Reward flash exactly where the beak strikes the ship.
        const hit = aim && peck > 0.85 && (hero ? t > 34.9 : t > 30);
        flashes[i].visible = !!hit; flashes[i].scale.setScalar(1 + peck);
        if (hit) flashes[i].position.copy(aims[i]).addScaledVector(new T.Vector3(0, 0, 1), 0.002);
        const reward = hero ? ramp(37.3, 37.6, t) * (1 - ramp(38.8, 39.1, t)) : (t > 39 && ((t * 0.7 + i * 0.29) % 1) < 0.18 ? 1 : 0);
        trays[i].position.y = benchY + 0.02 + reward * 0.07;
        lamps[i].material.color.set(reward > 0.5 ? 0xfff0a0 : 0x554a30);
      });
      caged.forEach((b, i) => b.update(t, {look: 0.5 * Math.sin(t * 0.6 + i), peck: peckWave(t, 0.8, i * 0.4) * 0.5}));
      // Payroll: the first bird hops up for its seeds, the line shuffles.
      const pay = t > 43.6;
      queue.forEach((b, i) => {
        const shuffle = pay ? clamp((t - 44.4) / 0.6) * 0.45 : 0;
        b.root.position.x = PX - 0.15 + i * 0.45 - (i ? shuffle : 0);
        b.root.position.y = 1.15 + (i && pay && t < 45 ? Math.abs(Math.sin((t - 44.4) * 8)) * 0.04 : 0);
        b.update(t, {peck: i === 0 && pay ? peckWave(t, 2.6) : 0, look: i ? 0.3 * Math.sin(t + i) : 0});
      });
      payPile.forEach((s, k) => { s.visible = !pay || k > (t - 43.8) * 6; });
    },
  };
}
