/** war-bonds · 29-scene playful 2.5D world. */
import * as THREE from '../../../engine/vendor/three.module.js';
import {
  C, makeCanvas, bgCanvas, bgCanvasGrad, drawKid, drawTeacher, drawQuarter,
  drawCoinStack, drawPriceTag, drawCandy, drawSparkle, drawArrow, drawCheck,
  textTex, drawSchool, drawShip, drawPlane, drawTank, drawBond, drawPiggy,
  drawStamp, drawBooklet, drawBicycle, drawJeep, drawJar, drawCard, drawReport,
  drawOfficial, drawMoneyPile, drawBook, drawCloud, drawDoodleStar, drawShadowTex,
  drawBunting, drawMarchingCup,
} from './art.js';
import {DURATION} from '../direction/timing.js';

export const FRUSTUM_H = 10;
export const ASPECT = 9 / 16;

const ease = u => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);
const spring = u => {
  const x = Math.min(1, Math.max(0, u));
  return 1 - Math.pow(1 - x, 3) * Math.cos(x * Math.PI * 2.4);
};
const clamp01 = u => Math.min(1, Math.max(0, u));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const breathe = (t, s = 1) => 1 + Math.sin(t * 2.2 + s) * 0.012;

function texFrom(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function painterTex(drawFn, w = 512, h = 512, ...args) {
  const c = makeCanvas(w, h);
  drawFn(c.getContext('2d'), w, h, ...args);
  return texFrom(c);
}

function plane(tex, w, h, x = 0, y = 0, z = 0, opts = {}) {
  const mat = new THREE.MeshBasicMaterial({
    map: tex, transparent: true, depthWrite: false,
    opacity: opts.opacity ?? 1, side: THREE.DoubleSide,
    color: opts.color,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.set(x, y, z);
  mesh.renderOrder = opts.order ?? Math.round((z + 10) * 10);
  return mesh;
}

function textMesh(str, opts = {}, w = 900, h = 240) {
  // Canvas aspect must match the plane aspect, or the text gets stretched.
  const ww = opts.worldW ?? 4.4, wh = opts.worldH ?? 1.16;
  const cw = w, ch = Math.max(90, Math.round(w * wh / ww));
  const canvas = textTex(str, {size: 150, ...opts, w: cw, h: ch});
  // `color` is the painted text color — never tint the whole canvas with it
  // (a navy text color used to multiply box+text into invisible near-black).
  const {color: _painted, ...planeOpts} = opts;
  const mesh = plane(texFrom(canvas), opts.worldW ?? 4.4, opts.worldH ?? 1.16,
    opts.x ?? 0, opts.y ?? 0, opts.z ?? 0.4, planeOpts);
  mesh.userData.setText = (next, o2 = {}) => {
    const c2 = textTex(next, {size: 150, ...opts, ...o2, w: cw, h: ch});
    if (mesh.material.map) mesh.material.map.dispose();
    mesh.material.map = texFrom(c2);
  };
  return mesh;
}

function label(str, opts = {}) {
  return textMesh(str, {
    color: C.cream, stroke: C.ink, strokeW: 18, size: 140,
    bg: opts.bg || 'rgba(18,32,58,0.85)', bgStroke: true, ...opts,
  });
}

function kidMood(sprite, mood) {
  if (!sprite.userData.moods) return;
  sprite.material.map = sprite.userData.moods[mood];
  sprite.material.needsUpdate = true;
}

function makeKid(w = 2.6, h = 3.4, x = -1.4, y = -1.4, z = 0.3, shirt = C.blue) {
  const moods = {};
  for (const m of ['happy', 'shock', 'sad', 'think', 'proud']) {
    moods[m] = painterTex(drawKid, 512, 640, m, {shirt});
  }
  const s = plane(moods.happy, w, h, x, y, z);
  s.userData.moods = moods;
  return s;
}

function makeTeacher(x, y) {
  const s = plane(painterTex(drawTeacher, 512, 640), 2.4, 3.0, x, y, 0.3);
  s.visible = false;
  return s;
}

const shadowTex = () => painterTex(drawShadowTex, 256, 128);
function shadow(w = 2.2, x = 0, y = -3.1, z = 0.05) {
  return plane(shadowTex(), w, w * 0.35, x, y, z);
}

/** Deterministic twinkling sparkles. */
function sparkleGroup(n, spreadX = 5, yBase = 0, ySpread = 4, z = 1.2) {
  const g = new THREE.Group();
  const items = [];
  for (let i = 0; i < n; i++) {
    const color = i % 3 === 0 ? C.gold : i % 3 === 1 ? C.leaf : C.white;
    const m = plane(painterTex(drawSparkle, 128, 128, color),
      0.3 + (i % 4) * 0.08, 0.3 + (i % 4) * 0.08,
      ((i * 1.7) % spreadX) - spreadX / 2,
      yBase + ((i * 2.3) % ySpread) - ySpread / 2, z);
    g.add(m); items.push(m);
  }
  g.userData.items = items;
  return g;
}

function tickSparkles(g, t, speed = 3) {
  g.userData.items.forEach((m, i) => {
    if (m.userData.baseY === undefined) m.userData.baseY = m.position.y;
    const p = 0.5 + 0.5 * Math.sin(t * speed + i * 1.7);
    m.scale.setScalar(0.35 + p * 0.75);
    m.rotation.z = t * (0.8 + (i % 3) * 0.4);
    m.position.y = m.userData.baseY + Math.sin(t * 1.4 + i) * 0.12;
  });
}

export function buildWorld(opts = {}) {
  const root = new THREE.Group();
  const scenes = [];
  const BG_Z = -4, MID_Z = -2, MAIN_Z = 0, FG_Z = 1.6;

  const bgLayer = new THREE.Group(); bgLayer.userData.p = 0.15; root.add(bgLayer);
  const midLayer = new THREE.Group(); midLayer.userData.p = 0.55; root.add(midLayer);
  const mainLayer = new THREE.Group(); mainLayer.userData.p = 1.0; root.add(mainLayer);
  const fgLayer = new THREE.Group(); fgLayer.userData.p = 1.3; root.add(fgLayer);
  const layers = [bgLayer, midLayer, mainLayer, fgLayer];

  let cur = null;
  function beginScene() { cur = {meshes: [], update: null}; }
  function endScene(update) { cur.update = update; scenes.push(cur); cur = null; }
  function bg(kind) {
    const mesh = plane(texFrom(bgCanvasGrad(kind)), 6.6, 11.7, 0, 0, BG_Z);
    bgLayer.add(mesh);
    if (cur) cur.meshes.push(mesh);
    return mesh;
  }
  function add(mesh, layer = mainLayer) {
    layer.add(mesh);
    if (cur) {
      if (mesh.isGroup) mesh.traverse(o => { if (o.isMesh) cur.meshes.push(o); });
      else cur.meshes.push(mesh);
    }
    return mesh;
  }

  // ——— S0 cold open: kid + quarter + school ———
  beginScene();
  {
    bg('rays');
    const school = plane(painterTex(drawSchool, 640, 560), 3.5, 3.1, 1.7, 0.3, MID_Z);
    add(school, midLayer);
    const cloud1 = plane(painterTex(drawCloud, 480, 260), 2.4, 1.3, -1.8, 3.4, MID_Z);
    const cloud2 = plane(painterTex(drawCloud, 480, 260), 1.8, 1.0, 2.4, 4.0, MID_Z);
    add(cloud1, midLayer); add(cloud2, midLayer);
    const sh = shadow(2.6, -1.5, -3.15); add(sh);
    const kid = makeKid(2.7, 3.5, -1.5, -1.4, MAIN_Z + 0.3);
    add(kid);
    const quarter = plane(painterTex(drawQuarter, 320, 320), 1.2, 1.2, 0.55, -0.3, MAIN_Z + 0.8);
    add(quarter);
    const star = plane(painterTex(drawDoodleStar, 256, 256), 0.9, 0.9, 2.3, 2.6, MAIN_Z + 0.9);
    add(star);
    const spark = sparkleGroup(6, 5.4, 1.5, 4, MAIN_Z + 1.1); add(spark);
    endScene(t => {
      kidMood(kid, 'happy');
      kid.position.y = -1.4 + Math.sin(t * 2.1) * 0.06;
      kid.scale.setScalar(breathe(t));
      quarter.position.y = -0.3 + Math.sin(t * 3) * 0.14;
      quarter.rotation.z = Math.sin(t * 2) * 0.2;
      star.rotation.z = t * 0.7;
      cloud1.position.x = -1.8 + Math.sin(t * 0.3) * 0.3;
      cloud2.position.x = 2.4 + Math.sin(t * 0.25 + 2) * 0.3;
      tickSparkles(spark, t, 2.4);
    });
  }

  // ——— S1 teacher springs it ———
  beginScene();
  {
    bg('cream');
    const bunt = plane(painterTex(drawBunting, 720, 200), 5.6, 1.5, 0, 3.6, MID_Z);
    add(bunt, midLayer);
    const sh = shadow(2.4, -1.7, -3.2); add(sh);
    const kid = makeKid(2.5, 3.2, -1.7, -1.5, MAIN_Z + 0.3);
    add(kid);
    const teacher = makeTeacher(1.5, -1.2);
    teacher.visible = true;
    add(teacher);
    const bubble = label('CONGRATS! YOU’RE FUNDING A WAR!', {
      size: 100, worldW: 4.7, worldH: 1.0, color: C.ink, bg: C.cream, bgStroke: true,
    });
    bubble.position.set(0.02, 2.2, MAIN_Z + 1);
    add(bubble);
    const pointer = plane(painterTex(drawArrow, 320, 240, C.red), 1.1, 0.85, 0.6, -0.6, MAIN_Z + 0.9);
    add(pointer);
    const spark = sparkleGroup(5, 5, 2, 3.4, MAIN_Z + 1.1); add(spark);
    endScene(t => {
      const ku = seg(t, 4.7, 5.2);
      kid.scale.setScalar(spring(ku) * breathe(t, 2));
      kidMood(kid, t < 8.2 ? 'happy' : 'shock');
      kid.position.y = -1.5 + Math.sin(t * 2.4) * 0.05;
      const tu = seg(t, 4.85, 5.45);
      teacher.visible = tu > 0;
      teacher.scale.setScalar(spring(tu) * breathe(t, 5));
      teacher.position.y = -1.2 + Math.sin(t * 1.8 + 1) * 0.05;
      const bu = seg(t, 5.5, 6.0);
      bubble.visible = bu > 0;
      bubble.scale.setScalar(spring(bu));
      bubble.position.y = 2.2 + Math.sin(t * 2) * 0.08;
      const pu = seg(t, 6.4, 6.8) * (1 - seg(t, 8.2, 8.5));
      pointer.visible = pu > 0;
      pointer.scale.setScalar(spring(pu));
      pointer.position.x = 0.6 + Math.sin(t * 6) * 0.06;
      tickSparkles(spark, t, 3);
    });
  }

  // ——— S2 WAIT WHAT ———
  beginScene();
  {
    bg('dusk');
    const burst = plane(painterTex(drawSparkle, 256, 256, C.gold), 4.4, 4.4, -1.2, -0.4, MAIN_Z + 1);
    add(burst);
    const sh = shadow(2.8, -1.2, -3.2); add(sh);
    const kid = makeKid(3.0, 3.9, -1.2, -1.2, MAIN_Z + 0.4);
    add(kid);
    const q = plane(painterTex(drawQuarter, 320, 320), 1.0, 1.0, 1.6, 1.8, MAIN_Z + 0.9);
    add(q);
    const excl = label('?!?!', {size: 190, worldW: 2.6, worldH: 1.7, color: C.red, bg: C.cream, bgStroke: true});
    excl.position.set(1.11, -0.4, MAIN_Z + 1.1);
    add(excl);
    const spark = sparkleGroup(8, 5.6, 1, 5, MAIN_Z + 1.2); add(spark);
    endScene(t => {
      kidMood(kid, 'shock');
      const shake = t < 11.0 ? 1 : 0;
      kid.position.x = -1.2 + Math.sin(t * 42) * 0.08 * shake;
      kid.rotation.z = Math.sin(t * 35) * 0.07 * shake;
      kid.scale.setScalar(spring(seg(t, 8.6, 8.95)));
      burst.visible = t < 11.1;
      burst.rotation.z = t * 2.6;
      burst.scale.setScalar(0.7 + Math.sin(t * 8) * 0.12);
      q.position.y = 1.8 + Math.sin(t * 5) * 0.15;
      q.rotation.z = Math.sin(t * 4) * 0.3;
      excl.scale.setScalar(spring(seg(t, 8.8, 9.15)) * (1 + Math.sin(t * 9) * 0.06));
      tickSparkles(spark, t, 4);
    });
  }

  // ——— S3 candy dream ———
  beginScene();
  {
    bg('pink');
    const cloudL = plane(painterTex(drawCloud, 480, 260), 3.0, 1.6, -1.6, 2.6, MID_Z);
    const cloudR = plane(painterTex(drawCloud, 480, 260), 2.4, 1.3, 1.9, 3.3, MID_Z);
    add(cloudL, midLayer); add(cloudR, midLayer);
    const sh = shadow(2.4, -1.6, -3.2); add(sh);
    const kid = makeKid(2.6, 3.3, -1.6, -1.4, MAIN_Z + 0.3);
    add(kid);
    const dream = label('CANDY??', {size: 150, worldW: 3.4, worldH: 1.3, color: C.ink, bg: C.cream, bgStroke: true});
    dream.position.set(0.95, 2.0, MAIN_Z + 1);
    add(dream);
    const lolli = plane(painterTex(drawCandy, 384, 384, 'lolli'), 1.7, 1.7, 1.1, 0.6, MAIN_Z + 0.9);
    add(lolli);
    const wrap = plane(painterTex(drawCandy, 384, 384, 'wrap'), 1.2, 1.2, 2.2, -1.4, MAIN_Z + 0.9);
    add(wrap);
    const spark = sparkleGroup(6, 5.2, 1.5, 4, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      kidMood(kid, 'happy');
      kid.position.y = -1.4 + Math.sin(t * 2.6) * 0.07;
      kid.scale.setScalar(breathe(t, 3));
      const du = seg(t, 11.35, 11.8);
      dream.scale.setScalar(spring(du));
      dream.position.y = 2.0 + Math.sin(t * 2.2) * 0.1;
      lolli.visible = wrap.visible = du > 0;
      lolli.scale.setScalar(spring(du));
      lolli.rotation.z = Math.sin(t * 2.4) * 0.25;
      lolli.position.y = 0.6 + Math.sin(t * 3.2) * 0.12;
      wrap.rotation.z = t * 1.6;
      wrap.position.y = -1.4 + Math.sin(t * 2.8 + 1) * 0.1;
      cloudL.position.x = -1.6 + Math.sin(t * 0.4) * 0.25;
      cloudR.position.x = 1.9 + Math.sin(t * 0.35 + 1) * 0.25;
      tickSparkles(spark, t, 2.8);
    });
  }

  // ——— S4 the war bill ———
  beginScene();
  {
    bg('dusk');
    const chip = label('1943 · THE WAR NEEDS EVERYTHING', {
      size: 96, worldW: 4.8, worldH: 0.95, color: C.navy, bg: C.gold,
    });
    chip.position.set(-0.24, 3.7, MAIN_Z + 0.6);
    add(chip);
    const flag = plane(painterTex(drawSparkle, 256, 256, C.red), 1.0, 1.0, -2.3, 2.6, MAIN_Z + 0.7);
    add(flag);
    const ship = plane(painterTex(drawShip, 640, 400), 3.3, 2.05, -1.4, 1.2, MID_Z);
    add(ship, midLayer);
    const money = label('$ $ $', {size: 120, worldW: 2.7, worldH: 1.0, color: C.leaf, bg: C.navy});
    money.position.set(0.81, -2.6, MAIN_Z + 0.7);
    add(money);
    const spark = sparkleGroup(5, 5.4, 0.5, 5, MAIN_Z + 1.1); add(spark);
    endScene(t => {
      chip.scale.setScalar(spring(seg(t, 13.2, 13.6)));
      ship.visible = t > 14.0;
      if (ship.visible) ship.scale.setScalar(spring(seg(t, 14.0, 14.5)));
      ship.position.x = -1.4 + Math.sin(t * 0.7) * 0.4;
      ship.position.y = 1.2 + Math.sin(t * 1.6) * 0.1;
      flag.rotation.z = Math.sin(t * 3) * 0.2;
      const mu = seg(t, 15.5, 16.0);
      money.visible = mu > 0;
      money.scale.setScalar(spring(mu) * (1 + Math.sin(t * 5) * 0.04));
      tickSparkles(spark, t, 2.6);
    });
  }

  // ——— S5 the fleet: ships, planes, tanks, counter ———
  beginScene();
  {
    bg('slate');
    const ship = plane(painterTex(drawShip, 640, 400), 3.6, 2.2, -1.5, 2.2, MID_Z);
    const planeJ = plane(painterTex(drawPlane, 640, 360), 3.2, 1.8, 1.6, 3.3, MID_Z);
    const tank = plane(painterTex(drawTank, 640, 400), 3.3, 2.05, 1.4, -0.4, MAIN_Z);
    add(ship, midLayer); add(planeJ, midLayer); add(tank);
    const counter = label('$ $ $ $ $ !', {size: 128, worldW: 4.7, worldH: 1.1, color: C.leaf, bg: C.navy});
    counter.position.set(-0.3, -2.7, MAIN_Z + 0.7);
    add(counter);
    const need = label('SHIPS · PLANES · TANKS', {
      size: 92, worldW: 4.6, worldH: 0.9, color: C.cream, bg: C.red, bgStroke: true,
    });
    need.position.set(-0.15, 0.6, MAIN_Z + 0.85);
    add(need);
    const spark = sparkleGroup(7, 5.6, 1, 5.5, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      ship.visible = t > 19.6; planeJ.visible = t > 20.4; tank.visible = t > 21.2;
      if (ship.visible) ship.scale.setScalar(spring(seg(t, 19.6, 20.1)));
      if (planeJ.visible) planeJ.scale.setScalar(spring(seg(t, 20.4, 20.9)));
      if (tank.visible) tank.scale.setScalar(spring(seg(t, 21.2, 21.7)));
      ship.position.y = 2.2 + Math.sin(t * 1.4) * 0.12;
      planeJ.position.x = 1.6 + Math.sin(t * 1.0) * 0.55;
      tank.position.y = -0.4 + Math.sin(t * 2) * 0.05;
      const dollars = Math.min(6, Math.floor(seg(t, 19.8, 23.2) * 6));
      counter.userData.setText('$'.repeat(Math.max(1, dollars)) + '!', {color: C.leaf});
      counter.visible = t > 19.7;
      counter.scale.setScalar(spring(seg(t, 19.7, 20.1)));
      need.scale.setScalar(spring(seg(t, 21.8, 22.3)) * (1 + Math.sin(t * 6) * 0.03));
      tickSparkles(spark, t, 3.2);
    });
  }

  // ——— S6 war bonds certificate ———
  beginScene();
  {
    bg('gold');
    const bondBig = plane(painterTex(drawBond, 560, 720), 3.7, 4.7, -0.6, 0.2, MAIN_Z);
    add(bondBig);
    const shine = plane(painterTex(drawSparkle, 256, 256, C.white), 2.8, 2.8, -0.6, 0.6, MAIN_Z + 0.8, {opacity: 0.85});
    add(shine);
    const owe = label('WE OWE YOU!', {
      size: 158, worldW: 4.0, worldH: 1.3, color: C.navy, bg: C.gold, bgStroke: true,
    });
    owe.position.set(0.75, 2.8, MAIN_Z + 0.9);
    add(owe);
    const bondName = label('WAR BONDS', {size: 110, worldW: 3.0, worldH: 1.0, color: C.cream, bg: C.navy});
    bondName.position.set(1.15, -2.7, MAIN_Z + 0.9);
    add(bondName);
    const spark = sparkleGroup(6, 5.4, 1.5, 4.5, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      bondBig.scale.setScalar(spring(seg(t, 23.6, 24.15)));
      bondBig.rotation.z = Math.sin(t * 1.9) * 0.05;
      bondBig.position.y = 0.2 + Math.sin(t * 1.5) * 0.12;
      shine.visible = t > 24.4;
      shine.rotation.z = t * 1.8;
      shine.scale.setScalar(0.5 + 0.4 * Math.abs(Math.sin(t * 2.2)));
      owe.scale.setScalar(spring(seg(t, 24.0, 24.5)));
      bondName.scale.setScalar(spring(seg(t, 25.0, 25.5)));
      tickSparkles(spark, t, 3);
    });
  }

  // ——— S7 IOU + interest arrows ———
  beginScene();
  {
    bg('mint');
    const oweBig = label('AN IOU!', {size: 170, worldW: 4.0, worldH: 1.5, color: C.navy, bg: C.gold, bgStroke: true});
    oweBig.position.set(-0.33, 2.4, MAIN_Z + 0.8);
    add(oweBig);
    const bondS = plane(painterTex(drawBond, 560, 720), 2.9, 3.7, -1.2, -0.7, MAIN_Z);
    add(bondS);
    const arrows = [0, 1, 2].map(i => plane(painterTex(drawArrow, 320, 240), 1.35, 1.0,
      1.5, 1.3 - i * 1.4, MAIN_Z + 0.7));
    arrows.forEach(a => add(a));
    const interest = label('+ INTEREST!', {size: 118, worldW: 2.7, worldH: 1.0, color: C.leaf, bg: C.navy});
    interest.position.set(1.4, -2.7, MAIN_Z + 0.85);
    add(interest);
    const spark = sparkleGroup(5, 5.2, 1, 4.6, MAIN_Z + 1.1); add(spark);
    endScene(t => {
      oweBig.scale.setScalar(spring(seg(t, 27.5, 28.0)));
      bondS.rotation.z = Math.sin(t * 2.1) * 0.06;
      bondS.position.y = -0.7 + Math.sin(t * 1.7) * 0.1;
      arrows.forEach((a, i) => {
        const uu = seg(t, 28.2 + i * 0.4, 28.7 + i * 0.4);
        a.visible = uu > 0;
        a.scale.setScalar(spring(uu));
        a.position.x = 1.5 + Math.sin(t * 5 + i) * 0.12;
      });
      interest.scale.setScalar(spring(seg(t, 29.6, 30.1)) * (1 + Math.sin(t * 6.5) * 0.05));
      tickSparkles(spark, t, 2.7);
    });
  }

  // ——— S8 twenty-five dollars ———
  beginScene();
  {
    bg('cream');
    const tag = plane(painterTex(drawPriceTag, 480, 400, '$25'), 3.3, 2.75, -1.3, 1.7, MAIN_Z);
    add(tag);
    const kid = makeKid(2.4, 3.1, -1.9, -1.8, MAIN_Z + 0.4);
    add(kid);
    const sh = shadow(2.2, -1.9, -3.25); add(sh);
    const qStack = plane(painterTex(drawCoinStack, 400, 500, 5), 1.6, 2.0, 1.7, -1.6, MAIN_Z + 0.6);
    add(qStack);
    const pricey = label('SO MUCH MONEY…', {size: 100, worldW: 4.0, worldH: 0.95, color: C.navy, bg: C.pink, bgStroke: true});
    pricey.position.set(0.35, 2.8, MAIN_Z + 0.9);
    add(pricey);
    const spark = sparkleGroup(5, 5, 1.5, 4, MAIN_Z + 1.1); add(spark);
    endScene(t => {
      tag.scale.setScalar(spring(seg(t, 31.1, 31.6)));
      tag.rotation.z = Math.sin(t * 2.3) * 0.08;
      kid.visible = t > 32.0;
      if (kid.visible) {
        kidMood(kid, 'shock');
        kid.scale.setScalar(spring(seg(t, 32.0, 32.5)) * breathe(t, 4));
        kid.position.y = -1.8 + Math.sin(t * 2.2) * 0.05;
      }
      qStack.scale.setScalar(spring(seg(t, 33.2, 33.8)));
      qStack.position.y = -1.6 + Math.sin(t * 1.8) * 0.06;
      pricey.scale.setScalar(spring(seg(t, 34.2, 34.7)));
      tickSparkles(spark, t, 2.5);
    });
  }

  // ——— S9 piggy problem: quarters + gum wrapper ———
  beginScene();
  {
    bg('pink');
    const pig = plane(painterTex(drawPiggy, 560, 440, 'sad'), 3.7, 2.9, 1.2, -0.5, MAIN_Z);
    add(pig);
    const kid = makeKid(2.5, 3.2, -1.7, -1.6, MAIN_Z + 0.4);
    add(kid);
    const sh = shadow(2.4, -1.7, -3.2); add(sh);
    const coins = [0, 1, 2].map(i => plane(painterTex(drawQuarter, 320, 320), 0.85, 0.85,
      -0.3 + i * 0.75, -2.1, MAIN_Z + 0.9));
    coins.forEach(c => add(c));
    const wrapper = plane(painterTex(drawCandy, 384, 384, 'wrap'), 1.05, 1.05, 0.9, -1.2, MAIN_Z + 0.95);
    add(wrapper);
    const have = label('I HAVE… 75¢ + WRAPPER', {size: 92, worldW: 4.3, worldH: 0.9, color: C.navy, bg: C.cream, bgStroke: true});
    have.position.set(0.2, 2.9, MAIN_Z + 0.9);
    add(have);
    const spark = sparkleGroup(5, 5.4, 1, 4, MAIN_Z + 1.1); add(spark);
    endScene(t => {
      pig.scale.setScalar(spring(seg(t, 36.5, 37.0)) * breathe(t, 6));
      kidMood(kid, t < 38 ? 'sad' : 'think');
      kid.scale.setScalar(spring(seg(t, 36.8, 37.3)) * breathe(t, 2));
      kid.position.y = -1.6 + Math.sin(t * 2) * 0.05;
      coins.forEach((c, i) => {
        const uu = seg(t, 37.2 + i * 0.5, 37.7 + i * 0.5);
        c.visible = uu > 0;
        c.scale.setScalar(spring(uu));
        c.position.y = -2.1 + Math.sin(t * 3 + i) * 0.07;
        c.rotation.z = Math.sin(t * 2 + i) * 0.2;
      });
      const wu = seg(t, 38.8, 39.3);
      wrapper.visible = wu > 0;
      wrapper.scale.setScalar(spring(wu));
      wrapper.rotation.z = t * 1.5;
      have.scale.setScalar(spring(seg(t, 38.2, 38.7)));
      tickSparkles(spark, t, 2.6);
    });
  }

  // ——— S10 war savings stamps ———
  beginScene();
  {
    bg('mint');
    const title = label('WAR SAVINGS STAMPS!', {
      size: 104, worldW: 4.9, worldH: 0.95, color: C.navy, bg: C.gold,
    });
    title.position.set(0, 3.6, MAIN_Z + 0.7);
    add(title);
    const book = plane(painterTex(drawBooklet, 560, 720), 3.6, 4.6, -0.4, 0.1, MAIN_Z);
    add(book);
    const flyStamp = plane(painterTex(drawStamp, 320, 320), 1.1, 1.1, -3.6, 2.4, MAIN_Z + 1);
    add(flyStamp);
    const cents = label('JUST 25¢!', {size: 130, worldW: 2.6, worldH: 0.75, color: C.navy, bg: C.leaf, bgStroke: true});
    cents.position.set(1.5, -2.4, MAIN_Z + 0.95);
    add(cents);
    const kid = makeKid(2.2, 2.9, 2.1, -1.0, MAIN_Z + 0.45);
    add(kid);
    const spark = sparkleGroup(6, 5.4, 1.5, 4.5, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      title.scale.setScalar(spring(seg(t, 41.1, 41.6)));
      book.scale.setScalar(spring(seg(t, 41.3, 41.9)));
      book.rotation.z = Math.sin(t * 1.7) * 0.04;
      // stamp flying loop across the scene
      const loop = ((t - 42.0) % 2.2) / 2.2;
      flyStamp.visible = t > 42.0 && t < 46.8;
      if (flyStamp.visible) {
        flyStamp.position.x = -3.6 + ease(loop) * 6.4;
        flyStamp.position.y = 2.4 - ease(loop) * 3.4;
        flyStamp.rotation.z = loop * 5;
        flyStamp.scale.setScalar(0.7 + 0.3 * Math.sin(loop * Math.PI));
      }
      const cu = seg(t, 43.5, 44.0);
      cents.scale.setScalar(spring(cu) * (1 + Math.sin(t * 7) * 0.05));
      kidMood(kid, 'proud');
      kid.visible = t > 44.2;
      if (kid.visible) {
        kid.scale.setScalar(spring(seg(t, 44.2, 44.7)));
        kid.position.y = -1.0 + Math.abs(Math.sin(t * 4.5)) * 0.18;
      }
      tickSparkles(spark, t, 3.4);
    });
  }

  // ——— S11 booklet fill: stamps stick in ———
  beginScene();
  {
    bg('sky');
    const book = plane(painterTex(drawBooklet, 560, 720), 4.0, 5.1, 0, 0.2, MAIN_Z);
    add(book);
    const stamps = [];
    for (let i = 0; i < 8; i++) {
      const s = plane(painterTex(drawStamp, 320, 320), 0.78, 0.78, -3.6, 2.6 - (i % 4) * 0.9, MAIN_Z + 0.9);
      stamps.push(s); add(s);
    }
    const fillChip = label('STICK THEM IN!', {size: 118, worldW: 3.6, worldH: 1.0, color: C.navy, bg: C.cream, bgStroke: true});
    fillChip.position.set(0, 3.6, MAIN_Z + 0.9);
    add(fillChip);
    const progress = label('0 / 12', {size: 100, worldW: 2.2, worldH: 0.9, color: C.leaf, bg: C.navy});
    progress.position.set(0.9, -1.9, MAIN_Z + 0.95);
    add(progress);
    const spark = sparkleGroup(6, 5.6, 1, 5, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      book.scale.setScalar(spring(seg(t, 47.1, 47.6)));
      let landed = 0;
      stamps.forEach((s, i) => {
        const t0 = 47.6 + i * 0.55;
        const uu = seg(t, t0, t0 + 0.45);
        s.visible = uu > 0;
        if (uu > 0 && uu < 1) {
          const fly = ease(uu);
          s.position.x = -3.6 + fly * (3.6 + (-1.15 + (i % 4) * 0.78));
          s.position.y = 2.6 - (i % 4) * 0.9 + fly * ((1.0 - Math.floor(i / 4) * 0.85) - (2.6 - (i % 4) * 0.9));
          s.rotation.z = (1 - uu) * 4;
        } else if (uu >= 1) {
          landed++;
          s.position.x = -1.15 + (i % 4) * 0.78;
          s.position.y = 1.0 - Math.floor(i / 4) * 0.85 - 0.4;
          s.rotation.z = 0;
        }
        s.scale.setScalar(0.55 + spring(uu) * 0.45);
      });
      fillChip.scale.setScalar(spring(seg(t, 47.3, 47.8)));
      progress.userData.setText(`${landed} / 12`, {color: C.leaf});
      progress.scale.setScalar(spring(seg(t, 47.5, 48.0)));
      tickSparkles(spark, t, 3);
    });
  }

  // ——— S12 the savings challenge ———
  beginScene();
  {
    bg('gold');
    const chal = label('THE SAVINGS CHALLENGE', {
      size: 104, worldW: 5.0, worldH: 0.95, color: C.navy, bg: C.cream, bgStroke: true,
    });
    chal.position.set(-0.09, 3.6, MAIN_Z + 0.8);
    add(chal);
    const book = plane(painterTex(drawBooklet, 560, 720), 3.2, 4.1, -1.5, -0.3, MAIN_Z);
    add(book);
    const bond = plane(painterTex(drawBond, 560, 720), 3.0, 3.9, 1.5, -0.1, MAIN_Z + 0.5);
    add(bond);
    const arrow = plane(painterTex(drawArrow, 320, 240), 1.5, 1.15, 0, -0.2, MAIN_Z + 0.9);
    add(arrow);
    const fill = label('FILL → BOND!', {size: 112, worldW: 3.0, worldH: 1.0, color: C.navy, bg: C.leaf, bgStroke: true});
    fill.position.set(0, 2.49, MAIN_Z + 0.9);
    add(fill);
    const spark = sparkleGroup(6, 5.4, 1.4, 4.6, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      chal.scale.setScalar(spring(seg(t, 52.6, 53.1)));
      book.scale.setScalar(spring(seg(t, 52.8, 53.4)));
      bond.scale.setScalar(spring(seg(t, 53.6, 54.2)));
      bond.rotation.z = Math.sin(t * 2) * 0.05;
      arrow.visible = t > 54.4;
      arrow.scale.setScalar(spring(seg(t, 54.4, 54.8)) * (1 + Math.sin(t * 6) * 0.06));
      arrow.position.x = Math.sin(t * 3) * 0.15;
      fill.scale.setScalar(spring(seg(t, 55.2, 55.7)));
      book.position.y = -0.3 + Math.sin(t * 1.6) * 0.08;
      tickSparkles(spark, t, 2.8);
    });
  }

  // ——— S13 not a bicycle ———
  beginScene();
  {
    bg('cream');
    const bike = plane(painterTex(drawBicycle, 640, 480), 3.7, 2.8, -1.3, -1.0, MAIN_Z);
    add(bike);
    const cross1 = plane(null, 0.18, 3.0, -1.3, -1.0, MAIN_Z + 0.9);
    const cross2 = plane(null, 0.18, 3.0, -1.3, -1.0, MAIN_Z + 0.9);
    cross1.material.color.set(C.red); cross2.material.color.set(C.red);
    add(cross1); add(cross2);
    const nope = label('NOPE — A WAR!', {size: 132, worldW: 3.6, worldH: 1.1, color: C.white, bg: C.red, bgStroke: true});
    nope.position.set(-0.9, 1.4, MAIN_Z + 1);
    add(nope);
    const think = label('SAVING FOR…?', {size: 100, worldW: 3.2, worldH: 0.9, color: C.navy, bg: C.cream, bgStroke: true});
    think.position.set(0.8, 2.6, MAIN_Z + 0.9);
    add(think);
    const kid = makeKid(2.3, 3.0, 1.9, -1.7, MAIN_Z + 0.4);
    add(kid);
    const spark = sparkleGroup(5, 5.2, 1, 4.4, MAIN_Z + 1.1); add(spark);
    endScene(t => {
      bike.visible = t < 59.6;
      bike.scale.setScalar(spring(seg(t, 57.5, 58.0)));
      bike.position.x = -1.3 + (t > 58.2 ? ((t - 58.2) * 1.4) % 6 - 1.4 : 0);
      const xu = seg(t, 58.4, 58.7);
      cross1.visible = cross2.visible = xu > 0;
      cross1.scale.y = spring(xu); cross2.scale.y = spring(xu);
      cross1.rotation.z = 0.62; cross2.rotation.z = -0.62;
      nope.scale.setScalar(spring(seg(t, 58.5, 58.9)) * (1 + Math.sin(t * 8) * 0.05));
      think.scale.setScalar(spring(seg(t, 57.7, 58.2)));
      kidMood(kid, 'think');
      kid.scale.setScalar(spring(seg(t, 57.8, 58.3)) * breathe(t, 5));
      kid.position.y = -1.7 + Math.sin(t * 2.2) * 0.05;
      tickSparkles(spark, t, 2.6);
    });
  }

  // ——— S14 an actual war: jeep pops ———
  beginScene();
  {
    bg('road');
    const warChip = label('AN ACTUAL WAR!', {size: 140, worldW: 4.4, worldH: 1.25, color: C.white, bg: C.red, bgStroke: true});
    warChip.position.set(0, 2.9, MAIN_Z + 0.95);
    add(warChip);
    const jeep = plane(painterTex(drawJeep, 640, 420), 4.2, 2.7, -0.2, -1.2, MAIN_Z + 0.5);
    add(jeep);
    const sh = shadow(3.6, -0.2, -2.75, 0.05); add(sh);
    const bond = plane(painterTex(drawBond, 560, 720), 2.2, 2.8, -2.2, 1.2, MAIN_Z + 0.3);
    add(bond);
    const spark = sparkleGroup(6, 5.6, 1, 5, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      warChip.scale.setScalar(spring(seg(t, 60.1, 60.45)));
      jeep.scale.setScalar(spring(seg(t, 60.2, 60.7)));
      jeep.position.x = -0.2 + Math.sin(t * 4) * 0.12;
      jeep.position.y = -1.2 + Math.abs(Math.sin(t * 9)) * 0.08;
      bond.visible = t < 61.2;
      bond.scale.setScalar(spring(seg(t, 60.1, 60.5)));
      bond.rotation.z = -0.1 + Math.sin(t * 2) * 0.05;
      tickSparkles(spark, t, 3.6);
    });
  }

  // ——— S15 schools join ———
  beginScene();
  {
    bg('cream');
    const school = plane(painterTex(drawSchool, 640, 560), 3.9, 3.4, 0, 1.8, MID_Z);
    add(school, midLayer);
    const bunt = plane(painterTex(drawBunting, 720, 200), 4.4, 1.22, 0, 4.85, MID_Z);
    add(bunt, midLayer);
    const cup = plane(painterTex(drawMarchingCup, 400, 480), 1.6, 1.9, -2.3, -0.4, MAIN_Z + 0.6);
    add(cup);
    const jar = plane(painterTex(drawJar, 480, 640), 2.3, 3.0, 0.4, -1.2, MAIN_Z);
    add(jar);
    const kidA = makeKid(2.1, 2.7, -1.9, -1.7, MAIN_Z + 0.4, C.blue);
    const kidB = makeKid(2.1, 2.7, 2.1, -1.7, MAIN_Z + 0.4, C.pink);
    add(kidA); add(kidB);
    const chip = label('SCHOOLS JOIN IN!', {size: 116, worldW: 2.7, worldH: 0.6, color: C.navy, bg: C.gold, bgStroke: true});
    chip.position.set(0, 3.89, MAIN_Z + 0.9);
    add(chip);
    const spark = sparkleGroup(7, 5.6, 1.5, 5, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      school.position.y = 1.8 + Math.sin(t * 1.3) * 0.06;
      cup.scale.setScalar(spring(seg(t, 61.6, 62.1)));
      cup.rotation.z = Math.sin(t * 2.4) * 0.08;
      jar.scale.setScalar(spring(seg(t, 62.0, 62.5)));
      kidA.visible = kidB.visible = t > 62.3;
      if (kidA.visible) {
        kidMood(kidA, 'happy'); kidMood(kidB, 'happy');
        kidA.scale.setScalar(spring(seg(t, 62.3, 62.8)) * breathe(t, 1));
        kidB.scale.setScalar(spring(seg(t, 62.55, 63.05)) * breathe(t, 7));
        kidA.position.y = -1.7 + Math.abs(Math.sin(t * 5)) * 0.1;
        kidB.position.y = -1.7 + Math.abs(Math.sin(t * 5 + 0.5)) * 0.1;
      }
      chip.scale.setScalar(spring(seg(t, 63.2, 63.7)));
      tickSparkles(spark, t, 3);
    });
  }

  // ——— S16 pool pennies ———
  beginScene();
  {
    bg('mint');
    const jar = plane(painterTex(drawJar, 480, 640), 3.0, 4.0, 0, -0.6, MAIN_Z);
    add(jar);
    const pennies = [];
    for (let i = 0; i < 8; i++) {
      const p = plane(painterTex(drawQuarter, 320, 320, {tint: '#e7c46a', label: '1¢'}),
        0.55, 0.55, -2.4 + (i % 4) * 0.2, 3.4, MAIN_Z + 0.95);
      pennies.push(p); add(p);
    }
    const together = label('POOLS TOGETHER!', {size: 124, worldW: 4.3, worldH: 1.05, color: C.navy, bg: C.leaf, bgStroke: true});
    together.position.set(0, 3.5, MAIN_Z + 0.9);
    add(together);
    const kidA = makeKid(2.2, 2.8, -2.1, -2.0, MAIN_Z + 0.45, C.blue);
    const kidB = makeKid(2.2, 2.8, 2.1, -2.0, MAIN_Z + 0.45, C.pink);
    add(kidA); add(kidB);
    const clap = label('YAY!', {size: 120, worldW: 1.8, worldH: 1.0, color: C.navy, bg: C.gold, bgStroke: true});
    clap.position.set(0, 1.8, MAIN_Z + 1.05);
    add(clap);
    const spark = sparkleGroup(6, 5.4, 1.5, 4.6, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      jar.scale.setScalar(spring(seg(t, 66.1, 66.6)));
      together.scale.setScalar(spring(seg(t, 66.3, 66.8)));
      pennies.forEach((p, i) => {
        const t0 = 66.6 + i * 0.3;
        const fall = seg(t, t0, t0 + 0.55);
        p.visible = fall > 0 && fall < 1;
        if (p.visible) {
          p.position.x = -0.15 + (i % 3) * 0.15;
          p.position.y = 3.4 - ease(fall) * 3.6;
          p.rotation.z = fall * 6;
        }
      });
      kidMood(kidA, 'proud'); kidMood(kidB, 'proud');
      kidA.visible = kidB.visible = t > 66.5;
      if (kidA.visible) {
        const hf = seg(t, 67.4, 67.9);
        kidA.scale.setScalar(spring(seg(t, 66.5, 67.0)));
        kidB.scale.setScalar(spring(seg(t, 66.7, 67.2)));
        kidA.rotation.z = -0.14 * hf;
        kidB.rotation.z = 0.14 * hf;
        kidA.position.y = -2.0 + Math.abs(Math.sin(t * 6)) * 0.16 * hf;
        kidB.position.y = -2.0 + Math.abs(Math.sin(t * 6 + 0.4)) * 0.16 * hf;
      }
      const cu = seg(t, 67.8, 68.2) * (1 - seg(t, 68.4, 68.65));
      clap.visible = cu > 0;
      clap.scale.setScalar(spring(cu) * (1 + Math.sin(t * 8) * 0.06));
      tickSparkles(spark, t, 3.4);
    });
  }

  // ——— S17 GETS CRAZY (1s shake beat) ———
  beginScene();
  {
    bg('dusk');
    const crazy = label('GETS CRAZY!!', {size: 165, worldW: 5.0, worldH: 1.5, color: C.white, bg: C.red, bgStroke: true});
    crazy.position.set(0, 0.4, MAIN_Z + 1.1);
    add(crazy);
    const starL = plane(painterTex(drawDoodleStar, 256, 256, C.gold), 1.6, 1.6, -2.2, 2.4, MAIN_Z + 0.9);
    const starR = plane(painterTex(drawDoodleStar, 256, 256, C.leaf), 1.4, 1.4, 2.3, -2.0, MAIN_Z + 0.9);
    add(starL); add(starR);
    const spark = sparkleGroup(10, 5.8, 0.5, 6, MAIN_Z + 1.2); add(spark);
    endScene(t => {
      const s = spring(seg(t, 68.7, 68.95));
      crazy.scale.setScalar(s * (1 + Math.sin(t * 16) * 0.07));
      crazy.rotation.z = Math.sin(t * 20) * 0.05;
      crazy.position.x = Math.sin(t * 36) * 0.1;
      starL.rotation.z = t * 5;
      starR.rotation.z = -t * 5;
      starL.scale.setScalar(s);
      starR.scale.setScalar(s);
      tickSparkles(spark, t, 7);
    });
  }

  // ——— S18 ninety thousand ———
  beginScene();
  {
    bg('sky');
    const sun = plane(painterTex(drawSparkle, 256, 256, '#ffe27a'), 2.4, 2.4, 2.2, 3.5, MID_Z);
    add(sun, midLayer);
    const cloud1 = plane(painterTex(drawCloud, 480, 260), 2.6, 1.4, -2.0, 3.6, MID_Z);
    add(cloud1, midLayer);
    const bigNum = label('90,000 JEEPS!', {size: 155, worldW: 4.9, worldH: 1.35, color: C.navy, bg: C.gold, bgStroke: true});
    bigNum.position.set(-0.35, 3.4, MAIN_Z + 0.95);
    add(bigNum);
    const jeep1 = plane(painterTex(drawJeep, 640, 420), 3.6, 2.35, -0.8, -1.4, MAIN_Z + 0.4);
    add(jeep1);
    const sh = shadow(3.2, -0.8, -2.85); add(sh);
    const digits = label('9…0…0…0…0!', {size: 110, worldW: 3.6, worldH: 1.0, color: C.leaf, bg: C.navy});
    digits.position.set(0.3, 1.4, MAIN_Z + 0.9);
    add(digits);
    const spark = sparkleGroup(7, 5.6, 1.4, 5, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      bigNum.scale.setScalar(spring(seg(t, 69.8, 70.3)) * (1 + Math.sin(t * 8) * 0.03));
      jeep1.visible = t > 70.4;
      if (jeep1.visible) {
        jeep1.scale.setScalar(spring(seg(t, 70.4, 70.9)));
        jeep1.position.x = -0.8 + Math.sin(t * 3) * 0.2;
        jeep1.position.y = -1.4 + Math.abs(Math.sin(t * 8)) * 0.1;
      }
      digits.scale.setScalar(spring(seg(t, 71.4, 71.9)) * (1 + Math.sin(t * 6) * 0.04));
      sun.rotation.z = t * 0.4;
      cloud1.position.x = -2.0 + Math.sin(t * 0.35) * 0.3;
      tickSparkles(spark, t, 3.2);
    });
  }

  // ——— S19 jeep parade ———
  beginScene();
  {
    bg('road');
    const road = plane(texFrom(bgCanvas('gold')), 7.2, 3.6, 0, -2.9, BG_Z + 0.4);
    road.material.color.set('#7a6248');
    add(road, midLayer);
    const chip = label('A WHOLE JEEP FLEET!', {size: 112, worldW: 4.5, worldH: 1.0, color: C.navy, bg: C.cream, bgStroke: true});
    chip.position.set(-0.17, 3.7, MAIN_Z + 0.9);
    add(chip);
    const jeeps = [];
    for (let i = 0; i < 5; i++) {
      const j = plane(painterTex(drawJeep, 640, 420), 3.4, 2.2, 0, -2.2, MAIN_Z + (i % 2) * 0.4);
      jeeps.push(j); add(j);
    }
    const honks = ['HONK!', 'BEEP!', 'TOOT!'].map((s, i) => {
      const h = label(s, {size: 96, worldW: 1.9, worldH: 0.8, color: C.white, bg: C.red, bgStroke: true});
      h.position.set(-1.8 + i * 1.8, 1.6 + (i % 2) * 0.8, MAIN_Z + 1);
      add(h);
      return h;
    });
    const spark = sparkleGroup(6, 5.6, 2, 3.6, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      chip.scale.setScalar(spring(seg(t, 76.1, 76.6)));
      jeeps.forEach((j, i) => {
        const speed = 1.6 + (i % 3) * 0.4;
        const span = 8.6;
        const x = ((t - 76.0) * speed + i * 1.85) % span;
        j.position.x = -span / 2 + x;
        j.position.y = -2.3 + (i % 2) * 0.65 + Math.abs(Math.sin(t * 9 + i)) * 0.08;
        j.visible = t > 76.2 + i * 0.15;
        if (j.visible) j.scale.setScalar(0.85 + (i % 2) * 0.18);
      });
      honks.forEach((h, i) => {
        const blink = (Math.sin(t * 5 + i * 2.1) > 0.5) && t > 76.8 && t < 79.2;
        h.visible = blink;
        h.scale.setScalar(blink ? spring(seg(t, 76.8, 77.0)) : 0.001);
      });
      tickSparkles(spark, t, 3.6);
    });
  }

  // ——— S20 cards vs jeeps ———
  beginScene();
  {
    bg('gold');
    const card = plane(painterTex(drawCard, 480, 640), 2.3, 3.0, 1.6, 0.5, MAIN_Z + 0.8);
    add(card);
    const vs = label('VS', {size: 150, worldW: 1.6, worldH: 1.3, color: C.white, bg: C.red, bgStroke: true});
    vs.position.set(-0.4, 0.5, MAIN_Z + 1.05);
    add(vs);
    const jeep = plane(painterTex(drawJeep, 640, 420), 3.8, 2.5, -1.6, -1.6, MAIN_Z + 0.4);
    add(jeep);
    const win = label('JEEPS WIN!', {size: 130, worldW: 3.4, worldH: 1.1, color: C.navy, bg: C.leaf, bgStroke: true});
    win.position.set(0, 3.4, MAIN_Z + 0.95);
    add(win);
    const spark = sparkleGroup(7, 5.6, 1.4, 5, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      const cu = seg(t, 79.5, 79.9);
      card.visible = cu > 0 && t < 81.7;
      if (card.visible) {
        const flip = seg(t, 79.5, 80.3);
        // geometry already carries 2.3×3.0 — scale must be a unit flip factor,
        // otherwise the card renders 2.3× oversized and fills the frame.
        card.scale.x = Math.abs(Math.cos(flip * Math.PI)) + 0.001;
        card.scale.y = 1;
        card.rotation.z = Math.sin(t * 3) * 0.1;
        card.position.x = 1.6 - ease(seg(t, 80.4, 81.4)) * 1.0;
        card.position.y = 0.5 + Math.sin(t * 4) * 0.1;
      }
      vs.scale.setScalar(spring(seg(t, 79.6, 80.0)) * (1 + Math.sin(t * 7) * 0.05));
      jeep.scale.setScalar(spring(seg(t, 80.0, 80.5)));
      jeep.position.x = -1.6 + Math.sin(t * 4) * 0.15;
      jeep.position.y = -1.6 + Math.abs(Math.sin(t * 8)) * 0.08;
      win.scale.setScalar(spring(seg(t, 80.8, 81.3)));
      tickSparkles(spark, t, 3.4);
    });
  }

  // ——— S21 the bigger number ———
  beginScene();
  {
    bg('dusk');
    const chip = label('IT GETS EVEN BIGGER', {size: 110, worldW: 4.6, worldH: 1.0, color: C.navy, bg: C.gold, bgStroke: true});
    chip.position.set(0, 3.6, MAIN_Z + 0.85);
    add(chip);
    const bigArrow = plane(painterTex(drawArrow, 320, 240, C.leaf), 2.2, 1.7, -1.8, 0.6, MAIN_Z + 0.7);
    add(bigArrow);
    const small = label('$100s', {size: 120, worldW: 2.4, worldH: 1.0, color: C.cream, bg: C.slate, bgStroke: true});
    small.position.set(-1.33, -1.7, MAIN_Z + 0.85);
    add(small);
    const huge = label('$715M?', {size: 150, worldW: 3.3, worldH: 1.3, color: C.leaf, bg: C.navy, bgStroke: true});
    huge.position.set(1.05, -0.4, MAIN_Z + 0.95);
    add(huge);
    const spark = sparkleGroup(6, 5.4, 1.4, 4.6, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      chip.scale.setScalar(spring(seg(t, 82.2, 82.7)));
      bigArrow.scale.setScalar(spring(seg(t, 82.6, 83.1)));
      bigArrow.rotation.z = 0.4 + Math.sin(t * 3) * 0.08;
      small.scale.setScalar(spring(seg(t, 83.2, 83.7)));
      huge.scale.setScalar(spring(seg(t, 84.0, 84.6)) * (1 + Math.sin(t * 5) * 0.04));
      tickSparkles(spark, t, 3);
    });
  }

  // ——— S22 report for Truman ———
  beginScene();
  {
    bg('slate');
    const official = plane(painterTex(drawOfficial, 560, 760), 2.8, 3.7, -1.7, -0.5, MAIN_Z);
    add(official);
    const report = plane(painterTex(drawReport, 560, 760), 2.5, 3.4, 1.7, 0.7, MAIN_Z);
    add(report);
    const forChip = label('FOR PRESIDENT TRUMAN · 1945', {
      size: 90, worldW: 4.7, worldH: 0.9, color: C.navy, bg: C.gold,
    });
    forChip.position.set(0, 3.7, MAIN_Z + 0.8);
    add(forChip);
    const seal = plane(painterTex(drawSparkle, 256, 256, C.gold), 1.5, 1.5, -1.7, 2.4, MAIN_Z + 0.85);
    add(seal);
    const spark = sparkleGroup(6, 5.4, 1.4, 4.6, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      official.scale.setScalar(spring(seg(t, 86.6, 87.1)));
      official.position.y = -0.5 + Math.sin(t * 1.7) * 0.05;
      report.scale.setScalar(spring(seg(t, 87.2, 87.7)));
      report.rotation.z = Math.sin(t * 1.9) * 0.05;
      forChip.scale.setScalar(spring(seg(t, 86.8, 87.3)));
      seal.rotation.z = t * 1.2;
      seal.scale.setScalar(0.8 + Math.sin(t * 3) * 0.1);
      tickSparkles(spark, t, 2.8);
    });
  }

  // ——— S23 seven hundred fifteen million ———
  beginScene();
  {
    bg('navy');
    const odo = label('$0', {size: 130, worldW: 5.2, worldH: 1.15, color: C.leaf, bg: C.slate, bgStroke: true});
    odo.position.set(0.12, 1.6, MAIN_Z + 0.95);
    add(odo);
    const sub = label('WAR BONDS SOLD', {size: 100, worldW: 3.8, worldH: 0.9, color: C.cream, bg: C.navy});
    sub.position.set(0, 3.2, MAIN_Z + 0.85);
    add(sub);
    const pile = [];
    const pileDefs = [[drawShip, 2.3, 1.45, -1.0], [drawPlane, 2.1, 1.15, 1.0], [drawTank, 2.0, 1.25, 0.0]];
    for (const [fn, pw, ph, px] of pileDefs) {
      const m = plane(painterTex(fn, 640, 420), pw, ph, px, -2.2, MAIN_Z + 0.6);
      pile.push(m); add(m);
    }
    const gong = label('KA-CHING!', {size: 140, worldW: 3.8, worldH: 1.2, color: C.navy, bg: C.gold, bgStroke: true});
    gong.position.set(0, -0.6, MAIN_Z + 1.0);
    add(gong);
    const spark = sparkleGroup(8, 5.6, 1.5, 5, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      sub.scale.setScalar(spring(seg(t, 90.7, 91.2)));
      const roll = seg(t, 91.0, 94.4);
      const val = Math.round(715_000_000 * roll);
      odo.userData.setText('$' + val.toLocaleString('en-US'), {color: roll > 0.99 ? C.gold : C.leaf});
      odo.scale.setScalar(spring(seg(t, 90.9, 91.4)) * (1 + (roll > 0.99 ? Math.sin(t * 9) * 0.05 : 0)));
      pile.forEach((m, i) => {
        const u = seg(t, 93.4 + i * 0.35, 93.9 + i * 0.35);
        m.visible = u > 0;
        m.scale.setScalar(spring(u));
        m.position.y = -2.2 + Math.sin(t * 2 + i) * 0.07;
      });
      const gu = seg(t, 94.2, 94.6) * (1 - seg(t, 95.1, 95.35));
      gong.visible = gu > 0;
      gong.scale.setScalar(spring(gu) * (1 + Math.sin(t * 8) * 0.05));
      tickSparkles(spark, t, 3.4);
    });
  }

  // ——— S24 not the whole war ———
  beginScene();
  {
    bg('slate');
    const chip = label('NOT THE ENTIRE WAR', {size: 118, worldW: 4.6, humanH: 1.0, worldH: 1.0, color: C.white, bg: C.red, bgStroke: true});
    chip.position.set(0, 3.5, MAIN_Z + 0.9);
    add(chip);
    const bigPile = plane(painterTex(drawMoneyPile, 720, 560), 4.6, 3.6, 0, -1.4, MAIN_Z);
    add(bigPile);
    const slice = label('…YET!', {size: 160, worldW: 2.8, worldH: 1.4, color: C.navy, bg: C.gold, bgStroke: true});
    slice.position.set(1.02, 1.4, MAIN_Z + 1.0);
    add(slice);
    const kid = makeKid(2.2, 2.9, -2.1, -1.8, MAIN_Z + 0.45);
    add(kid);
    const spark = sparkleGroup(6, 5.4, 1.4, 4.6, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      chip.scale.setScalar(spring(seg(t, 95.5, 96.0)));
      bigPile.scale.set(spring(seg(t, 95.7, 96.4)), spring(seg(t, 95.7, 96.4)), 1);
      bigPile.position.y = -1.4 + Math.sin(t * 1.6) * 0.08;
      slice.scale.setScalar(spring(seg(t, 96.6, 97.1)) * (1 + Math.sin(t * 6) * 0.05));
      kidMood(kid, 'think');
      kid.visible = t > 97.0;
      if (kid.visible) {
        kid.scale.setScalar(spring(seg(t, 97.0, 97.5)));
        kid.position.y = -1.8 + Math.sin(t * 2.2) * 0.05;
        kid.rotation.z = Math.sin(t * 1.8) * 0.04;
      }
      tickSparkles(spark, t, 3);
    });
  }

  // ——— S25 HUGE ———
  beginScene();
  {
    bg('rays');
    const huge = label('HUGE!', {size: 230, worldW: 4.6, worldH: 2.2, color: C.leaf, bg: C.navy, bgStroke: true});
    huge.position.set(0, 1.6, MAIN_Z + 1.1);
    add(huge);
    const pile = plane(painterTex(drawMoneyPile, 720, 560), 5.4, 4.2, 0, -2.0, MAIN_Z);
    add(pile);
    const rain = [];
    for (let i = 0; i < 6; i++) {
      const c = plane(painterTex(drawQuarter, 320, 320), 0.65, 0.65, 0, 4, MAIN_Z + 1.1);
      rain.push(c); add(c);
    }
    const spark = sparkleGroup(9, 5.8, 1.5, 5.5, MAIN_Z + 1.2); add(spark);
    endScene(t => {
      huge.scale.setScalar(spring(seg(t, 99.8, 100.15)) * (1 + Math.sin(t * 10) * 0.06));
      huge.rotation.z = Math.sin(t * 5) * 0.03;
      pile.scale.set(spring(seg(t, 99.9, 100.6)), spring(seg(t, 99.9, 100.6)), 1);
      rain.forEach((c, i) => {
        const t0 = 100.0 + i * 0.2;
        const fall = seg(t, t0, t0 + 0.8);
        c.visible = fall > 0 && fall < 1;
        if (c.visible) {
          c.position.x = -2.4 + i * 0.9;
          c.position.y = 4.4 - ease(fall) * 5.2;
          c.rotation.z = fall * 7;
        }
      });
      tickSparkles(spark, t, 5);
    });
  }

  // ——— S26 showdown: quarter vs candy ———
  beginScene();
  {
    bg('pink');
    const candyG = plane(painterTex(drawCandy, 384, 384, 'wrap'), 2.8, 2.8, -2.3, 0.4, MAIN_Z);
    add(candyG);
    const quarterG = plane(painterTex(drawQuarter, 320, 320), 2.5, 2.5, 2.3, 0.4, MAIN_Z + 0.5);
    add(quarterG);
    const vs = label('VS', {size: 170, worldW: 1.7, worldH: 1.4, color: C.white, bg: C.red, bgStroke: true});
    vs.position.set(0, 2.4, MAIN_Z + 1);
    add(vs);
    const impact = plane(painterTex(drawSparkle, 256, 256, C.gold), 3.8, 3.8, 0, 0.4, MAIN_Z + 1.2);
    add(impact);
    const spark = sparkleGroup(7, 5.6, 1.5, 5, MAIN_Z + 1.2); add(spark);
    endScene(t => {
      const lunge = seg(t, 101.6, 102.4);
      const fly = seg(t, 102.6, 103.4);
      candyG.visible = fly < 1;
      candyG.position.x = -2.3 + ease(lunge) * 1.9 + ease(fly) * 5.5;
      candyG.position.y = 0.4 + ease(fly) * 1.5;
      candyG.rotation.z = -ease(lunge) * 0.4 + ease(fly) * 7;
      quarterG.position.x = 2.3 - ease(seg(t, 102.3, 102.55)) * 1.9 + ease(seg(t, 103.0, 103.6)) * 0.7;
      quarterG.rotation.z = Math.sin(t * 6) * 0.12;
      const hit = seg(t, 102.4, 102.6);
      quarterG.scale.setScalar(1 + (hit > 0 && hit < 1 ? Math.sin(hit * Math.PI) * 0.28 : 0));
      vs.scale.setScalar(spring(seg(t, 101.5, 101.9)));
      const iu = seg(t, 102.45, 102.6) * (1 - seg(t, 103.1, 103.4));
      impact.visible = iu > 0;
      impact.scale.setScalar(0.3 + spring(iu) * 1.4);
      impact.rotation.z = t * 5;
      tickSparkles(spark, t, 4);
    });
  }

  // ——— S27 a remarkable chapter ———
  beginScene();
  {
    bg('stars');
    const glow = plane(painterTex(drawSparkle, 256, 256, 'rgba(245,166,35,0.5)'), 7.8, 7.8, 0, 0.4, MID_Z, {opacity: 0.55});
    add(glow, midLayer);
    const book11 = plane(painterTex(drawBook, 560, 640), 3.9, 4.4, 0, -0.2, MAIN_Z);
    add(book11);
    const chip11 = label('A REMARKABLE CHAPTER', {
      size: 106, worldW: 4.8, worldH: 0.95, color: C.cream, bg: C.navy, bgStroke: true,
    });
    chip11.position.set(0, 3.5, MAIN_Z + 0.9);
    add(chip11);
    const orbiters = [
      plane(painterTex(drawQuarter, 320, 320), 0.85, 0.85, 0, 0, MAIN_Z + 1),
      plane(painterTex(drawStamp, 320, 320), 0.85, 0.85, 0, 0, MAIN_Z + 1),
      plane(painterTex(drawJeep, 640, 420), 1.4, 0.9, 0, 0, MAIN_Z + 1),
    ];
    orbiters.forEach(o => add(o));
    const spark = sparkleGroup(8, 5.6, 1.5, 5, MAIN_Z + 1.15); add(spark);
    endScene(t => {
      const u = seg(t, 104.7, 105.3);
      book11.scale.setScalar(spring(u) * breathe(t, 2));
      book11.rotation.z = Math.sin(t * 1.6) * 0.05;
      book11.position.y = -0.2 + Math.sin(t * 1.3) * 0.1;
      glow.visible = u > 0;
      glow.scale.setScalar(0.6 + spring(u) * 0.5);
      glow.rotation.z = t * 0.4;
      chip11.scale.setScalar(spring(seg(t, 105.0, 105.5)));
      orbiters.forEach((o, i) => {
        const a = t * 1.5 + (i * Math.PI * 2) / 3;
        const r = 2.7;
        o.position.set(Math.cos(a) * r, 0.2 + Math.sin(a) * r * 0.55, MAIN_Z + 1);
        o.visible = u > 0;
        o.scale.setScalar(spring(u) * (0.9 + 0.1 * Math.sin(t * 3 + i)));
        o.rotation.z = Math.sin(t * 2 + i) * 0.2;
      });
      tickSparkles(spark, t, 2.6);
    });
  }

  // ——— S28 outro: logo + sign-off ———
  beginScene();
  {
    bg('rays');
    let logoTex;
    if (opts.logoImage) {
      const c = makeCanvas(768, 768);
      c.getContext('2d').drawImage(opts.logoImage, 0, 0, 768, 768);
      logoTex = texFrom(c);
    } else {
      logoTex = painterTex(drawSparkle, 512, 512, C.gold);
    }
    const logo = plane(logoTex, 4.3, 4.3, 0, 0.7, MAIN_Z + 0.6);
    add(logo);
    const sign = label('THIS IS ANIMATIONJSX!', {
      size: 118, worldW: 5.1, worldH: 1.05, color: C.navy, bg: C.cream, bgStroke: true,
    });
    sign.position.set(0, -2.2, MAIN_Z + 0.9);
    add(sign);
    const sparks = [0, 1, 2, 3, 4].map(i =>
      plane(painterTex(drawSparkle, 256, 256, i % 2 ? C.gold : C.leaf), 0.95, 0.95, 0, 0, MAIN_Z + 1.2));
    sparks.forEach(s => add(s));
    const ring = plane(painterTex(drawDoodleStar, 256, 256, 'rgba(255,243,214,0.7)'), 5.4, 5.4, 0, 0.7, MAIN_Z + 0.4);
    add(ring);
    endScene(t => {
      const u = seg(t, 110.5, 111.1);
      logo.scale.setScalar(spring(u) * breathe(t, 3));
      logo.rotation.z = Math.sin(t * 1.8) * 0.04;
      logo.position.y = 0.7 + Math.sin(t * 2.2) * 0.1;
      sign.scale.setScalar(spring(seg(t, 110.8, 111.3)));
      ring.visible = u > 0;
      ring.rotation.z = t * 0.5;
      ring.scale.setScalar(0.7 + spring(u) * 0.45 + Math.sin(t * 2.5) * 0.04);
      sparks.forEach((s, i) => {
        const a = t * 2.2 + (i * Math.PI * 2) / 5;
        s.visible = u > 0;
        s.position.set(Math.cos(a) * 3.0, 0.7 + Math.sin(a) * 2.3, MAIN_Z + 1.2);
        s.scale.setScalar(spring(u) * (0.6 + 0.4 * Math.abs(Math.sin(t * 4 + i))));
        s.rotation.z = t * 3 + i;
      });
    });
  }

  return finishWorld({root, scenes, layers});
}

function finishWorld(ctx) {
  const {root, scenes, layers} = ctx;

  // scene starts mirror CHAPTERS (timing.js order)
  const sceneStarts = [
    0, 4.6, 8.6, 11.2, 13.1, 19.4, 23.5, 27.4, 31.0, 36.4,
    41.0, 47.0, 52.5, 57.4, 60.0, 61.4, 66.0, 68.7, 69.7, 76.0,
    79.4, 82.1, 86.5, 90.6, 95.4, 99.8, 101.3, 104.5, 110.45,
  ];

  const wipeMat = new THREE.MeshBasicMaterial({
    color: C.cream, transparent: true, opacity: 0, depthTest: false,
  });
  const wipe = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wipeMat);
  wipe.position.z = 8; wipe.renderOrder = 999; wipe.visible = false;
  root.add(wipe);

  let active = -1;
  const stats = {meshes: 0, scenes: scenes.length, duration: DURATION, parallaxLayers: layers.length};

  const camera = new THREE.OrthographicCamera(
    -FRUSTUM_H * ASPECT / 2, FRUSTUM_H * ASPECT / 2,
    FRUSTUM_H / 2, -FRUSTUM_H / 2, 0.1, 100);
  camera.position.set(0, 0, 20);

  function update(state, cam) {
    const t = state.t;
    const c = cam || camera;
    c.position.x = state.eye[0];
    c.position.y = state.eye[1];
    c.zoom = state.zoom;
    c.rotation.z = state.roll || 0;
    c.updateProjectionMatrix();
    for (const layer of layers) {
      const p = layer.userData.p;
      layer.position.x = state.eye[0] * (1 - p);
      layer.position.y = state.eye[1] * (1 - p);
    }
    const idx = Math.min(scenes.length - 1, state.scene);
    if (idx !== active) {
      for (let i = 0; i < scenes.length; i++) {
        for (const m of scenes[i].meshes) m.visible = i === idx;
      }
      active = idx;
      for (const m of scenes[idx].meshes) m.visible = true;
    }
    scenes[idx].update(t, state.u, state);
    // color-swipe wipe over each cut
    const start = sceneStarts[idx];
    const wu = idx === 0 ? 1 : seg(t, start - 0.2, start + 0.32);
    if (idx > 0 && wu > 0 && wu < 1) {
      wipe.visible = true;
      wipeMat.opacity = 1;
      const W = FRUSTUM_H * ASPECT + 2;
      wipe.scale.set(W, FRUSTUM_H + 1, 1);
      wipe.position.x = wu < 0.45
        ? -W + ease(wu / 0.45) * W
        : ease((wu - 0.45) / 0.55) * W;
      wipeMat.color.set(idx % 2 ? C.cream : idx % 3 ? C.gold : C.pink);
    } else {
      wipe.visible = false;
    }
    stats.meshes = 0;
    root.traverse(o => {
      if (!o.isMesh) return;
      // Labels get their z via position.set AFTER plane() computed renderOrder
      // from the default z — recompute from live z so nearer art never paints
      // over a label (the wipe keeps its explicit 999 priority).
      if (o !== wipe) o.renderOrder = Math.round((o.position.z + 10) * 10);
      if (o.visible) stats.meshes++;
    });
  }

  return {root, camera, update, stats, scenes, staticRoots: [root]};
}
