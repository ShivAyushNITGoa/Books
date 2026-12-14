import * as THREE from '../../../engine/vendor/three.module.js';
import {
  C, makeCanvas, bgCanvas, drawKid, drawTeacher, drawQuarter, drawCoinStack,
  drawPriceTag, drawCandy, drawSparkle, drawArrow, drawCheck, textTex, drawSchool,
  drawShip, drawPlane, drawTank, drawBond, drawPiggy, drawStamp, drawBooklet,
  drawBicycle, drawJeep, drawJar, drawCard, drawReport, drawOfficial,
  drawMoneyPile, drawBook,
} from './art.js';
import {DURATION, T} from '../direction/timing.js';
import {stateAt} from '../direction/choreography.js';

export const FRUSTUM_H = 10;
export const ASPECT = 9 / 16;

const ease = u => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);
const spring = u => {
  const x = Math.min(1, Math.max(0, u));
  return 1 - Math.pow(1 - x, 3) * Math.cos(x * Math.PI * 2.4);
};
const clamp01 = u => Math.min(1, Math.max(0, u));
const seg = (t, a, b) => clamp01((t - a) / (b - a));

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
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.set(x, y, z);
  mesh.renderOrder = opts.order ?? Math.round((z + 10) * 10);
  if (opts.p !== undefined) mesh.userData.p = opts.p;
  return mesh;
}

/** Dynamic counter/label text. */
function textMesh(str, opts = {}, w = 900, h = 240) {
  const canvas = textTex(str, {size: 150, ...opts, w, h});
  const tex = texFrom(canvas);
  const mesh = plane(tex, opts.worldW ?? 4.4, opts.worldH ?? 1.16,
    opts.x ?? 0, opts.y ?? 0, opts.z ?? 0.4, opts);
  mesh.userData.setText = (next, o2 = {}) => {
    const c2 = textTex(next, {size: 150, ...opts, ...o2, w, h});
    mesh.material.map.dispose();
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

/** Layer helper: parallax factor p per group. */
function layerGroup(p) {
  const g = new THREE.Group();
  g.userData.p = p;
  return g;
}

function kidMood(sprite, mood) {
  sprite.material.map = sprite.userData.moods[mood];
  sprite.material.needsUpdate = true;
}

function makeKid(w = 2.6, h = 3.4, x = -1.4, y = -1.4, z = 0.3) {
  const moods = {};
  for (const m of ['happy', 'shock', 'sad', 'think', 'proud']) {
    moods[m] = painterTex(drawKid, 512, 640, m, {shirt: C.blue});
  }
  const s = plane(moods.happy, w, h, x, y, z, {p: 1});
  s.userData.moods = moods;
  return s;
}

export function buildWorld(opts = {}) {
  const root = new THREE.Group();
  const scenes = [];
  const BG_Z = -4, MID_Z = -2, MAIN_Z = 0, FG_Z = 1.6;

  const bgLayer = layerGroup(0.15); root.add(bgLayer);
  const midLayer = layerGroup(0.55); root.add(midLayer);
  const mainLayer = layerGroup(1.0); root.add(mainLayer);
  const fgLayer = layerGroup(1.3); root.add(fgLayer);
  const layers = [bgLayer, midLayer, mainLayer, fgLayer];

  let cur = null;
  function beginScene() { cur = {meshes: [], update: null}; }
  function endScene(update) { cur.update = update; scenes.push(cur); cur = null; }
  function bg(kind) {
    const mesh = plane(texFrom(bgCanvas(kind)), 6.4, 11.4, 0, 0, BG_Z, {p: 0.15});
    bgLayer.add(mesh);
    if (cur) cur.meshes.push(mesh);
    return mesh;
  }
  function add(mesh, layer = mainLayer) {
    layer.add(mesh);
    if (cur) cur.meshes.push(mesh);
    return mesh;
  }

  // ——— S0 cold open: kid, quarter, school, teacher, WHAT, candy ———
    beginScene();
  {
    bg('rays');
    const kid = makeKid(2.7, 3.5, -1.5, -1.5, MAIN_Z + 0.3);
    add(kid);
    const school = plane(painterTex(drawSchool, 640, 560), 3.4, 3.0, 1.7, 0.4, MID_Z);
    add(school, midLayer);
    const quarter = plane(painterTex(drawQuarter, 320, 320), 1.15, 1.15, 0.55, -0.4, MAIN_Z + 0.8, {p: 1.1});
    add(quarter);
    const teacher = makeTeacher(-1.9, -1.4);
    add(teacher);
    const bubble = label('CONGRATS! YOU’RE FUNDING A WAR!', {size: 104, worldW: 4.6, worldH: 1.0, color: C.ink, bg: C.cream});
    bubble.position.set(0.6, 1.9, MAIN_Z + 1);
    add(bubble);
    const burst = plane(painterTex(drawSparkle, 256, 256, C.gold), 3.2, 3.2, -1.5, -0.6, MAIN_Z + 1.2);
    add(burst);
    const cloud = label('CANDY??', {size: 150, color: C.ink, bg: C.white, bgStroke: true, worldW: 3.2, worldH: 1.3});
    cloud.position.set(0.9, 2.1, MAIN_Z + 1.1);
    add(cloud);
    const candy = plane(painterTex(drawCandy, 384, 384, 'lolli'), 1.5, 1.5, 0.9, 1.1, MAIN_Z + 1);
    add(candy);
    endScene((t, u) => {
        kidMood(kid, t < 8.6 ? 'happy' : t < 11.2 ? 'shock' : 'happy');
        quarter.position.y = -0.4 + Math.sin(t * 3) * 0.12;
        quarter.rotation.z = Math.sin(t * 2) * 0.16;
        const tb = seg(t, 4.8, 5.4) * (1 - seg(t, 8.3, 8.6));
        bubble.visible = tb > 0;
        bubble.scale.setScalar(spring(tb));
        const bu = seg(t, 8.7, 9.1) * (1 - seg(t, 10.6, 11.0));
        burst.visible = bu > 0;
        burst.scale.setScalar(0.4 + spring(bu) * 1.1);
        burst.rotation.z = t * 2.4;
        if (t >= 8.7 && t < 10.6) {
          kid.position.x = -1.5 + Math.sin(t * 40) * 0.07;
          kid.rotation.z = Math.sin(t * 33) * 0.06;
        } else { kid.position.x = -1.5; kid.rotation.z = 0; }
        const cu = seg(t, 11.3, 11.9);
        cloud.visible = cu > 0; candy.visible = cu > 0;
        cloud.scale.setScalar(spring(cu));
        candy.scale.setScalar(spring(cu) * 1);
        candy.position.y = 1.1 + Math.sin(t * 4) * 0.14;
        candy.rotation.z = Math.sin(t * 2.2) * 0.2;
        teacher.visible = t >= 4.6 && t < 8.6;
        if (teacher.visible) teacher.scale.setScalar(spring(seg(t, 4.6, 5.2)));
    });
  }

  // ——— S1 the war bill: 1943, fleet, money counter ———
    beginScene();
  {
    bg('dusk');
    const chip = label('1943 · THE WAR NEEDS EVERYTHING', {size: 100, worldW: 5.0, worldH: 0.95, color: C.navy, bg: C.gold});
    chip.position.set(0, 3.6, MAIN_Z + 0.6);
    add(chip);
    const ship = plane(painterTex(drawShip, 640, 400), 3.4, 2.1, -1.4, 1.4, MID_Z);
    const planeJet = plane(painterTex(drawPlane, 640, 360), 3.0, 1.7, 1.5, 2.4, MID_Z);
    const tank = plane(painterTex(drawTank, 640, 400), 3.2, 2.0, 1.3, -0.6, MAIN_Z);
    add(ship, midLayer); add(planeJet, midLayer); add(tank);
    const counter = label('$ $ $ $ $', {size: 130, worldW: 4.6, worldH: 1.1, color: C.leaf, bg: C.navy});
    counter.position.set(-0.4, -2.4, MAIN_Z + 0.7);
    add(counter);
    const bondCard = plane(painterTex(drawBond, 560, 720), 2.5, 3.2, 0, -0.4, MAIN_Z + 0.9);
    add(bondCard);
    endScene((t, u) => {
        const pops = [[ship, 14.2], [planeJet, 15.4], [tank, 16.6]];
        for (const [m, t0] of pops) {
          const u = seg(t, t0, t0 + 0.5);
          m.visible = u > 0;
          m.scale.setScalar(spring(u));
          m.position.y = (m === planeJet ? 2.4 : m === ship ? 1.4 : -0.6) + Math.sin(t * 2 + m.id) * 0.1;
        }
        planeJet.position.x = 1.5 + Math.sin(t * 1.1) * 0.5;
        ship.position.x = -1.4 + Math.sin(t * 0.8) * 0.3;
        const cu = seg(t, 17.6, 18.2);
        counter.visible = cu > 0;
        counter.scale.setScalar(spring(cu));
        const dollars = Math.min(9, Math.floor(seg(t, 17.8, 23.0) * 9));
        counter.userData.setText('$'.repeat(Math.max(1, dollars)) + '!', {color: C.leaf});
        const bu = seg(t, 23.6, 24.3);
        bondCard.visible = bu > 0;
        bondCard.scale.setScalar(spring(bu));
        bondCard.rotation.z = Math.sin(t * 2.4) * 0.05;
        chip.visible = t < 23.4;
    });
  }

  // ——— S2 war bonds = IOU + interest ———
    beginScene();
  {
    bg('gold');
    const bondBig = plane(painterTex(drawBond, 560, 720), 3.6, 4.6, -0.7, 0.2, MAIN_Z);
    add(bondBig);
    const owe = label('WE OWE YOU!', {size: 160, worldW: 4.2, worldH: 1.3, color: C.navy, bg: C.gold, bgStroke: true});
    owe.position.set(1.2, 2.7, MAIN_Z + 0.8);
    add(owe);
    const arrows = [0, 1, 2].map(i => plane(painterTex(drawArrow, 320, 240), 1.3, 1.0, 1.4, 1.0 - i * 1.3, MAIN_Z + 0.7));
    arrows.forEach(a => add(a));
    const interest = label('+ INTEREST', {size: 120, worldW: 3.0, worldH: 1.0, color: C.leaf, bg: C.navy});
    interest.position.set(1.3, -2.6, MAIN_Z + 0.8);
    add(interest);
    endScene((t, u) => {
        bondBig.rotation.z = Math.sin(t * 2) * 0.05;
        bondBig.position.y = 0.2 + Math.sin(t * 1.6) * 0.12;
        owe.scale.setScalar(spring(seg(t, 25.6, 26.1)));
        arrows.forEach((a, i) => {
          const uu = seg(t, 26.4 + i * 0.35, 26.9 + i * 0.35);
          a.visible = uu > 0;
          a.position.x = 1.4 + Math.sin(t * 5 + i) * 0.1;
          a.scale.setScalar(spring(uu));
        });
        interest.scale.setScalar(spring(seg(t, 28.2, 28.7)) * (1 + Math.sin(t * 6) * 0.05));
    });
  }

  // ——— S3 the kid problem: $25 vs piggy ———
    beginScene();
  {
    bg('cream');
    const tag = plane(painterTex(drawPriceTag, 480, 400, '$25'), 3.0, 2.5, -1.4, 1.6, MAIN_Z);
    add(tag);
    const pig = plane(painterTex(drawPiggy, 560, 440, 'sad'), 3.4, 2.7, 1.2, -0.4, MAIN_Z);
    add(pig);
    const kid3 = makeKid(2.2, 2.9, -1.7, -1.9, MAIN_Z + 0.4);
    add(kid3);
    const wrapper = plane(painterTex(drawCandy, 384, 384, 'wrap'), 1.0, 1.0, 0.4, -2.2, MAIN_Z + 0.8);
    add(wrapper);
    const coins = [0, 1, 2].map(i => plane(painterTex(drawQuarter, 320, 320), 0.8, 0.8, 0.2 + i * 0.7, -1.6, MAIN_Z + 0.9));
    coins.forEach(c => add(c));
    const sadText = label('I HAVE… 75¢.', {size: 110, worldW: 3.4, worldH: 1.0, color: C.navy, bg: C.pink, bgStroke: true});
    sadText.position.set(1.4, 2.6, MAIN_Z + 0.9);
    add(sadText);
    endScene((t, u) => {
        const tu = seg(t, 31.2, 31.7);
        tag.scale.setScalar(spring(tu));
        tag.rotation.z = Math.sin(t * 2.2) * 0.07;
        pig.scale.setScalar(spring(seg(t, 32.2, 32.8)));
        kidMood(kid3, t < 36.4 ? 'shock' : 'sad');
        kid3.visible = t > 33.0;
        if (kid3.visible) kid3.scale.setScalar(spring(seg(t, 33.0, 33.5)));
        coins.forEach((c, i) => {
          const uu = seg(t, 36.6 + i * 0.4, 37.1 + i * 0.4);
          c.visible = uu > 0;
          c.scale.setScalar(spring(uu));
          c.position.y = -1.6 + Math.sin(t * 3 + i) * 0.06;
        });
        const wu = seg(t, 38.0, 38.5);
        wrapper.visible = wu > 0;
        wrapper.scale.setScalar(spring(uu0(wu)));
        wrapper.rotation.z = t * 1.4;
        sadText.scale.setScalar(spring(seg(t, 34.0, 34.5)));
    });
  }

  // ——— S4 war savings stamps ———
    beginScene();
  {
    bg('mint');
    const book = plane(painterTex(drawBooklet, 560, 720), 3.5, 4.5, 0, 0.2, MAIN_Z);
    add(book);
    const title = label('WAR SAVINGS STAMPS!', {size: 108, worldW: 4.8, worldH: 0.95, color: C.navy, bg: C.gold});
    title.position.set(0, 3.4, MAIN_Z + 0.7);
    add(title);
    const stamps = [];
    for (let i = 0; i < 8; i++) {
      const s = plane(painterTex(drawStamp, 320, 320), 0.72, 0.72,
        -3.4 - (i % 2) * 0.7, 1.6 - i * 0.5, MAIN_Z + 0.9, {p: 1.1});
      stamps.push(s); add(s);
    }
    const kid4 = makeKid(2.3, 3.0, 2.0, -1.8, MAIN_Z + 0.5);
    add(kid4);
    const cheer = label('SO CLOSE!', {size: 120, worldW: 2.8, worldH: 1.0, color: C.navy, bg: C.leaf, bgStroke: true});
    cheer.position.set(1.9, 1.6, MAIN_Z + 0.9);
    add(cheer);
    endScene((t, u) => {
        book.scale.setScalar(spring(seg(t, 41.2, 41.8)));
        title.scale.setScalar(spring(seg(t, 41.4, 42.0)));
        stamps.forEach((s, i) => {
          const t0 = 43.6 + i * 0.85;
          const uu = seg(t, t0, t0 + 0.5);
          s.visible = uu > 0;
          if (uu > 0 && uu < 1) {
            const fly = ease(uu);
            s.position.x = -3.4 + fly * (3.4 + (-1.05 + (i % 4) * 0.7));
            s.position.y = 1.6 - i * 0.5 + fly * ((0.9 - Math.floor(i / 4) * 0.72) - (1.6 - i * 0.5));
          } else if (uu >= 1) {
            s.position.x = -1.05 + (i % 4) * 0.7;
            s.position.y = 0.9 - Math.floor(i / 4) * 0.72 - 0.35;
            s.rotation.z = 0;
          }
          s.scale.setScalar(0.6 + spring(uu) * 0.4);
          if (uu > 0 && uu < 1) s.rotation.z = (1 - uu) * 3;
        });
        kidMood(kid4, 'proud');
        kid4.position.y = -1.8 + Math.abs(Math.sin(t * 5)) * 0.2 * (t > 47 ? 1 : 0);
        const cu = seg(t, 47.2, 47.7) * (1 - seg(t, 51.6, 52.0));
        cheer.visible = cu > 0;
        cheer.scale.setScalar(spring(cu) * (1 + Math.sin(t * 7) * 0.05));
    });
  }

  // ——— S5 the challenge: booklet → bond, bicycle crossed out ———
    beginScene();
  {
    bg('sky');
    const bike = plane(painterTex(drawBicycle, 640, 480), 3.4, 2.6, -1.5, -1.2, MAIN_Z);
    add(bike);
    const cross1 = plane(null, 0.16, 2.6, -1.5, -1.2, MAIN_Z + 0.9);
    const cross2 = plane(null, 0.16, 2.6, -1.5, -1.2, MAIN_Z + 0.9);
    cross1.material.color.set(C.red); cross2.material.color.set(C.red);
    cross1.material.map = null; cross1.material.transparent = true;
    add(cross1); add(cross2);
    const nope = label('NOPE — A WAR!', {size: 130, worldW: 3.6, worldH: 1.1, color: C.white, bg: C.red, bgStroke: true});
    nope.position.set(-1.5, 0.6, MAIN_Z + 1);
    add(nope);
    const book2 = plane(painterTex(drawBooklet, 560, 720), 2.4, 3.1, 1.6, 0.6, MAIN_Z);
    add(book2);
    const bond2 = plane(painterTex(drawBond, 560, 720), 2.6, 3.3, 1.6, 0.4, MAIN_Z + 0.6);
    add(bond2);
    const jeep2 = plane(painterTex(drawJeep, 640, 420), 2.6, 1.7, 0.4, -2.4, MAIN_Z + 0.8);
    add(jeep2);
    const chal = label('SAVE UP → GET A BOND!', {size: 104, worldW: 4.6, worldH: 0.95, color: C.navy, bg: C.cream, bgStroke: true});
    chal.position.set(0, 3.3, MAIN_Z + 0.8);
    add(chal);
    endScene((t, u) => {
        bike.visible = t < 59.6;
        bike.scale.setScalar(spring(seg(t, 52.7, 53.3)));
        bike.position.x = -1.5 + (t > 54.5 ? ((t - 54.5) * 1.1) % 5.5 - 1.2 : 0);
        const xu = seg(t, 57.5, 57.8);
        cross1.visible = cross2.visible = xu > 0;
        cross1.scale.y = spring(xu); cross2.scale.y = spring(xu);
        cross1.rotation.z = 0.6; cross2.rotation.z = -0.6;
        nope.scale.setScalar(spring(seg(t, 57.7, 58.1)) * (1 + Math.sin(t * 8) * 0.04));
        book2.scale.setScalar(spring(seg(t, 53.0, 53.6)));
        const mo = seg(t, 58.9, 59.5);
        book2.visible = mo < 1;
        bond2.visible = mo > 0;
        bond2.scale.setScalar(spring(mo));
        bond2.rotation.z = Math.sin(t * 2) * 0.06;
        const ju = seg(t, 60.1, 60.6);
        jeep2.visible = ju > 0;
        jeep2.scale.setScalar(spring(ju));
        jeep2.position.x = 0.4 + Math.sin(t * 3) * 0.1;
        chal.scale.setScalar(spring(seg(t, 52.7, 53.2)));
    });
  }

  // ——— S6 schools join in ———
  beginScene();
  {
    bg('cream');
    const school6 = plane(painterTex(drawSchool, 640, 560), 3.6, 3.1, 0, 1.9, MID_Z);
    add(school6, midLayer);
    const jar = plane(painterTex(drawJar, 480, 640), 2.2, 2.9, 0, -1.0, MAIN_Z);
    add(jar);
    const kidA = makeKid(2.0, 2.6, -1.9, -1.6, MAIN_Z + 0.4);
    const kidB = makeKid(2.0, 2.6, 1.9, -1.6, MAIN_Z + 0.4);
    add(kidA); add(kidB);
    const teacher6 = makeTeacher(-0.0, 0.0);
    teacher6.visible = false;
    const together = label('POOLS TOGETHER!', {size: 116, worldW: 4.2, worldH: 1.0, color: C.navy, bg: C.leaf, bgStroke: true});
    together.position.set(0, 3.6, MAIN_Z + 0.8);
    add(together);
    const pennies = [];
    for (let i = 0; i < 7; i++) {
      const p = plane(painterTex(drawQuarter, 320, 320, {tint: '#e7c46a', label: '1¢'}),
        0.5, 0.5, -2.6 + i * 0.15, 3.0, MAIN_Z + 0.9, {p: 1.1});
      pennies.push(p); add(p);
    }
    endScene(t => {
      school6.position.y = 1.9 + Math.sin(t * 1.4) * 0.06;
      const ju = seg(t, 62.0, 62.6);
      jar.scale.setScalar(spring(ju));
      kidA.visible = kidB.visible = t > 62.4;
      if (kidA.visible) {
        const hf = seg(t, 65.4, 65.9);
        kidA.scale.setScalar(spring(seg(t, 62.4, 63.0)));
        kidB.scale.setScalar(spring(seg(t, 62.7, 63.3)));
        kidMood(kidA, 'happy'); kidMood(kidB, 'happy');
        // high-five lean
        kidA.rotation.z = -0.12 * hf;
        kidB.rotation.z = 0.12 * hf;
        kidA.position.y = -1.6 + Math.abs(Math.sin(t * 6)) * 0.14 * hf;
        kidB.position.y = -1.6 + Math.abs(Math.sin(t * 6 + 0.4)) * 0.14 * hf;
      }
      pennies.forEach((p, i) => {
        const t0 = 63.2 + i * 0.42;
        const fall = seg(t, t0, t0 + 0.6);
        p.visible = fall > 0 && fall < 1;
        if (p.visible) {
          p.position.x = -0.1 + (i % 3) * 0.1;
          p.position.y = 3.0 - ease(fall) * 3.4;
          p.rotation.z = fall * 6;
        }
      });
      together.scale.setScalar(spring(seg(t, 66.2, 66.7)) * (1 + Math.sin(t * 7) * 0.04));
    });
  }

  // ——— S7 ninety thousand jeeps ———
  beginScene();
  {
    bg('sky');
    const road = plane(texFrom(bgCanvas('dots')), 7.2, 3.4, 0, -3.0, BG_Z + 0.4, {p: 0.4});
    road.material.color.set('#7a6248');
    add(road, midLayer);
    const sun = plane(painterTex(drawSparkle, 256, 256, '#ffe27a'), 2.2, 2.2, 2.1, 3.4, MID_Z);
    add(sun, midLayer);
    const bigNum = label('90,000 JEEPS!', {size: 150, worldW: 5.0, worldH: 1.3, color: C.navy, bg: C.gold, bgStroke: true});
    bigNum.position.set(0, 3.5, MAIN_Z + 0.9);
    add(bigNum);
    const jeeps = [];
    for (let i = 0; i < 5; i++) {
      const j = plane(painterTex(drawJeep, 640, 420), 3.3, 2.15, 0, -2.0, MAIN_Z + (i % 2) * 0.5, {p: 1 + (i % 2) * 0.2});
      jeeps.push(j); add(j);
    }
    const honks = ['HONK!', 'BEEP!', 'TOOT!'].map((s, i) => {
      const h = label(s, {size: 96, worldW: 1.9, worldH: 0.8, color: C.white, bg: C.red, bgStroke: true});
      h.position.set(-1.5 + i * 1.5, 1.6 + (i % 2) * 0.7, MAIN_Z + 1);
      add(h);
      return h;
    });
    const card = plane(painterTex(drawCard, 480, 640), 1.8, 2.4, 1.6, 0.4, MAIN_Z + 1.1);
    add(card);
    const fleet = label('A WHOLE JEEP FLEET!', {size: 108, worldW: 4.4, worldH: 0.95, color: C.navy, bg: C.cream, bgStroke: true});
    fleet.position.set(0, -3.6, MAIN_Z + 0.9);
    add(fleet);
    endScene(t => {
      bigNum.scale.setScalar(spring(seg(t, 69.9, 70.4)) * (1 + Math.sin(t * 8) * 0.03));
      jeeps.forEach((j, i) => {
        const speed = 1.5 + (i % 3) * 0.35;
        const span = 8.4;
        let x = ((t - 69.7) * speed + i * 1.85) % span;
        j.position.x = -span / 2 + x;
        j.position.y = -2.3 + (i % 2) * 0.75 + Math.abs(Math.sin(t * 9 + i)) * 0.07;
        j.scale.x = 1;
        j.visible = t > 70.0 + i * 0.18;
        if (j.visible) j.scale.setScalar(0.85 + (i % 2) * 0.15);
      });
      honks.forEach((h, i) => {
        const blink = (Math.sin(t * 5 + i * 2.1) > 0.55) && t > 72.5 && t < 80.5;
        h.visible = blink;
        h.scale.setScalar(blink ? spring(seg(t, 72.5, 72.7)) : 0.001);
      });
      const cu = seg(t, 79.4, 79.9) * (1 - seg(t, 81.6, 82.0));
      card.visible = cu > 0;
      if (card.visible) {
        const flip = seg(t, 79.4, 80.1);
        card.scale.x = Math.abs(Math.cos(flip * Math.PI)) * 1.8 + 0.001;
        card.scale.y = 2.4;
        card.position.x = 1.6 - ease(seg(t, 79.4, 80.4)) * 1.2;
        card.rotation.z = Math.sin(t * 3) * 0.08;
      }
      fleet.scale.setScalar(spring(seg(t, 81.0, 81.5)));
    });
  }

  // ——— S8 the bigger number: report for Truman ———
  beginScene();
  {
    bg('dusk');
    const official = plane(painterTex(drawOfficial, 560, 760), 2.6, 3.5, -1.6, -0.4, MAIN_Z);
    add(official);
    const report = plane(painterTex(drawReport, 560, 760), 2.2, 3.0, 1.7, 0.6, MAIN_Z);
    add(report);
    const odo = label('$0', {size: 128, worldW: 4.8, worldH: 1.1, color: C.leaf, bg: C.navy});
    odo.position.set(0.2, -3.0, MAIN_Z + 0.9);
    add(odo);
    const forChip = label('FOR PRESIDENT TRUMAN · 1945', {size: 92, worldW: 4.6, worldH: 0.9, color: C.navy, bg: C.gold});
    forChip.position.set(0, 3.6, MAIN_Z + 0.8);
    add(forChip);
    const pile = [];
    const pileTex = [[drawShip, 2.2, 1.4, -0.9], [drawPlane, 2.0, 1.1, 0.9], [drawTank, 1.9, 1.2, 0.0]];
    for (const [fn, pw, ph, px] of pileTex) {
      const m = plane(painterTex(fn, 640, 420), pw, ph, px, -1.4, MAIN_Z + 0.7);
      pile.push(m); add(m);
    }
    endScene(t => {
      official.scale.setScalar(spring(seg(t, 82.3, 82.9)));
      official.position.y = -0.4 + Math.sin(t * 1.7) * 0.05;
      report.scale.setScalar(spring(seg(t, 83.4, 84.0)));
      report.rotation.z = Math.sin(t * 1.9) * 0.05;
      const roll = seg(t, 86.6, 90.9);
      const val = Math.round(715_000_000 * roll);
      odo.userData.setText('$' + val.toLocaleString('en-US'), {color: roll > 0.99 ? C.gold : C.leaf});
      odo.scale.setScalar(spring(seg(t, 86.4, 86.9)) * (1 + (roll > 0.99 ? Math.sin(t * 9) * 0.05 : 0)));
      forChip.visible = t < 94.6;
      pile.forEach((m, i) => {
        const u = seg(t, 93.2 + i * 0.35, 93.7 + i * 0.35);
        m.visible = u > 0;
        m.scale.setScalar(spring(u));
        m.position.y = -1.4 + Math.sin(t * 2 + i) * 0.07;
      });
    });
  }

  // ——— S9 millions add up ———
  beginScene();
  {
    bg('rays');
    const pileBig = plane(painterTex(drawMoneyPile, 720, 560), 5.2, 4.0, 0, -1.2, MAIN_Z);
    add(pileBig);
    const chip9 = label('MILLIONS ADD UP!', {size: 132, worldW: 4.6, worldH: 1.15, color: C.navy, bg: C.leaf, bgStroke: true});
    chip9.position.set(0, 3.3, MAIN_Z + 0.9);
    add(chip9);
    const rain = [];
    for (let i = 0; i < 6; i++) {
      const c = plane(painterTex(drawQuarter, 320, 320), 0.62, 0.62, 0, 4, MAIN_Z + 1, {p: 1.15});
      rain.push(c); add(c);
    }
    endScene(t => {
      const gu = seg(t, 95.6, 97.2);
      pileBig.scale.set(spring(gu), spring(gu) * (1 + Math.max(0, Math.sin(t * 3)) * 0.04), 1);
      pileBig.position.y = -1.2 + (1 - spring(gu)) * -1.4;
      chip9.scale.setScalar(spring(seg(t, 96.2, 96.7)));
      rain.forEach((c, i) => {
        const t0 = 96.0 + i * 0.5;
        const fall = seg(t, t0, t0 + 1.1);
        c.visible = fall > 0 && fall < 1;
        if (c.visible) {
          c.position.x = -2.2 + i * 0.85;
          c.position.y = 4.4 - ease(fall) * 5.4;
          c.rotation.z = fall * 7;
        }
      });
      const squash = seg(t, 100.6, 101.2);
      if (squash > 0) pileBig.scale.y *= 1 - 0.1 * Math.sin(squash * Math.PI);
    });
  }

  // ——— S10 showdown: quarter vs candy ———
  beginScene();
  {
    bg('pink');
    const candyG = plane(painterTex(drawCandy, 384, 384, 'wrap'), 2.6, 2.6, -2.2, 0.3, MAIN_Z);
    add(candyG);
    const quarterG = plane(painterTex(drawQuarter, 320, 320), 2.4, 2.4, 2.2, 0.3, MAIN_Z + 0.5);
    add(quarterG);
    const vs = label('VS', {size: 170, worldW: 1.7, worldH: 1.4, color: C.white, bg: C.red, bgStroke: true});
    vs.position.set(0, 1.9, MAIN_Z + 1);
    add(vs);
    const impact = plane(painterTex(drawSparkle, 256, 256, C.gold), 3.6, 3.6, 0, 0.3, MAIN_Z + 1.2);
    add(impact);
    endScene(t => {
      const lunge = seg(t, 101.6, 102.4);
      const hit = seg(t, 102.4, 102.6);
      const fly = seg(t, 102.6, 103.4);
      candyG.visible = fly < 1;
      candyG.position.x = -2.2 + ease(lunge) * 1.8 + ease(fly) * 5.5;
      candyG.position.y = 0.3 + ease(fly) * 1.4;
      candyG.rotation.z = -ease(lunge) * 0.4 + ease(fly) * 7;
      quarterG.position.x = 2.2 - ease(seg(t, 102.3, 102.55)) * 1.8 + ease(seg(t, 103.0, 103.6)) * 0.6;
      quarterG.rotation.z = Math.sin(t * 6) * 0.12;
      quarterG.scale.setScalar(1 + (hit > 0 && hit < 1 ? Math.sin(hit * Math.PI) * 0.25 : 0));
      vs.scale.setScalar(spring(seg(t, 101.5, 101.9)));
      const iu = seg(t, 102.45, 102.6) * (1 - seg(t, 103.1, 103.4));
      impact.visible = iu > 0;
      impact.scale.setScalar(0.3 + spring(iu) * 1.3);
      impact.rotation.z = t * 5;
    });
  }

  // ——— S11 a remarkable chapter ———
  beginScene();
  {
    bg('stars');
    const glow = plane(painterTex(drawSparkle, 256, 256, 'rgba(245,166,35,0.5)'), 7.5, 7.5, 0, 0.4, MID_Z, {opacity: 0.55});
    add(glow, midLayer);
    const book11 = plane(painterTex(drawBook, 560, 640), 3.7, 4.2, 0, -0.2, MAIN_Z);
    add(book11);
    const chip11 = label('A REMARKABLE CHAPTER', {size: 108, worldW: 4.6, worldH: 0.95, color: C.cream, bg: C.navy, bgStroke: true});
    chip11.position.set(0, 3.4, MAIN_Z + 0.9);
    add(chip11);
    const orbiters = [
      plane(painterTex(drawQuarter, 320, 320), 0.8, 0.8, 0, 0, MAIN_Z + 1),
      plane(painterTex(drawStamp, 320, 320), 0.8, 0.8, 0, 0, MAIN_Z + 1),
      plane(painterTex(drawJeep, 640, 420), 1.3, 0.85, 0, 0, MAIN_Z + 1),
    ];
    orbiters.forEach(o => add(o));
    endScene(t => {
      const u = seg(t, 104.7, 105.3);
      book11.scale.setScalar(spring(u));
      book11.rotation.z = Math.sin(t * 1.6) * 0.05;
      book11.position.y = -0.2 + Math.sin(t * 1.3) * 0.1;
      glow.visible = u > 0;
      glow.scale.setScalar(0.6 + spring(u) * 0.5);
      glow.rotation.z = t * 0.4;
      chip11.scale.setScalar(spring(seg(t, 105.0, 105.5)));
      orbiters.forEach((o, i) => {
        const a = t * 1.5 + (i * Math.PI * 2) / 3;
        const r = 2.6;
        o.position.set(Math.cos(a) * r, 0.2 + Math.sin(a) * r * 0.55, MAIN_Z + 1);
        o.visible = u > 0;
        o.scale.setScalar(spring(u) * (0.9 + 0.1 * Math.sin(t * 3 + i)));
        o.rotation.z = Math.sin(t * 2 + i) * 0.2;
      });
    });
  }

  // ——— S12 outro: logo + sign-off ———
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
    const logo = plane(logoTex, 4.2, 4.2, 0, 0.7, MAIN_Z + 0.6);
    add(logo);
    const sign = label('THIS IS ANIMATIONJSX!', {size: 118, worldW: 5.0, worldH: 1.05, color: C.navy, bg: C.cream, bgStroke: true});
    sign.position.set(0, -2.4, MAIN_Z + 0.9);
    add(sign);
    const sparks = [0, 1, 2, 3, 4].map(i =>
      plane(painterTex(drawSparkle, 256, 256, i % 2 ? C.gold : C.leaf), 0.9, 0.9, 0, 0, MAIN_Z + 1.2));
    sparks.forEach(s => add(s));
    endScene(t => {
      const u = seg(t, 110.5, 111.1);
      logo.scale.setScalar(spring(u));
      logo.rotation.z = Math.sin(t * 1.8) * 0.04;
      logo.position.y = 0.7 + Math.sin(t * 2.2) * 0.1;
      sign.scale.setScalar(spring(seg(t, 110.8, 111.3)));
      sparks.forEach((s, i) => {
        const a = t * 2.2 + (i * Math.PI * 2) / 5;
        s.visible = u > 0;
        s.position.set(Math.cos(a) * 2.9, 0.7 + Math.sin(a) * 2.2, MAIN_Z + 1.2);
        s.scale.setScalar(spring(u) * (0.6 + 0.4 * Math.abs(Math.sin(t * 4 + i))));
        s.rotation.z = t * 3 + i;
      });
    });
  }

  return finishWorld({root, scenes, layers, bgLayer, midLayer, mainLayer, fgLayer, ...opts});
}

function makeTeacher(x, y) {
  const tex = painterTex(drawTeacher, 512, 640);
  const s = plane(tex, 2.4, 3.0, x, y, 0.3, {p: 1});
  s.visible = false;
  return s;
}

function uu0(v) { return v; }

function finishWorld(ctx) {
  const {root, scenes, layers} = ctx;

  // Transition swipe quad (screen space)
  const wipeMat = new THREE.MeshBasicMaterial({color: C.cream, transparent: true, opacity: 0, depthTest: false});
  const wipe = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wipeMat);
  wipe.position.z = 8; wipe.renderOrder = 999; wipe.visible = false;
  root.add(wipe);

  // Scene visibility + wipes
  const bounds = scenes.map((_, i) => (i === 0 ? 0 : 0));
  const sceneStarts = [];
  {
    // from CHAPTERS via T mapping order of scenes pushed
    const starts = [0, 13.1, 25.3, 31.0, 41.0, 52.5, 61.4, 69.7, 82.1, 95.4, 101.3, 104.5, 110.45];
    for (let i = 0; i < scenes.length; i++) sceneStarts.push(starts[i]);
  }

  let active = -1;
  const stats = {
    meshes: 0, scenes: scenes.length, duration: DURATION, parallaxLayers: layers.length,
  };

  const camera = new THREE.OrthographicCamera(
    -FRUSTUM_H * ASPECT / 2, FRUSTUM_H * ASPECT / 2, FRUSTUM_H / 2, -FRUSTUM_H / 2, 0.1, 100);
  camera.position.set(0, 0, 20);

  function update(state, cam) {
    const t = state.t;
    // camera rig
    const c = cam || camera;
    c.position.x = state.eye[0];
    c.position.y = state.eye[1];
    c.zoom = state.zoom;
    c.rotation.z = state.roll || 0;
    c.updateProjectionMatrix();
    // parallax shifts
    for (const layer of layers) {
      const p = layer.userData.p;
      layer.position.x = state.eye[0] * (1 - p);
      layer.position.y = state.eye[1] * (1 - p);
    }
    // active scene
    const idx = Math.min(scenes.length - 1, state.scene);
    if (idx !== active) {
      for (let i = 0; i < scenes.length; i++) {
        for (const m of scenes[i].meshes) m.visible = i === idx;
      }
      active = idx;
      for (const m of scenes[idx].meshes) m.visible = true;
    }
    scenes[idx].update(t, state.u, state);
    // wipe over the boundary
    const start = sceneStarts[idx];
    const wu = idx === 0 ? 1 : seg(t, start - 0.22, start + 0.3);
    if (idx > 0 && wu < 1 && wu > 0) {
      wipe.visible = true;
      wipeMat.opacity = wu < 0.45 ? 1 : 1;
      const W = FRUSTUM_H * ASPECT + 2;
      wipe.scale.set(W, FRUSTUM_H + 1, 1);
      const slide = wu < 0.45
        ? -W + ease(wu / 0.45) * W
        : ease((wu - 0.45) / 0.55) * W;
      wipe.position.x = slide + (state.eye[0] || 0) * 0.0;
      wipeMat.color.set(idx % 2 ? C.cream : C.gold);
    } else {
      wipe.visible = false;
    }
    stats.meshes = 0;
    root.traverse(o => { if (o.isMesh && o.visible) stats.meshes++; });
  }

  return {
    root, camera, update, stats, scenes,
    staticRoots: [root],
  };
}
