import * as THREE from "three";
import { World, ENV, makeDust, makeShaft, glowSprite } from "./world";
import { texWood, texPlaster, drawTex, texStone } from "./tex";
import { M, shadowAll } from "./assets";
import { makePerson, reachArm, makeSack } from "./chars";
import { box, cyl, ball, point, labelPlane, makeNumberWheel, makeDesk, makeBooks, makeCandle, makeWindow, makeRoom, emis, flicker } from "./kit";
import { POI } from "./rig";
import { mat, sstep, rng } from "./util";

/** World B — the 17th-century mechanical workshop. Stations stand on desks along the back wall. */
const DY = 0.78; // desk-top height
const X = { napier: -5.5, slide: -3.3, schickard: -1.1, pascal: 1.1, leibniz: 3.3, binary: 5.5 };
const DZ = -2.0;
export const POI_MECH: Record<string, POI> = {
  hall: { c: [0, 1.5, -1.5], r: 8.5, az: 0.25, hgt: 1.2, fov: 40 },
  hallL: { c: [-3.5, 1.4, -2], r: 5, az: -0.5, hgt: 0.6, fov: 38 },
  hallR: { c: [3.5, 1.4, -2], r: 5, az: 0.5, hgt: 0.6, fov: 38 },
  napier: { c: [X.napier, 1.45, DZ - 0.5], r: 2.2, az: 0.2, hgt: 0.2, fov: 34 },
  bones: { c: [X.napier - 0.02, DY + 0.02, DZ + 0.05], r: 0.42, az: 0.25, hgt: 0.3, fov: 30 },
  book: { c: [X.napier + 0.28, DY + 0.03, DZ + 0.15], r: 0.4, az: -0.3, hgt: 0.25, fov: 30 },
  slide: { c: [X.slide, DY + 0.03, DZ], r: 0.5, az: 0.1, hgt: 0.25, fov: 30 },
  schickard: { c: [X.schickard, DY + 0.15, DZ], r: 0.85, az: 0.3, hgt: 0.3, fov: 32 },
  pascal: { c: [X.pascal, DY + 0.06, DZ + 0.05], r: 0.65, az: 0.15, hgt: 0.4, fov: 32 },
  pascalP: { c: [X.pascal, 1.32, DZ - 0.6], r: 1.55, az: 0.15, hgt: 0.2, fov: 34 },
  carry: { c: [X.pascal - 0.55, DY + 0.14, DZ + 0.3], r: 0.55, az: 0.2, hgt: 0.15, fov: 30 },
  leibniz: { c: [X.leibniz, DY + 0.08, DZ], r: 0.8, az: 0.25, hgt: 0.5, fov: 32 },
  leibnizP: { c: [X.leibniz, 1.32, DZ - 0.6], r: 1.55, az: -0.2, hgt: 0.2, fov: 34 },
  binary: { c: [X.binary, DY + 0.12, DZ + 0.02], r: 0.7, az: 0.1, hgt: 0.2, fov: 32 },
  window: { c: [-2.3, 1.85, -3.0], r: 3.2, az: 0.3, hgt: 0.15, fov: 38 },
};

function boneTex(d: number) {
  return drawTex(64, 576, (c, w, h) => {
    c.fillStyle = "#efe2bd"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#3a2a14"; c.fillStyle = "#2a1a08"; c.lineWidth = 2;
    c.font = "bold 22px Georgia, serif";
    for (let r = 0; r < 9; r++) {
      const y = r * 64, v = d * (r + 1);
      c.strokeRect(1, y + 1, w - 2, 62);
      c.beginPath(); c.moveTo(w - 2, y + 2); c.lineTo(2, y + 62); c.stroke();
      c.textAlign = "left"; c.fillText(String(Math.floor(v / 10) || ""), 8, y + 24);
      c.textAlign = "right"; c.fillText(String(v % 10), w - 8, y + 54);
    }
    c.font = "bold 30px Georgia, serif"; c.textAlign = "center";
  });
}
function logTex() {
  const r = rng(3);
  return drawTex(512, 360, (c, w, h) => {
    c.fillStyle = "#e9dcb6"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#2a1c0c"; c.font = "13px Georgia, serif";
    for (let i = 0; i < 20; i++) c.fillText(`${(1000 + i * 11).toString()}   ${(3 + r() * 0.99).toFixed(5)}  ${Math.floor(r() * 99999)}`, 20, 30 + i * 15);
    c.font = "bold 20px Georgia, serif"; c.fillText("Canon Mirificus", w / 2 - 80, 340);
    c.strokeStyle = "#7a5a2a"; c.strokeRect(10, 10, w - 20, h - 20);
  });
}
function logScaleTex(label: string) {
  return drawTex(2048, 80, (c, w, h) => {
    c.fillStyle = "#f0e3bd"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#20140a"; c.strokeStyle = "#20140a"; c.font = "bold 26px Georgia, serif"; c.textAlign = "center";
    const x = (v: number) => 30 + Math.log10(v) * (w - 60);
    for (let i = 10; i <= 100; i++) {
      const v = i / 10, xx = x(v);
      c.lineWidth = i % 10 === 0 ? 3 : i % 5 === 0 ? 2 : 1;
      c.beginPath(); c.moveTo(xx, 0); c.lineTo(xx, i % 10 === 0 ? 38 : i % 5 === 0 ? 30 : 20); c.stroke();
      if (i % 10 === 0 && i < 100) c.fillText(String(i / 10), xx, 66);
    }
    c.fillText(label, w - 50, 66);
  });
}

export function buildMech(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x15110d);
  scene.environment = ENV.warm!;
  scene.environmentIntensity = 0.5;
  scene.fog = new THREE.Fog(0x1a140e, 12, 34);
  const wall = mat(0xffffff, { map: texPlaster(0xcdbb98, 6, [4, 1]), roughness: 0.95 });
  const floorM = mat(0xffffff, { map: texWood(0x7a5232, 9, [8, 3], 14), roughness: 0.6 });
  const room = makeRoom(16, 7.2, 4.4, wall, floorM, mat(0x3a2a1c, { roughness: 0.9 }));
  room.position.set(0, 0, -0.4);
  scene.add(room);
  // wainscot + beams
  box(scene, 16, 1.1, 0.06, M.walnut(), 0, 0.55, -3.95);
  box(scene, 16, 0.08, 0.1, M.walnut(), 0, 1.12, -3.94);
  for (let i = 0; i < 9; i++) box(scene, 0.22, 0.28, 7.2, M.walnut(), -7 + i * 1.75, 4.25, -0.4);
  // tall windows on the back wall with daylight
  const winX = [-6.8, -2.3, 2.3, 6.8];
  winX.forEach((x, i) => {
    const w = makeWindow(1.2, 2.2, 0xdfeeff, M.walnut(), 1.15);
    w.position.set(x, 2.3, -3.93);
    scene.add(w);
    const sh = makeShaft(6, 0.5, 1.6, 0xffe6b4, 0.2);
    sh.position.set(x, 3.2, -3.5);
    sh.rotation.set(-0.75, 0.15 * (i - 1.5), 0.08);
    scene.add(sh);
  });
  const hemi = new THREE.HemisphereLight(0xffe9cc, 0x4a3320, 0.55);
  scene.add(hemi);
  const sunL = new THREE.DirectionalLight(0xffe0b0, 2.4);
  sunL.position.set(-4, 7, -8);
  sunL.target.position.set(0, 0.8, -1.5);
  sunL.castShadow = true;
  sunL.shadow.mapSize.set(2048, 2048);
  Object.assign(sunL.shadow.camera, { left: -9, right: 9, top: 5, bottom: -5, near: 1, far: 30 });
  sunL.shadow.bias = -0.0005; sunL.shadow.normalBias = 0.02;
  scene.add(sunL, sunL.target);
  // fill lights over the stations
  [X.napier, X.slide, X.schickard, X.pascal, X.leibniz, X.binary].forEach((x, i) => {
    const l = point(scene, [x, 2.4, DZ + 1.2], 0xffd8a0, 7, 6, 2);
    void l;
    void i;
  });

  // desks
  Object.values(X).forEach((x) => {
    const d = makeDesk(1.7, 0.85, DY - 0.03, M.walnut());
    d.position.set(x, 0, DZ);
    scene.add(d);
  });
  // bookshelves in the corners + a globe + framed chart
  const shelfBooks = [makeBooks(36, 4), makeBooks(30, 9), makeBooks(34, 12)];
  [-7.6, 7.6].forEach((sx, k) => {
    box(scene, 0.4, 3.0, 2.4, M.walnut(), sx, 1.5, -2.2);
    for (let r = 0; r < 5; r++) {
      const bk = shelfBooks[(r + k) % 3].group.clone();
      bk.rotation.y = Math.PI / 2;
      bk.position.set(sx + (sx < 0 ? 0.08 : -0.08), 0.2 + r * 0.6, -2.2 - 0.9 + (k ? 0 : 0));
      bk.scale.setScalar(1.15);
      scene.add(bk);
      box(scene, 0.42, 0.03, 2.4, M.walnut(), sx, 0.1 + r * 0.6, -2.2);
    }
  });
  const chart = labelPlane(["Tabula Logarithmorum", "1 2 3 4 5 6 7 8 9"], 1.4, 0.9, { bg: "#d9c8a0", px: 40 });
  chart.position.set(0, 2.85, -3.9);
  scene.add(chart);
  // candles on desks
  const candles = [X.slide - 0.55, X.pascal + 0.6, X.binary + 0.6, X.napier + 0.62].map((x, i) => {
    const c = makeCandle(0.15);
    c.group.position.set(x, DY, DZ - 0.26);
    scene.add(c.group);
    return { c, i };
  });
  // ---------- Napier's bones ----------
  const bones = new THREE.Group();
  bones.position.set(X.napier - 0.02, DY, DZ + 0.05);
  scene.add(bones);
  box(bones, 0.26, 0.012, 0.34, M.oak(), 0, 0.006, 0.0); // tray
  box(bones, 0.012, 0.03, 0.34, M.oak(), -0.125, 0.02, 0);
  box(bones, 0.012, 0.03, 0.34, M.oak(), 0.125, 0.02, 0);
  const digits = [4, 6, 7, 2, 9, 3];
  digits.forEach((d, i) => {
    const bt = boneTex(d);
    const woodM = mat(0xcdb27a, { roughness: 0.6 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.014, 0.288), [woodM, woodM, new THREE.MeshStandardMaterial({ map: bt, roughness: 0.6 }), woodM, woodM, woodM]);
    m.position.set(-0.1 + i * 0.04, 0.02, 0.0);
    m.castShadow = true;
    bones.add(m);
  });
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.255, 0.003, 0.0316), new THREE.MeshBasicMaterial({ color: 0xffc860, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false }));
  band.position.set(-0.0, 0.0285, 0);
  bones.add(band);
  // log book open
  const bk = new THREE.Group();
  bk.position.set(X.napier + 0.3, DY, DZ + 0.12);
  bk.rotation.y = -0.2;
  scene.add(bk);
  box(bk, 0.3, 0.018, 0.2, mat(0x4a2a1a, { roughness: 0.7 }), 0, 0.009, 0);
  const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.19), new THREE.MeshStandardMaterial({ map: logTex(), roughness: 0.95 }));
  pg.rotation.x = -Math.PI / 2; pg.position.set(-0.073, 0.0195, 0); bk.add(pg);
  const pg2 = pg.clone(); pg2.position.x = 0.073; bk.add(pg2);
  // inkwell + quill
  cyl(scene, 0.025, 0.03, 0.04, mat(0x15151a, { roughness: 0.2, metalness: 0.5 }), X.napier + 0.55, DY + 0.02, DZ + 0.2);
  const quill = cyl(scene, 0.002, 0.0008, 0.22, mat(0xeee6d0, { roughness: 0.8 }), X.napier + 0.55, DY + 0.12, DZ + 0.2, 6);
  quill.rotation.z = 0.35;
  // ---------- slide rule ----------
  const sr = new THREE.Group();
  sr.position.set(X.slide, DY, DZ + 0.02);
  scene.add(sr);
  const srM = mat(0xc9a468, { roughness: 0.5 });
  const sTexD = logScaleTex("D");
  const sTexC = logScaleTex("C");
  const top = (t: THREE.Texture) => [srM, srM, new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), srM, srM, srM];
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.014, 0.1), top(sTexD));
  body.position.y = 0.007; body.castShadow = true; sr.add(body);
  const slider = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.016, 0.034), top(sTexC));
  slider.position.set(0, 0.0165, 0); slider.castShadow = true; sr.add(slider);
  const cursor = new THREE.Group();
  cursor.position.y = 0.02;
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.003, 0.11), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.05 }));
  cursor.add(glass);
  box(cursor, 0.0012, 0.004, 0.11, mat(0x111111), 0, 0.002, 0);
  box(cursor, 0.034, 0.006, 0.006, M.brassClean(), 0, 0.001, 0.056);
  box(cursor, 0.034, 0.006, 0.006, M.brassClean(), 0, 0.001, -0.056);
  sr.add(cursor);
  // compass / dividers
  const div = new THREE.Group();
  div.position.set(X.slide + 0.0, DY + 0.01, DZ + 0.28);
  for (const s of [-1, 1]) { const l = box(div, 0.006, 0.004, 0.2, M.brassClean(), s * 0.03, 0.002, 0); l.rotation.y = s * 0.17; }
  scene.add(div);
  // ---------- Schickard's calculating clock ----------
  const sc = new THREE.Group();
  sc.position.set(X.schickard, DY, DZ);
  scene.add(sc);
  box(sc, 0.5, 0.12, 0.3, M.walnut(), 0, 0.06, 0);
  box(sc, 0.5, 0.012, 0.3, M.brassClean(), 0, 0.126, 0);
  const rods: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const r = cyl(sc, 0.016, 0.016, 0.2, new THREE.MeshStandardMaterial({ map: boneTex([2, 7, 5, 9, 1, 4][i]), roughness: 0.55 }), -0.19 + i * 0.076, 0.24, -0.04, 20);
    rods.push(r);
    cyl(sc, 0.02, 0.02, 0.012, M.brassClean(), -0.19 + i * 0.076, 0.14, -0.04, 20);
    cyl(sc, 0.02, 0.02, 0.012, M.brassClean(), -0.19 + i * 0.076, 0.345, -0.04, 20);
  }
  const sDials: THREE.Mesh[] = [];
  const sWheels: ReturnType<typeof makeNumberWheel>[] = [];
  for (let i = 0; i < 6; i++) {
    const d = cyl(sc, 0.026, 0.026, 0.012, M.brassClean(), -0.19 + i * 0.076, 0.068, 0.155, 28, "z");
    sDials.push(d);
    box(sc, 0.007, 0.018, 0.012, M.steel(), -0.19 + i * 0.076, 0.085, 0.162);
    const w = makeNumberWheel(0.017, 0.045, "x");
    w.group.position.set(-0.19 + i * 0.076, 0.165, 0.11);
    sc.add(w.group);
    sWheels.push(w);
  }
  box(sc, 0.5, 0.02, 0.02, M.iron(), 0, 0.192, 0.135);
  // ---------- Pascaline ----------
  const pa = new THREE.Group();
  pa.position.set(X.pascal, DY, DZ + 0.05);
  pa.rotation.y = 0.12;
  scene.add(pa);
  box(pa, 0.5, 0.055, 0.17, M.walnut(), 0, 0.028, 0);
  const plate = box(pa, 0.5, 0.01, 0.17, M.brassClean(), 0, 0.062, 0);
  plate.rotation.x = -0.07;
  const holeTex = drawTex(256, 256, (c, w, h) => {
    c.fillStyle = "#c8a24a"; c.fillRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    for (let i = 0; i < 10; i++) {
      c.save(); c.rotate((i / 10) * Math.PI * 2);
      c.fillStyle = "#171007"; c.beginPath(); c.arc(0, -86, 15, 0, 7); c.fill();
      c.fillStyle = "#2a1c08"; c.font = "bold 26px Georgia"; c.textAlign = "center"; c.fillText(String(i), 0, -112);
      c.restore();
    }
    c.fillStyle = "#8a6a28"; c.beginPath(); c.arc(0, 0, 26, 0, 7); c.fill();
  });
  const dialMat = [M.brassClean(), new THREE.MeshStandardMaterial({ map: holeTex, metalness: 0.9, roughness: 0.35 }), M.brassClean()];
  const pDials: THREE.Mesh[] = [];
  const pWheels: ReturnType<typeof makeNumberWheel>[] = [];
  for (let i = 0; i < 7; i++) {
    const x = 0.186 - i * 0.062;
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.006, 32), dialMat);
    d.position.set(x, 0.072, 0.025); d.castShadow = true; d.rotation.x = -0.07; pa.add(d); pDials.push(d);
    const w = makeNumberWheel(0.0105, 0.04, "x");
    w.group.position.set(x, 0.07, -0.056);
    pa.add(w.group); pWheels.push(w);
  }
  box(pa, 0.5, 0.018, 0.045, M.brassClean(), 0, 0.066, -0.056); // sill behind the wheels
  box(pa, 0.5, 0.006, 0.012, M.iron(), 0, 0.076, -0.082); // bar
  const stylus = cyl(pa, 0.0015, 0.0015, 0.09, M.steel(), 0.26, 0.095, 0.07, 8);
  stylus.rotation.z = 0.25;
  // ---------- carry demo (exploded Pascaline carry mechanism) ----------
  const cr = new THREE.Group();
  cr.position.set(X.pascal - 0.55, DY, DZ + 0.3);
  scene.add(cr);
  box(cr, 0.46, 0.03, 0.14, M.walnut(), 0, 0.015, 0);
  const cWheels: ReturnType<typeof makeNumberWheel>[] = [];
  const cLevers: THREE.Mesh[] = [];
  const cPins: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const x = 0.15 - i * 0.1;
    for (const s of [-1, 1]) box(cr, 0.008, 0.07, 0.008, M.iron(), x, 0.065, s * 0.05);
    const w = makeNumberWheel(0.034, 0.04, "x");
    w.group.position.set(x, 0.1, 0);
    cr.add(w.group); cWheels.push(w);
    const pin = cyl(cr, 0.004, 0.004, 0.02, M.brassClean(), x, 0.1, 0.027, 8, "z");
    cPins.push(pin);
    if (i < 3) {
      const lv = box(cr, 0.045, 0.006, 0.014, M.steel(), x - 0.05, 0.145, 0.035);
      cLevers.push(lv);
    }
  }
  cr.add(new THREE.AxesHelper(0)); 
  // ---------- Leibniz stepped reckoner ----------
  const lb = new THREE.Group();
  lb.position.set(X.leibniz, DY, DZ);
  scene.add(lb);
  box(lb, 0.7, 0.07, 0.24, M.walnut(), 0, 0.035, 0);
  for (const s of [-1, 1]) box(lb, 0.7, 0.05, 0.016, M.brassClean(), 0, 0.095, s * 0.114);
  box(lb, 0.016, 0.05, 0.24, M.brassClean(), -0.342, 0.095, 0);
  box(lb, 0.016, 0.05, 0.24, M.brassClean(), 0.342, 0.095, 0);
  const drums: THREE.Group[] = [];
  const ribGeo = new THREE.BoxGeometry(0.008, 0.008, 0.01);
  for (let i = 0; i < 7; i++) {
    const g = new THREE.Group();
    g.position.set(-0.27 + i * 0.075, 0.1, 0);
    cyl(g, 0.013, 0.013, 0.2, M.steel(), 0, 0, 0, 16, "z");
    for (let k = 1; k <= 9; k++) {
      const a = (k / 9) * Math.PI * 2;
      const len = k * 0.019 + 0.004;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, len), M.brassClean());
      rib.position.set(Math.cos(a) * 0.017, Math.sin(a) * 0.017, -0.1 + len / 2);
      rib.rotation.z = a;
      rib.castShadow = true;
      g.add(rib);
    }
    void ribGeo;
    lb.add(g);
    drums.push(g);
  }
  const crank = new THREE.Group();
  crank.position.set(0.39, 0.1, 0);
  lb.add(crank);
  cyl(crank, 0.008, 0.008, 0.06, M.steel(), -0.03, 0, 0, 12, "x");
  box(crank, 0.01, 0.12, 0.012, M.brassClean(), 0.0, 0.05, 0);
  ball(crank, 0.016, mat(0x2a1a0e, { roughness: 0.5 }), 0, 0.11, 0.0);
  const lWheels: ReturnType<typeof makeNumberWheel>[] = [];
  for (let i = 0; i < 8; i++) {
    const w = makeNumberWheel(0.017, 0.034, "x");
    w.group.position.set(-0.26 + i * 0.075, 0.075, 0.138);
    lb.add(w.group); lWheels.push(w);
  }
  box(lb, 0.66, 0.022, 0.04, M.brassClean(), 0, 0.06, 0.145);
  // ---------- binary tokens ----------
  const bn = new THREE.Group();
  bn.position.set(X.binary, DY, DZ + 0.02);
  scene.add(bn);
  box(bn, 0.62, 0.03, 0.12, M.walnut(), 0, 0.015, 0);
  const lamps: { cap: THREE.Mesh; glow: THREE.Sprite }[] = [];
  for (let i = 0; i < 8; i++) {
    const x = -0.26 + i * 0.075;
    cyl(bn, 0.026, 0.03, 0.04, M.brassClean(), x, 0.05, 0, 20);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 20), new THREE.MeshStandardMaterial({ color: 0x1a1208, emissive: 0xffc87a, emissiveIntensity: 0, roughness: 0.5 }));
    cap.position.set(x, 0.076, 0); bn.add(cap);
    const gl = glowSprite(0xffc070, 0.16, 0); gl.position.set(x, 0.09, 0); bn.add(gl);
    lamps.push({ cap, glow: gl });
    const lab = labelPlane(String(2 ** (7 - i)), 0.05, 0.03, { px: 60, bg: "#c9a468" });
    lab.rotation.x = -Math.PI / 2; lab.position.set(x, 0.0312, 0.082); bn.add(lab);
  }
  const doc = labelPlane(["Explication de l'Arithmétique Binaire", "0  1  10  11  100  101  110  111", "1679"], 0.36, 0.26, { px: 30, bg: "#e6d8ad" });
  doc.rotation.x = -Math.PI / 2 + 0.25;
  doc.position.set(X.binary - 0.05, DY + 0.07, DZ + 0.34);
  scene.add(doc);
  // ---------- people ----------
  const pNap = makePerson({ outfit: "earlyModern", top: 0x35303a, bottom: 0x24222a, under: 0xe8ddc8, accent: 0xa88a52, hair: 0x8a8378, hairStyle: "receding", facialHair: "beard", skin: 0xc79a78, age: "elder", accessories: ["collar", "buttons", "belt"] });
  pNap.group.position.set(X.napier, 0, DZ - 0.78);
  const pPas = makePerson({ outfit: "earlyModern", top: 0x6a2a2a, bottom: 0x3a2024, under: 0xf0e4cc, accent: 0xd0b070, hair: 0x2a1c10, hairStyle: "shoulder", skin: 0xcf9b78, scale: 0.88, build: "slim", age: "young", accessories: ["collar", "buttons"] });
  pPas.group.position.set(X.pascal + 0.1, 0, DZ - 0.78);
  const pLeib = makePerson({ outfit: "earlyModern", top: 0x2a3a58, bottom: 0x1e2c42, under: 0xf2ead6, accent: 0xd0b070, hair: 0xd8d2c4, hairStyle: "wig", skin: 0xc79a78, accessories: ["cravat", "buttons", "pocketSquare"] });
  pLeib.group.position.set(X.leibniz - 0.1, 0, DZ - 0.78);
  const pSch = makePerson({ outfit: "earlyModern", top: 0x3a4a2a, bottom: 0x29331f, under: 0xe9dfc6, accent: 0xc8b070, hair: 0x4a3020, hairStyle: "sidePart", facialHair: "beard", skin: 0xc79a78, build: "broad", accessories: ["collar", "buttons", "belt"] });
  pSch.group.position.set(X.schickard, 0, DZ - 0.78);
  [pNap, pPas, pLeib, pSch].forEach((p) => scene.add(p.group));
  const sack = makeSack(0xc8b78a, 0.9);
  sack.position.set(-7.0, 0, 1.2);
  scene.add(sack);
  // chandelier-free warm atmosphere
  const dust = makeDust(260, new THREE.Vector3(15, 4, 7), new THREE.Vector3(0, 2.2, -1.2), 0.016, 0xfff0cc, 0.55, 0.03, 15);
  scene.add(dust.points);
  shadowAll(scene);
  const tmp = new THREE.Vector3();
  const sstp = sstep;
  return {
    scene,
    update(t) {
      dust.update(t);
      candles.forEach(({ c, i }) => c.flick(t, i * 3.1));
      // Napier: highlight sweeps down the multiplication rows
      band.position.z = -0.144 + (Math.floor((t * 0.7) % 9) + 0.5) * 0.032;
      band.material.opacity = 0.3 + 0.12 * Math.sin(t * 6);
      // slide rule
      const a = Math.sin(t * 0.55);
      slider.position.x = a * 0.12;
      cursor.position.x = slider.position.x + 0.15 * Math.sin(t * 0.55 + 1.2);
      // Schickard: dials & register
      const cs = t * 0.8;
      sDials.forEach((d, i) => (d.rotation.z = cs * (1 + i * 0.2)));
      sWheels.forEach((w, i) => w.setValue((cs * Math.pow(0.5, i)) % 10));
      rods.forEach((r, i) => (r.rotation.y = Math.floor(cs * 0.5) * 0.3 * (i % 2 ? 1 : -1) + Math.sin(t * 0.9 + i) * 0.05));
      // Pascaline: value counts up, dials follow, carries ripple
      const c = 3 + t * 0.9;
      const pv = (i: number) => {
        const x = c / Math.pow(10, i);
        const frac = i === 0 ? sstp(0.6, 1, c % 1) : sstp(0.85, 1, ((c / Math.pow(10, i - 1)) % 10) / 10);
        return (Math.floor(x) % 10) + frac;
      };
      pWheels.forEach((w, i) => w.setValue(pv(i)));
      pDials.forEach((d, i) => (d.rotation.y = -pv(i) * 0.628));
      stylus.position.x = 0.186 - 0.062 * Math.floor((t * 0.3) % 3) + 0.03;
      // carry demo
      const cc = 6 + t * 1.1;
      cWheels.forEach((w, i) => {
        const wv = Math.floor(cc / Math.pow(10, i)) % 10;
        const tr = i === 0 ? cc % 1 : sstp(0.82, 1, ((cc / Math.pow(10, i - 1)) % 10) / 10 * 1.0);
        w.setValue(wv + (i === 0 ? sstp(0.6, 1, tr) : tr));
        cPins[i].rotation.x = 0;
      });
      cLevers.forEach((l, i) => {
        const low = ((cc / Math.pow(10, i)) % 10) / 10;
        l.rotation.z = -sstp(0.85, 0.95, low) * 0.9 + sstp(0.95, 1, low) * 0.9;
        l.position.y = 0.145 + 0.01 * sstp(0.85, 0.95, low);
      });
      // Leibniz: crank spins the stepped drums, result wheels advance
      const ang = t * 2.2;
      crank.rotation.x = ang;
      drums.forEach((d, i) => (d.rotation.z = ang * (1 + (i % 2) * 0.0)));
      lWheels.forEach((w, i) => w.setValue(((ang / (Math.PI * 2)) * 3 / Math.pow(10, i) + i * 1.7) % 10));
      // binary counter
      const n = Math.floor(t * 1.6) & 255;
      lamps.forEach((l, i) => {
        const on = (n >> (7 - i)) & 1;
        (l.cap.material as THREE.MeshStandardMaterial).emissiveIntensity = on ? 3.2 : 0;
        (l.glow.material as THREE.SpriteMaterial).opacity = on ? 0.55 : 0;
      });
      // people
      [pNap, pPas, pLeib, pSch].forEach((p, i) => p.idle(t + i * 2));
      tmp.set(X.napier - 0.1 + 0.05 * Math.sin(t * 0.7), DY + 0.04, DZ + 0.1 + 0.1 * Math.sin(t * 0.7));
      reachArm(pNap, "R", tmp);
      tmp.set(X.pascal + 0.186 - 0.062 * Math.floor((t * 0.3) % 3), DY + 0.1, DZ + 0.08);
      reachArm(pPas, "R", tmp);
      tmp.set(X.leibniz + 0.39, DY + 0.16 + 0.08 * Math.sin(ang), DZ + 0.08 * Math.cos(ang));
      reachArm(pLeib, "R", tmp);
      tmp.set(X.schickard + 0.1, DY + 0.1, DZ + 0.16);
      reachArm(pSch, "R", tmp);
    },
  };
}
void emis; void flicker; void texStone;
