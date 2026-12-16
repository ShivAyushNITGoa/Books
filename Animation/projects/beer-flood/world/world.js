// beer-flood — stylised 3D Victorian London: street set (hook, flood,
// party, damage, callback), brewery vat hall (hoop snap, burst, chain),
// dream / newspaper / suspicious-barrel vignettes. Every animated value is
// a pure function of t (setT is order-independent by construction).

import * as THREE from '../../../engine/vendor/three.module.js';
import { T, DURATION, sceneAt } from '../direction/timing.js';
import * as A from './art.js';

const between = (t, a, b) => t >= a && t < b;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const smooth = (u) => u * u * (3 - 2 * u);
const lerp = (a, b, u) => a + (b - a) * u;

// scene indices (must match direction/timing.js SCENE_NAMES order)
const S = {
  street: 0, doorman: 1, waveFar: 2, waveRush: 3,
  dream: 4, volcano: 5, nightmare: 6, year1814: 7,
  brewery: 8, brewSign: 9,
  vatHall: 10, vatGauge: 11, business: 12, ledger: 13,
  struck: 14, hoopClose: 15, snap: 16, leak: 17,
  burst: 18, smash: 19, chain: 20, cascade: 21,
  flood: 22, floodRush: 23,
  door: 24, tsunami: 25,
  hood: 26, damage: 27, surprise: 28,
  party: 29, notParty: 30,
  serious: 31, toll: 32, destruction: 33,
  crews: 34, mud: 35,
  press: 36, headline: 37,
  strange: 38, mapGB: 39,
  callback: 40, pubSign: 41, plaque: 42,
  teacup2: 43, seconds: 44,
};

const STREET_SCENES = new Set([0, 1, 2, 3, 6, 7, 8, 9, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 40, 41, 42, 43, 44]);
const BREWERY_SCENES = new Set([10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]);
const DREAM_SCENES = new Set([4, 5]);
const NEWS_SCENES = new Set([36, 37]);
const STRANGE_SCENES = new Set([38, 39]);
// which street-set scenes carry the wave / flood water
const WAVE_SCENES = new Set([0, 1, 2, 3, 6, 22, 23, 24, 25, 26, 40, 44]);
const FLOOD_SCENES = new Set([22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35]);
const FLOOD_MOOD = new Set([22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 34, 35]); // door-man worried
const WALK_SCENES = new Set([0, 1, 40, 41, 42]);

export async function createWorld() {
  const root = new THREE.Group();
  const scene = new THREE.Scene();
  scene.add(root);
  scene.fog = new THREE.Fog(0xbcc7cf, 46, 130);

  // ---------- lights ----------
  const hemi = new THREE.HemisphereLight(0xcfe0ee, 0x4a3c2c, 0.75);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1dd, 1.05);
  sun.position.set(-6, 12, 6);
  scene.add(sun);
  const dreamLight = new THREE.PointLight(0xffd27a, 0, 18);
  dreamLight.position.set(100, 4.2, 2.5);
  scene.add(dreamLight);
  const brewLight = new THREE.PointLight(0xffd9a0, 0, 30);
  brewLight.position.set(200, 7.5, 2);
  scene.add(brewLight);
  const lampLight = new THREE.PointLight(0xffcf7a, 0, 12);
  const newsLight = new THREE.PointLight(0xfff3dd, 0, 16);
  newsLight.position.set(300, 4.8, 3.4);
  // press-room key: newsLight is aimed at the paper stack; the press itself
  // sits ~3 m further in and read as near-black without its own source
  const pressLight = new THREE.PointLight(0xffe3bb, 0, 14);
  pressLight.position.set(304.4, 3.5, 2.3);
  scene.add(pressLight);
  lampLight.position.set(402, 3.4, -1);
  scene.add(lampLight);
  scene.add(newsLight);

  // ---------- shared materials / helpers ----------
  const M = {
    cobble: new THREE.MeshStandardMaterial({ map: A.cobbleTex(), roughness: 0.95 }),
    mud: new THREE.MeshStandardMaterial({ map: A.mudTex(), roughness: 1 }),
    wood: new THREE.MeshStandardMaterial({ map: A.woodTex(), roughness: 0.85 }),
    woodDark: new THREE.MeshStandardMaterial({ map: A.woodTex(true), roughness: 0.9 }),
    iron: new THREE.MeshStandardMaterial({ map: A.ironTex(), roughness: 0.5, metalness: 0.55 }),
    beer: new THREE.MeshStandardMaterial({ map: A.beerTex(), roughness: 0.35, color: 0xffc16a }),
    foam: new THREE.MeshStandardMaterial({ map: A.foamTex(), roughness: 0.8, color: 0xfdf6ea }),
    board: new THREE.MeshStandardMaterial({ map: A.boardTex(), roughness: 0.95 }),
    sky: new THREE.MeshBasicMaterial({ map: A.skyTex(), fog: false }),
    white: new THREE.MeshStandardMaterial({ color: 0xf3ecdd, roughness: 0.9 }),
    navy: new THREE.MeshStandardMaterial({ color: 0x17324e, roughness: 0.8 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xf2b138, roughness: 0.4, metalness: 0.3 }),
    red: new THREE.MeshStandardMaterial({ color: 0xe4572e, roughness: 0.7 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x23262e, roughness: 0.9 }),
    glass: new THREE.MeshStandardMaterial({ color: 0xcfe4ee, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.55 }),
  };
  const blobTex = A.blobTex();
  const faceMoods = {};
  for (const m of ['calm', 'shock', 'happy', 'worried', 'sideEye', 'monocle', 'determined']) {
    faceMoods[m] = new THREE.MeshBasicMaterial({ map: A.faceTex(m), transparent: true, fog: false });
  }

  function mesh(geo, mat, x = 0, y = 0, z = 0, parent = root) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }

  function blob(parent, x, z, sx = 1, sz = sx, y = 0.02) {
    const b = new THREE.Mesh(
      new THREE.PlaneGeometry(sx, sz),
      new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: false }),
    );
    b.rotation.x = -Math.PI / 2;
    b.position.set(x, y, z);
    parent.add(b);
    return b;
  }

  function box(parent, w, h, d, mat, x, y, z) {
    return mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent);
  }

  // stylised person: pale rounded head, bean torso, tubular limbs
  function person(parent, opts = {}) {
    const {
      x = 0, z = 0, rotY = 0, scale = 1, mood = 'calm',
      coat = 0x3f5673, trousers = 0x2c3038, hat = 'bowler', skin = 0xf2d5b8,
    } = opts;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    g.scale.setScalar(scale);
    parent.add(g);

    const coatMat = new THREE.MeshStandardMaterial({ color: coat, roughness: 0.9 });
    const trouMat = new THREE.MeshStandardMaterial({ color: trousers, roughness: 0.95 });
    const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.85 });

    // legs + shoes
    for (const s of [-1, 1]) {
      const leg = mesh(new THREE.CapsuleGeometry(0.09, 0.5, 3, 8), trouMat, s * 0.12, 0.42, 0, g);
      leg.name = 'leg';
      box(g, 0.16, 0.08, 0.26, M.dark, s * 0.12, 0.05, 0.05);
    }
    // torso (bean)
    const torso = mesh(new THREE.CapsuleGeometry(0.26, 0.42, 4, 12), coatMat, 0, 1.02, 0, g);
    torso.scale.set(1, 1, 0.82);
    // arms
    const arms = [];
    for (const s of [-1, 1]) {
      const arm = mesh(new THREE.CapsuleGeometry(0.075, 0.44, 3, 8), coatMat, s * 0.32, 1.16, 0, g);
      arm.rotation.z = s * 0.5;
      arm.name = 'arm';
      arms.push(arm);
      mesh(new THREE.SphereGeometry(0.085, 10, 8), skinMat, s * 0.44, 0.9, 0, g);
    }
    // head + face
    const head = mesh(new THREE.SphereGeometry(0.27, 18, 14), skinMat, 0, 1.62, 0, g);
    head.scale.set(1, 1.06, 0.96);
    const faceMat = faceMoods[mood].clone();
    const face = mesh(new THREE.PlaneGeometry(0.4, 0.4), faceMat, 0, 1.62, 0.253, g);
    face.name = 'face';
    // hat
    if (hat === 'bowler') {
      const hm = new THREE.MeshStandardMaterial({ color: 0x1d1f26, roughness: 0.85 });
      const dome = mesh(new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), hm, 0, 1.8, 0, g);
      dome.scale.y = 0.72;
      mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 16), hm, 0, 1.79, 0, g);
    } else if (hat === 'cap') {
      const hm = new THREE.MeshStandardMaterial({ color: 0x6d5640, roughness: 0.9 });
      const dome = mesh(new THREE.SphereGeometry(0.25, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), hm, 0, 1.78, 0, g);
      dome.scale.y = 0.6;
      box(g, 0.3, 0.03, 0.18, hm, 0, 1.78, 0.24);
    } else if (hat === 'bonnet') {
      const hm = new THREE.MeshStandardMaterial({ color: 0xa4453f, roughness: 0.9 });
      const dome = mesh(new THREE.SphereGeometry(0.27, 14, 10, 0, Math.PI * 2, 0, Math.PI / 1.9), hm, 0, 1.76, -0.03, g);
      dome.scale.set(1.05, 0.85, 1.05);
    }

    const api = {
      group: g,
      setMood(m) { face.material = faceMoods[m]; },
      arms,
      face,
    };
    g.userData.person = api;
    return api;
  }

  // ============================================================
  // STREET SET  (origin)
  // ============================================================
  const street = new THREE.Group();
  root.add(street);

  // ground + sky
  const ground = mesh(new THREE.PlaneGeometry(17, 50), M.cobble, 0, 0, -11, street);
  ground.rotation.x = -Math.PI / 2;
  const sky = mesh(new THREE.PlaneGeometry(80, 46), M.sky, 0, 13, -35, street);
  // distant haze strip
  const haze = mesh(new THREE.PlaneGeometry(80, 10),
    new THREE.MeshBasicMaterial({ color: 0xc9d2d8, fog: false, transparent: true, opacity: 0.55 }),
    0, 4, -34.6, street);

  const brickMats = [
    new THREE.MeshStandardMaterial({ map: A.brickTex('#8a4a3a', '#c9b9a4', 7), roughness: 0.95 }),
    new THREE.MeshStandardMaterial({ map: A.brickTex('#9c7b4f', '#cbbfa6', 12), roughness: 0.95 }),
    new THREE.MeshStandardMaterial({ map: A.brickTex('#6d6257', '#b7ac9a', 19), roughness: 0.95 }),
    new THREE.MeshStandardMaterial({ map: A.brickTex('#7a5b46', '#c4b7a2', 26), roughness: 0.95 }),
  ];
  const winLit = new THREE.MeshStandardMaterial({ map: A.windowTex(true), roughness: 0.6, emissive: 0x6a4a16, emissiveIntensity: 0.55 });
  const winDark = new THREE.MeshStandardMaterial({ map: A.windowTex(false), roughness: 0.7 });
  const doorMats = ['#5e3b26', '#37503b', '#6b3b3b'].map((c) =>
    new THREE.MeshStandardMaterial({ map: A.doorTex(c), roughness: 0.85 }));

  function facadeRow(side) {
    // side: -1 left, +1 right; pub occupies right z in [0.2, 5]
    const x = side * 5.4;
    const units = side < 0
      ? [{ z0: -30, z1: -23, h: 7.4 }, { z0: -23, z1: -16, h: 8.6 }, { z0: -16, z1: -9.5, h: 7.0 }, { z0: -9.5, z1: -3, h: 8.2 }, { z0: -3, z1: 4, h: 7.6 }]
      : [{ z0: -30, z1: -23, h: 8.2 }, { z0: -23, z1: -16, h: 7.2 }, { z0: -16, z1: -9.5, h: 8.8 }, { z0: -9.5, z1: -1, h: 7.4 }];
    units.forEach((u, i) => {
      const w = u.z1 - u.z0;
      const cz = (u.z0 + u.z1) / 2;
      const b = box(street, 2.2, u.h, w, brickMats[(i + (side > 0 ? 1 : 0)) % 4], x + side * 1.1, u.h / 2, cz);
      b.name = 'facade';
      // cornice + roof
      box(street, 2.5, 0.28, w + 0.2, M.dark, x + side * 1.1, u.h + 0.14, cz);
      box(street, 1.4, 0.9, 1.2, brickMats[(i + 2) % 4], x + side * 1.1, u.h + 0.6, cz - w * 0.2);
      // windows: 2 rows
      const cols = Math.max(2, Math.floor(w / 2.4));
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < cols; c++) {
          const wz = u.z0 + (w / cols) * (c + 0.5);
          const wy = 2.2 + r * 2.6;
          const lit = ((i * 7 + c * 3 + r * 5 + (side > 0 ? 2 : 0)) % 4) !== 0;
          const win = mesh(new THREE.PlaneGeometry(0.9, 1.35), lit ? winLit : winDark,
            x - side * 0.02, wy, wz, street);
          win.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
          win.name = 'window';
        }
      }
      // ground door on some units
      if (i % 2 === 0 && !(side > 0)) {
        const d = mesh(new THREE.PlaneGeometry(1.1, 2.2), doorMats[i % 3], x - side * 0.03, 1.1, cz, street);
        d.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      }
    });
  }
  facadeRow(-1);
  facadeRow(1);

  // ---- pub (right side, z 0..5) ----
  const pub = new THREE.Group();
  street.add(pub);
  const pubBody = box(pub, 2.4, 7.0, 5.6, brickMats[0], 6.6, 3.5, 2.6);
  box(pub, 2.7, 0.3, 5.8, M.dark, 6.6, 7.1, 2.6);
  // pub windows (lit) + door
  for (const wz of [1.0, 3.9]) {
    const win = mesh(new THREE.PlaneGeometry(1.1, 1.6), winLit, 5.38, 2.6, wz, pub);
    win.rotation.y = -Math.PI / 2;
    const win2 = mesh(new THREE.PlaneGeometry(1.1, 1.4), winLit, 5.38, 5.0, wz, pub);
    win2.rotation.y = -Math.PI / 2;
  }
  const pubDoor = mesh(new THREE.PlaneGeometry(1.2, 2.4), doorMats[0], 5.37, 1.2, 2.4, pub);
  pubDoor.rotation.y = -Math.PI / 2;
  // door frame
  box(pub, 0.18, 2.6, 1.5, M.woodDark, 5.32, 1.3, 2.4);
  // hanging pub sign
  const signArm = box(pub, 0.1, 0.1, 1.4, M.dark, 5.2, 5.9, 0.4);
  const signMat = new THREE.MeshStandardMaterial({ map: A.pubSignTex(), roughness: 0.8, side: THREE.DoubleSide });
  const pubSign = mesh(new THREE.PlaneGeometry(2.0, 0.66), signMat, 5.1, 5.4, -0.4, pub);
  pubSign.rotation.y = -Math.PI / 2;
  // barrels by the pub door
  for (const [bx, bz, bs] of [[4.6, 4.4, 1], [4.75, 5.0, 0.85]]) {
    const bar = mesh(new THREE.CylinderGeometry(0.42 * bs, 0.46 * bs, 1.0 * bs, 14), M.wood, bx, 0.5 * bs, bz, street);
    for (const hy of [0.2, 0.8]) {
      const hp = mesh(new THREE.TorusGeometry(0.45 * bs, 0.03, 6, 18), M.iron, bx, hy * bs, bz, street);
      hp.rotation.x = Math.PI / 2;
    }
    blob(street, bx, bz, 1.3 * bs, 1.0 * bs);
  }

  // ---- brewery facade (far end) ----
  const brew = new THREE.Group();
  street.add(brew);
  box(brew, 15, 10.5, 3, brickMats[1], 0, 5.25, -31.5);
  box(brew, 15.6, 0.4, 3.4, M.dark, 0, 10.7, -31.5);
  // arched door (dark opening + open doors)
  const arch = mesh(new THREE.PlaneGeometry(3.4, 4.6), new THREE.MeshBasicMaterial({ color: 0x17130f, fog: false }), 0, 2.3, -29.98, brew);
  box(brew, 1.7, 4.4, 0.16, M.woodDark, -1.9, 2.2, -29.9).rotation.y = 0.7;
  box(brew, 1.7, 4.4, 0.16, M.woodDark, 1.9, 2.2, -29.9).rotation.y = -0.7;
  // brewery sign
  const bsign = mesh(new THREE.PlaneGeometry(7.2, 1.7),
    new THREE.MeshStandardMaterial({ map: A.signTex('MEUX & CO', { bg: '#12253b', fg: '#f2b138', sub: 'BREWERY · EST 1780' }), roughness: 0.8 }),
    0, 7.6, -29.96, brew);
  // side windows on brewery
  for (const wx of [-5, 5]) {
    const w = mesh(new THREE.PlaneGeometry(1.6, 2.2), winDark, wx, 5.6, -29.96, brew);
  }
  // cobble apron in front of brewery
  const apron = mesh(new THREE.PlaneGeometry(10, 6), M.cobble, 0, 0.012, -27, street);
  apron.rotation.x = -Math.PI / 2;

  // ---- lamp posts ----
  for (const lz of [-7, -17]) {
    const g = new THREE.Group();
    street.add(g);
    mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8), M.dark, -4.0, 1.7, lz, g);
    box(g, 0.34, 0.4, 0.34, M.dark, -4.0, 3.5, lz);
    const glow = mesh(new THREE.SphereGeometry(0.13, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xffe6a8, emissive: 0xffc766, emissiveIntensity: 0.9, fog: false }),
      -4.0, 3.5, lz, g);
  }

  // ---- door-man with teacup ----
  const doorMan = person(street, { x: 4.1, z: 2.3, rotY: -Math.PI / 2 + 0.35, coat: 0x54687f, mood: 'calm', hat: 'bowler' });
  const teacup = new THREE.Group();
  doorMan.group.add(teacup);
  const cupMat = new THREE.MeshStandardMaterial({ color: 0xf5efe2, roughness: 0.4 });
  mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.09, 12), cupMat, 0.44, 0.98, 0.1, teacup);
  mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12), cupMat, 0.5, 0.98, 0.1, teacup).rotation.y = Math.PI / 2;
  blob(street, 4.1, 2.3, 1.1, 0.8);

  // ---- fleeing residents (hood) ----
  const runner = person(street, { x: 0.9, z: -14, rotY: 0.2, coat: 0x8a5b3f, mood: 'worried', hat: 'bonnet', scale: 0.98 });
  const basket = mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.16, 10), M.wood, 0, 1.98, 0, runner.group);
  const winRes1 = person(street, { x: 4.35, z: -4.2, rotY: -Math.PI / 2, coat: 0x74465c, mood: 'worried', hat: null, scale: 0.9 });
  winRes1.group.position.y = 3.6; // at the window
  const winRes2 = person(street, { x: -4.35, z: -12.5, rotY: Math.PI / 2, coat: 0x48614f, mood: 'shock', hat: null, scale: 0.9 });
  winRes2.group.position.y = 3.4;

  // ---- party dressing (bunting + balloons + hats + dancer) ----
  const party = new THREE.Group();
  street.add(party);
  const buntCols = A.buntingColors();
  for (const [li, lz] of [-2.5, -5.5, -8.5].entries()) {
    const n = 13;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const fx = lerp(-4.4, 4.4, u);
      const fy = 4.6 - Math.sin(Math.PI * u) * 0.9;
      const flag = mesh(new THREE.ConeGeometry(0.16, 0.4, 3),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(buntCols[(i + li) % buntCols.length]), roughness: 0.85 }),
        fx, fy - 0.2, lz, party);
      flag.rotation.x = Math.PI;
    }
    // rope
    const rope = mesh(new THREE.CylinderGeometry(0.015, 0.015, 9.0, 5),
      new THREE.MeshStandardMaterial({ color: 0x8a7a5c, roughness: 1 }), 0, 4.45, lz, party);
    rope.rotation.z = Math.PI / 2;
  }
  const balloons = [];
  for (const [bx, bz, bc] of [[4.4, 0.6, 0xe4572e], [4.6, 1.2, 0xf2b138], [-4.2, -4, 0x3f78a8]]) {
    const b = mesh(new THREE.SphereGeometry(0.32, 14, 12),
      new THREE.MeshStandardMaterial({ color: bc, roughness: 0.35 }), bx, 3.1, bz, party);
    balloons.push(b);
    mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.4, 4), M.white, bx, 2.2, bz, party);
  }
  // party hats on a crate + dancing guest
  box(party, 0.8, 0.5, 0.8, M.woodDark, -1.4, 0.25, -3);
  for (let i = 0; i < 3; i++) {
    const hat = mesh(new THREE.ConeGeometry(0.16, 0.42, 10),
      new THREE.MeshStandardMaterial({ color: new THREE.Color(buntCols[i]), roughness: 0.7 }),
      -1.6 + i * 0.24, 0.7, -3, party);
  }
  const dancer = person(party, { x: 0.4, z: -5.5, rotY: 0, coat: 0xb5563f, mood: 'happy', hat: 'cap' });

  // ---- damage dressing (serious + aftermath) ----
  const damage = new THREE.Group();
  street.add(damage);
  // boarded pub windows
  for (const wz of [1.0, 3.9]) {
    const bd = mesh(new THREE.PlaneGeometry(1.3, 1.75), M.board, 5.34, 2.6, wz, damage);
    bd.rotation.y = -Math.PI / 2;
    bd.rotation.z = 0.12;
  }
  // broken left window (dark + shards)
  const broken = mesh(new THREE.PlaneGeometry(1.0, 1.4), winDark, -4.36, 2.4, -6.2, damage);
  broken.rotation.y = Math.PI / 2;
  for (let i = 0; i < 3; i++) {
    const shard = mesh(new THREE.ConeGeometry(0.09, 0.4, 3), M.glass, -4.3, 2.9 - i * 0.4, -6.6 + i * 0.35, damage);
    shard.rotation.z = Math.PI + 0.4 * i;
  }
  // fallen pub sign on the cobbles
  const fallen = mesh(new THREE.PlaneGeometry(2.0, 0.66), signMat, 3.4, 0.04, 1.4, damage);
  fallen.rotation.x = -Math.PI / 2;
  fallen.rotation.z = 0.5;
  // waterline strips on both rows
  for (const [wx, side] of [[-4.38, -1], [4.38, 1]]) {
    for (const wz of [-20, -12, -4, 4]) {
      const wl = box(damage, 0.06, 0.5, 6.5, new THREE.MeshStandardMaterial({ color: 0x3a3128, roughness: 1 }), wx, 1.35, wz);
    }
  }
  // debris planks
  for (const [dx, dz, ry] of [[-1.8, -2.5, 0.6], [1.2, -7.5, -0.4], [-0.6, 3.5, 1.2]]) {
    const p = box(damage, 1.4, 0.08, 0.3, M.board, dx, 0.06, dz);
    p.rotation.y = ry;
  }
  // mud patches (aftermath)
  const mudPatches = new THREE.Group();
  damage.add(mudPatches);
  for (const [mx, mz, ms] of [[-2, -4, 3], [1.5, -9, 3.6], [0.5, 1, 2.6], [-1, -14, 3.2]]) {
    const mp = mesh(new THREE.PlaneGeometry(ms, ms * 0.7),
      new THREE.MeshStandardMaterial({ map: A.mudTex(), roughness: 1, transparent: true, opacity: 0.95 }), mx, 0.03, mz, mudPatches);
    mp.rotation.x = -Math.PI / 2;
    mp.rotation.z = mx;
  }
  // rescue cart + crew
  const cart = new THREE.Group();
  damage.add(cart);
  box(cart, 1.7, 0.6, 1.0, M.wood, 0, 0.7, 0);
  box(cart, 1.7, 0.5, 0.08, M.woodDark, 0, 1.2, -0.46);
  for (const s of [-1, 1]) {
    const wheel = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 14), M.dark, s * 0.6, 0.34, 0.52, cart);
    wheel.rotation.x = Math.PI / 2;
  }
  cart.position.set(-1.4, 0, -5.5);
  cart.rotation.y = 0.5;
  const crew1 = person(damage, { x: 0.6, z: -4.4, rotY: -0.7, coat: 0x3d4c5c, mood: 'determined', hat: 'cap' });
  const crew2 = person(damage, { x: 1.7, z: -5.8, rotY: 2.2, coat: 0x5c5140, mood: 'worried', hat: 'bowler' });
  for (const c of [crew1, crew2]) {
    const pail = mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.22, 10), M.iron, 0.42, 0.78, 0.14, c.group);
  }

  // ---- THE WAVE (pass-2: broad curling wall of beer, no face) ----
  const wave = new THREE.Group();
  street.add(wave);
  const waveBodyMat = new THREE.MeshStandardMaterial({
    map: A.beerTex(), color: 0xc97f28, roughness: 0.32, emissive: 0x3a2205, emissiveIntensity: 0.3,
  });
  // mass: overlapping lobes, wide and low like a breaking wall
  for (const [sx, sy, sz, r, wy] of [
    [0, 1.1, 0, 2.4, 0], [-2.3, 0.9, -0.4, 1.8, -0.1], [2.3, 0.9, -0.4, 1.8, -0.1],
    [0, 1.9, -0.8, 1.7, 0], [-1.2, 1.6, 0.3, 1.5, 0], [1.2, 1.6, 0.3, 1.5, 0],
  ]) {
    const s = mesh(new THREE.SphereGeometry(r, 16, 12), waveBodyMat, sx, wy + sy * 0.4, sz, wave);
    s.scale.set(1.3, 0.8, 1.0);
  }
  // crest curl (bigger arc, leaning toward camera)
  const crest = mesh(new THREE.TorusGeometry(2.1, 0.85, 10, 26, Math.PI * 1.2), waveBodyMat, 0, 2.3, 0.6, wave);
  crest.rotation.x = Math.PI / 2 + 0.55;
  crest.rotation.z = Math.PI * 0.9;
  // foam along the crest
  const foamBits = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 1.2 + Math.PI * 0.9;
    const fx = Math.cos(a) * 2.1;
    const fy = 2.3 + Math.sin(a) * 1.35;
    const f = mesh(new THREE.SphereGeometry(0.36 + (i % 3) * 0.1, 10, 8), M.foam, fx, fy, 0.6, wave);
    foamBits.push(f);
  }
  // leading foam row at the foot (breaks the silhouette so it never reads as a face)
  for (let i = 0; i < 10; i++) {
    const f = mesh(new THREE.SphereGeometry(0.24 + (i % 4) * 0.09, 10, 8), M.foam,
      -3.2 + i * 0.71, 0.42 + (i % 3) * 0.24, 1.4 + (i % 2) * 0.25, wave);
    foamBits.push(f);
  }
  // spray droplets
  const drops = [];
  for (let i = 0; i < 10; i++) {
    const d = mesh(new THREE.SphereGeometry(0.12, 8, 6), M.foam,
      -2.8 + (i % 5) * 1.4, 3.0 + (i % 3) * 0.55, 0.3 + (i % 2) * 0.8, wave);
    drops.push(d);
  }
  // debris riding the crest: barrel, crate, top hat
  const waveDebris = [];
  {
    const bar = mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.8, 12), M.wood, 1.9, 0.75, 1.6, wave);
    bar.rotation.z = 1.2;
    waveDebris.push(bar);
    const crate = box(wave, 0.6, 0.5, 0.55, M.woodDark, -2.1, 0.6, 1.7);
    crate.rotation.y = 0.6;
    waveDebris.push(crate);
    const hat = new THREE.Group();
    wave.add(hat);
    hat.position.set(0.3, 0.5, 1.9);
    mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.22, 12), M.dark, 0, 0.14, 0, hat);
    mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 14), M.dark, 0, 0.03, 0, hat);
    waveDebris.push(hat);
  }

  // ---- FLOOD PLANE ----
  const floodMat = M.beer.clone();
  floodMat.color = new THREE.Color(0xffb84d);
  const flood = mesh(new THREE.PlaneGeometry(13, 48), floodMat, 0, -2, -11, street);
  flood.rotation.x = -Math.PI / 2;
  const floodFoamEdge = mesh(new THREE.PlaneGeometry(13, 1.4), M.foam, 0, -1.8, -11, street);
  floodFoamEdge.rotation.x = -Math.PI / 2;

  // ============================================================
  // DREAM SET (x=100) — pub owner's fantasy
  // ============================================================
  const dream = new THREE.Group();
  root.add(dream);
  box(dream, 12, 7, 0.4, brickMats[2], 100, 3.5, -3);
  const floorD = mesh(new THREE.PlaneGeometry(12, 8), M.wood, 100, 0, 0, dream);
  floorD.rotation.x = -Math.PI / 2;
  // bar counter
  box(dream, 6, 1.1, 1.2, M.woodDark, 100, 0.55, 0.4);
  box(dream, 6.2, 0.12, 1.4, M.wood, 100, 1.16, 0.4);
  const owner = person(dream, { x: 100, z: -1.1, rotY: 0.15, coat: 0x6d4c2f, mood: 'happy', hat: null, skin: 0xe8c49a });
  // beer glasses on the bar
  for (let i = 0; i < 3; i++) {
    const gx = 98.6 + i * 1.3;
    mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.4, 10), M.glass, gx, 1.42, 0.4, dream);
    mesh(new THREE.CylinderGeometry(0.135, 0.13, 0.1, 10), M.foam, gx, 1.64, 0.4, dream);
  }
  // golden dream: floating foam clouds + orbiting coins
  const dreamCoins = [];
  for (let i = 0; i < 7; i++) {
    const c = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 14), M.gold, 100, 3, 0, dream);
    c.rotation.x = Math.PI / 2;
    dreamCoins.push(c);
  }
  const dreamFoam = [];
  for (let i = 0; i < 5; i++) {
    const f = mesh(new THREE.SphereGeometry(0.5 + (i % 3) * 0.22, 12, 9), M.foam,
      98 + i * 1.1, 4.3 + (i % 2) * 0.5, -1.6, dream);
    f.scale.y = 0.6;
    dreamFoam.push(f);
  }
  const halo = mesh(new THREE.PlaneGeometry(9, 6),
    new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0.16, fog: false }),
    100, 3.4, -2.7, dream);

  // ============================================================
  // BREWERY INTERIOR (x=200)
  // ============================================================
  const brewery = new THREE.Group();
  root.add(brewery);
  const floorB = mesh(new THREE.PlaneGeometry(30, 26), M.woodDark, 200, 0, -2, brewery);
  floorB.rotation.x = -Math.PI / 2;
  box(brewery, 30, 12, 0.6, brickMats[3], 200, 6, -13);
  box(brewery, 0.6, 12, 26, brickMats[0], 185, 6, -2);
  box(brewery, 0.6, 12, 26, brickMats[2], 215, 6, -2);
  // roof beams
  for (const bz of [-10, -5, 0, 5]) {
    box(brewery, 30, 0.5, 0.7, M.woodDark, 200, 9.6, bz);
  }
  // high windows with warm glow
  for (const wx of [192, 197, 203, 208]) {
    const w = mesh(new THREE.PlaneGeometry(2.2, 3.0),
      new THREE.MeshStandardMaterial({ map: A.windowTex(true), emissive: 0xf0b45a, emissiveIntensity: 0.8, roughness: 0.5 }),
      wx, 7.4, -12.66, brewery);
  }
  // hanging lamps
  for (const lx of [194, 200, 206]) {
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.4, 4), M.dark, lx, 8.6, -2, brewery);
    mesh(new THREE.ConeGeometry(0.34, 0.3, 12, 1, true), M.iron, lx, 7.3, -2, brewery).rotation.x = Math.PI;
    mesh(new THREE.SphereGeometry(0.12, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xffe0a0, emissive: 0xffc766, emissiveIntensity: 1.2, fog: false }),
      lx, 7.15, -2, brewery);
  }

  function vat(x, z, opts = {}) {
    const { r = 1.5, h = 5.4, hero = false } = opts;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    brewery.add(g);
    const body = mesh(new THREE.CylinderGeometry(r, r * 1.04, h, 22), M.wood, 0, h / 2, 0, g);
    body.name = hero ? 'heroBody' : 'vatBody';
    // hoops
    for (const hy of [0.9, h * 0.55, h - 0.7]) {
      const hoop = mesh(new THREE.TorusGeometry(r * 1.03, 0.07, 7, 26), M.iron, 0, hy, 0, g);
      hoop.rotation.x = Math.PI / 2;
    }
    // top cap + foam
    mesh(new THREE.CylinderGeometry(r * 1.06, r * 1.06, 0.26, 22), M.woodDark, 0, h + 0.13, 0, g);
    const foamTop = new THREE.Group();
    g.add(foamTop);
    foamTop.position.y = h + 0.3;
    for (let i = 0; i < 5; i++) {
      const f = mesh(new THREE.SphereGeometry(0.4 + (i % 3) * 0.14, 10, 8), M.foam,
        Math.cos(i * 1.35) * r * 0.55, 0.05, Math.sin(i * 1.35) * r * 0.55, foamTop);
    }
    // sight glass with rising bubbles
    const glass = mesh(new THREE.PlaneGeometry(0.5, 1.6), M.glass, 0, h * 0.42, r * 1.045, g);
    const bubbles = [];
    for (let i = 0; i < 4; i++) {
      const b = mesh(new THREE.SphereGeometry(0.06, 7, 6), M.foam, 0, 0, r * 1.06, g);
      bubbles.push(b);
    }
    blob(brewery, x, z, r * 2.6, r * 2.2);
    return { g, body, foamTop, bubbles, h, r };
  }

  const vat2 = vat(196.6, -4);
  const heroVat = vat(200, -4, { hero: true });
  const vat3 = vat(203.4, -4);

  // hero dynamic hoop (the one that snaps) — world-space twin
  const heroHoop = mesh(new THREE.TorusGeometry(1.58, 0.1, 8, 30), M.iron, 200, 3.1, -4, brewery);
  heroHoop.rotation.x = Math.PI / 2;
  heroHoop.name = 'heroHoop';
  // snapped hoop pieces
  const hoopA = mesh(new THREE.TorusGeometry(1.58, 0.1, 8, 16, Math.PI * 0.7), M.iron, 200, 3.1, -4, brewery);
  const hoopB = mesh(new THREE.TorusGeometry(1.58, 0.1, 8, 12, Math.PI * 0.45), M.iron, 200, 3.1, -4, brewery);
  hoopA.rotation.x = hoopB.rotation.x = Math.PI / 2;
  hoopA.visible = hoopB.visible = false;

  // burst staves (fly out at the burst)
  const staves = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const st = box(brewery, 0.3, heroVat.h, 0.5, M.wood, 200, heroVat.h / 2, -4);
    st.userData.a = a;
    st.visible = false;
    staves.push(st);
  }
  // beer column + burst foam
  const beerCol = mesh(new THREE.CylinderGeometry(1.35, 1.35, 5.2, 18), M.beer, 200, 2.6, -4, brewery);
  beerCol.visible = false;
  const burstFoam = new THREE.Group();
  brewery.add(burstFoam);
  burstFoam.position.set(200, 1.6, -4);
  const burstBits = [];
  for (let i = 0; i < 12; i++) {
    const b = mesh(new THREE.SphereGeometry(0.5 + (i % 4) * 0.18, 10, 8), M.foam,
      Math.cos(i * 1.1) * 1.6, (i % 3) * 0.7, Math.sin(i * 1.1) * 1.6, burstFoam);
    burstBits.push(b);
  }
  burstFoam.visible = false;
  // interior rushing wave (after burst)
  const brewWave = new THREE.Group();
  brewery.add(brewWave);
  for (const [sx, sy, sz, r] of [[0, 1.0, 0, 2.0], [-1.5, 0.8, -0.3, 1.5], [1.5, 0.8, -0.3, 1.5]]) {
    const s = mesh(new THREE.SphereGeometry(r, 14, 11), waveBodyMat, sx, sy, sz, brewWave);
    s.scale.set(1.2, 0.8, 1.1);
  }
  const brewCrest = mesh(new THREE.TorusGeometry(1.5, 0.6, 9, 18, Math.PI * 1.1), waveBodyMat, 0, 2.2, 0.4, brewWave);
  brewCrest.rotation.x = Math.PI / 2 + 0.5;
  brewCrest.rotation.z = Math.PI * 0.92;
  brewWave.visible = false;
  // floor beer after burst
  const brewFloor = mesh(new THREE.PlaneGeometry(26, 24), M.beer, 200, 0.08, -2, brewery);
  brewFloor.rotation.x = -Math.PI / 2;
  brewFloor.visible = false;

  // leak trickle + puddle
  const trickle = mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.7, 8), M.beer, 200.9, 0.35, -2.55, brewery);
  const puddle = mesh(new THREE.CircleGeometry(0.9, 18), M.beer, 201.1, 0.05, -2.2, brewery);
  puddle.rotation.x = -Math.PI / 2;
  trickle.visible = puddle.visible = false;

  // ---- tiny workers ----
  const worker1 = person(brewery, { x: 198.2, z: -1.2, rotY: 2.6, coat: 0x4d5f70, mood: 'calm', hat: 'cap', scale: 0.82 });
  const worker2 = person(brewery, { x: 202.4, z: -7.5, rotY: -0.7, coat: 0x6f5a43, mood: 'calm', hat: null, scale: 0.82 });

  // ---- barrel doing very important beer business ----
  const biz = new THREE.Group();
  brewery.add(biz);
  biz.position.set(197.4, 0, -1.2);
  const bizBody = mesh(new THREE.CylinderGeometry(0.56, 0.6, 1.2, 16), M.wood, 0, 0.6, 0, biz);
  for (const hy of [0.25, 0.95]) {
    const hp = mesh(new THREE.TorusGeometry(0.59, 0.04, 6, 20), M.iron, 0, hy, 0, biz);
    hp.rotation.x = Math.PI / 2;
  }
  const bizFace = mesh(new THREE.PlaneGeometry(0.7, 0.7), faceMoods.monocle.clone(), 0, 0.72, 0.605, biz);
  // little arms
  const bizArms = [];
  for (const s of [-1, 1]) {
    const arm = mesh(new THREE.CapsuleGeometry(0.06, 0.4, 3, 8), M.woodDark, s * 0.6, 0.78, 0.1, biz);
    arm.rotation.z = s * 1.1;
    arm.rotation.x = -0.5;
    bizArms.push(arm);
  }
  // crate + ledger + stamp
  box(brewery, 0.8, 0.5, 0.7, M.woodDark, 198.5, 0.25, -0.5);
  const ledger = mesh(new THREE.PlaneGeometry(0.66, 0.5), new THREE.MeshStandardMaterial({ map: A.ledgerTex(), roughness: 0.9 }), 198.5, 0.51, -0.5, brewery);
  ledger.rotation.x = -Math.PI / 2;
  const stamp = new THREE.Group();
  brewery.add(stamp);
  mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.16, 10), M.red, 0, 0.08, 0, stamp);
  mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 8), M.woodDark, 0, 0.2, 0, stamp);
  blob(brewery, 197.4, -1.2, 1.6, 1.3);

  // ============================================================
  // NEWSPAPER SET (x=300)
  // ============================================================
  const news = new THREE.Group();
  root.add(news);
  box(news, 26, 16, 0.5, new THREE.MeshStandardMaterial({ color: 0x1a2438, roughness: 1 }), 300, 8, -7);
  const newsFloor = mesh(new THREE.PlaneGeometry(26, 16), new THREE.MeshStandardMaterial({ color: 0x141b2b, roughness: 1 }), 300, 0, 0, news);
  newsFloor.rotation.x = -Math.PI / 2;
  // brewery silhouette behind
  for (const [sx, sw, sh] of [[294, 5, 7], [300, 7, 9], [306.5, 5.5, 6]]) {
    box(news, sw, sh, 2, new THREE.MeshStandardMaterial({ color: 0x101623, roughness: 1 }), sx, sh / 2, -5.4);
  }
  box(news, 2.2, 3.2, 0.4, new THREE.MeshBasicMaterial({ color: 0x0b0f18, fog: false }), 300, 1.6, -4.3);
  // the newspaper
  const paper = new THREE.Group();
  news.add(paper);
  paper.position.set(300, 2.6, -0.5);
  const paperMat = new THREE.MeshStandardMaterial({ map: A.headlineTex(), roughness: 0.92, side: THREE.DoubleSide });
  const sheet = mesh(new THREE.PlaneGeometry(3.3, 4.4), paperMat, 0, 0, 0, paper);
  // slight curl edges
  const curl = mesh(new THREE.PlaneGeometry(0.5, 4.4), paperMat, 1.7, 0, -0.12, paper);
  curl.rotation.y = -0.5;
  // barrel prop corner
  const newsBarrel = mesh(new THREE.CylinderGeometry(0.5, 0.54, 1.05, 14), M.wood, 303.4, 0.52, 1.4, news);
  newsBarrel.rotation.z = Math.PI / 2;

  // ============================================================
  // SUSPICIOUS BARREL SET (x=400)
  // ============================================================
  const strange = new THREE.Group();
  root.add(strange);
  const sFloor = mesh(new THREE.PlaneGeometry(14, 12), M.cobble, 400, 0, 0, strange);
  sFloor.rotation.x = -Math.PI / 2;
  box(strange, 14, 8, 0.4, brickMats[2], 400, 4, -4.5);
  // street lamp
  mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.6, 8), M.dark, 402, 1.8, -1, strange);
  box(strange, 0.4, 0.44, 0.4, M.dark, 402, 3.8, -1);
  const lampGlow = mesh(new THREE.SphereGeometry(0.15, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xffe6a8, emissive: 0xffc766, emissiveIntensity: 1.1, fog: false }),
    402, 3.8, -1, strange);
  // two barrels: suspicious one + oblivious one
  function sBarrel(x, z, mood) {
    const g = new THREE.Group();
    strange.add(g);
    g.position.set(x, 0, z);
    mesh(new THREE.CylinderGeometry(0.6, 0.64, 1.3, 16), M.wood, 0, 0.65, 0, g);
    for (const hy of [0.3, 1.0]) {
      const hp = mesh(new THREE.TorusGeometry(0.63, 0.045, 6, 20), M.iron, 0, hy, 0, g);
      hp.rotation.x = Math.PI / 2;
    }
    const f = mesh(new THREE.PlaneGeometry(0.72, 0.72), faceMoods[mood].clone(), 0, 0.78, 0.645, g);
    blob(strange, x, z, 1.7, 1.4);
    return { g, face: f };
  }
  const sBarrel1 = sBarrel(399.3, 0.3, 'sideEye');
  const sBarrel2 = sBarrel(401.0, -0.4, 'calm');
  sBarrel1.g.rotation.y = 0.7;
  sBarrel2.g.rotation.y = -0.9;
  // stacked third barrel
  const sBarrel3 = mesh(new THREE.CylinderGeometry(0.56, 0.6, 1.2, 14), M.wood, 401.1, 1.9, -0.5, strange);
  sBarrel3.rotation.z = Math.PI / 2;

  // ============================================================
  // PASS-2 DEPTH: street dressing, insert props, set detail
  // ============================================================

  // -- skyline silhouettes: clock tower + church spire --
  const silMat = new THREE.MeshBasicMaterial({ color: 0x5d6a74, fog: false });
  box(street, 3.2, 13, 1, silMat, 13, 6.5, -34.7);
  mesh(new THREE.ConeGeometry(2.1, 4.4, 4), silMat, 13, 15.2, -34.7, street);
  const clockFace = mesh(new THREE.CircleGeometry(1.0, 20),
    new THREE.MeshBasicMaterial({ color: 0xe8dcc0, fog: false }), 13, 11.4, -34.1, street);
  mesh(new THREE.ConeGeometry(1.6, 6, 5), silMat, -15, 12, -34.7, street);

  // -- chimney smoke (soft sprites rising) --
  const smokePuffs = [];
  const smokeMat0 = new THREE.SpriteMaterial({
    map: A.radialTex('rgba(210,206,200,0.9)', 'rgba(210,206,200,0)'),
    transparent: true, opacity: 0.3, depthWrite: false,
  });
  for (const [sx, sy, sz] of [[-6.5, 8.6, -27.5], [-6.5, 9.8, -20.5], [-6.5, 8.2, -13.5],
    [6.5, 9.4, -27], [6.5, 8.4, -20], [6.5, 10.0, -13.5]]) {
    const p = new THREE.Sprite(smokeMat0.clone());
    p.position.set(sx, sy, sz);
    p.scale.setScalar(1.4);
    p.userData.y0 = sy;
    street.add(p);
    smokePuffs.push(p);
  }

  // -- birds circling (dry scenes) --
  const birds = [];
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Group();
    const wingL = box(b, 0.5, 0.04, 0.14, M.dark, -0.24, 0, 0);
    const wingR = box(b, 0.5, 0.04, 0.14, M.dark, 0.24, 0, 0);
    wingL.rotation.z = 0.5; wingR.rotation.z = -0.5;
    b.userData.wings = [wingL, wingR];
    street.add(b);
    birds.push(b);
  }

  // -- laundry line across the street --
  const laundry = [];
  {
    const line = mesh(new THREE.CylinderGeometry(0.015, 0.015, 9.0, 5),
      new THREE.MeshStandardMaterial({ color: 0x8a7a5c, roughness: 1 }), 0, 4.5, -18.5, street);
    line.rotation.z = Math.PI / 2;
    const clothCols = [0xc9c2b4, 0x8fa4b8, 0xb89a7a, 0xa8b89a, 0xb88a8a];
    for (let i = 0; i < 5; i++) {
      const c = mesh(new THREE.PlaneGeometry(0.75, 0.95),
        new THREE.MeshStandardMaterial({ color: clothCols[i], roughness: 1, side: THREE.DoubleSide }),
        -3.0 + i * 1.5, 4.0, -18.5, street);
      laundry.push(c);
    }
  }

  // -- market stall (left side) --
  const stall = new THREE.Group();
  street.add(stall);
  stall.position.set(-3.6, 0, -13);
  box(stall, 1.9, 0.75, 1.15, M.wood, 0, 0.38, 0);
  box(stall, 2.1, 0.08, 1.3, M.woodDark, 0, 0.78, 0);
  const awning = mesh(new THREE.PlaneGeometry(2.3, 1.3),
    new THREE.MeshStandardMaterial({ map: A.awningTex(), roughness: 0.9, side: THREE.DoubleSide }),
    0, 1.7, 0.35, stall);
  awning.rotation.x = -0.6;
  for (const px of [-0.9, 0.9]) {
    mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.7, 6), M.woodDark, px, 0.85, 0.5, stall);
  }
  for (let i = 0; i < 6; i++) {
    mesh(new THREE.SphereGeometry(0.09, 8, 6),
      new THREE.MeshStandardMaterial({ color: i % 2 ? 0xc0392b : 0x2f7a3f, roughness: 0.6 }),
      -0.6 + (i % 3) * 0.3, 0.88, -0.25 + Math.floor(i / 3) * 0.3, stall);
  }
  box(stall, 0.5, 0.4, 0.4, M.woodDark, 1.3, 0.2, -0.3);

  // -- iron railings + door steps + knocker --
  for (let i = 0; i < 6; i++) {
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), M.iron, -4.9, 0.45, -2.6 + i * 1.1, street);
  }
  box(street, 0.06, 0.06, 6.0, M.iron, -4.9, 0.9, -0.05);
  box(street, 1.5, 0.18, 0.7, new THREE.MeshStandardMaterial({ color: 0x8d8577, roughness: 1 }), 4.95, 0.09, 2.4, street);
  mesh(new THREE.TorusGeometry(0.08, 0.02, 6, 14), M.iron, 5.34, 1.55, 2.4, street).rotation.y = Math.PI / 2;

  // -- wall bills / posters --
  const posters = [
    [5.36, 3.1, -14, -Math.PI / 2, A.posterTex('WANTED', 'REWARD')],
    [-5.36, 2.9, -20, Math.PI / 2, A.posterTex('ALE TODAY', 'AT THE GOLDEN KEG')],
    [5.36, 2.5, -23.5, -Math.PI / 2, A.posterTex('HOY', 'EVERY HOUR')],
  ];
  for (const [px, py, pz, ry, tex] of posters) {
    const p = mesh(new THREE.PlaneGeometry(0.95, 1.25),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }), px, py, pz, street);
    p.rotation.y = ry;
    p.rotation.z = 0.03;
  }

  // -- puddles (wet cobbles) --
  const puddleMat = new THREE.MeshStandardMaterial({ color: 0x272d31, roughness: 0.18, metalness: 0.4 });
  for (const [px, pz, pr] of [[1.5, -9, 1.2], [-2, -3, 0.9], [0.8, -21, 1.4]]) {
    const p = mesh(new THREE.CircleGeometry(pr, 18), puddleMat, px, 0.016, pz, street);
    p.rotation.x = -Math.PI / 2;
    p.scale.y = 0.7;
  }

  // -- gas-lamp glow sprites (3rd lamp added right side) --
  const lampGlows = [];
  {
    const post = mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8), M.dark, 4.0, 1.7, -10, street);
    box(street, 0.34, 0.4, 0.34, M.dark, 4.0, 3.5, -10);
    mesh(new THREE.SphereGeometry(0.13, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xffe6a8, emissive: 0xffc766, emissiveIntensity: 0.9, fog: false }),
      4.0, 3.5, -10, street);
  }
  const glowTex = A.radialTex('rgba(255,214,140,0.95)', 'rgba(255,190,90,0)');
  for (const [gx, gz] of [[-4.0, -7], [-4.0, -17], [4.0, -10]]) {
    const g = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, transparent: true, opacity: 0.3, depthWrite: false,
      blending: THREE.AdditiveBlending,
    }));
    g.position.set(gx, 3.5, gz);
    g.scale.setScalar(1.7);
    street.add(g);
    lampGlows.push(g);
  }

  // -- 1814 calendar (year insert) on the right wall --
  const calGroup = new THREE.Group();
  street.add(calGroup);
  calGroup.position.set(5.3, 2.6, -8);
  box(calGroup, 0.06, 1.3, 1.0, M.woodDark, 0.03, 0, 0);
  const calPage = mesh(new THREE.PlaneGeometry(0.92, 1.16),
    new THREE.MeshStandardMaterial({ map: A.yearTex(), roughness: 0.9, side: THREE.DoubleSide }),
    -0.02, 0, 0, calGroup);
  calPage.rotation.y = -Math.PI / 2;

  // -- memorial plaque + candles (legacy + toll) --
  const plaqueGroup = new THREE.Group();
  street.add(plaqueGroup);
  box(plaqueGroup, 0.1, 1.0, 1.3, new THREE.MeshStandardMaterial({ color: 0x8d8577, roughness: 1 }), -5.3, 2.2, -6.2);
  const plaqueFace = mesh(new THREE.PlaneGeometry(1.15, 0.9),
    new THREE.MeshStandardMaterial({ map: A.plaqueTex(), roughness: 0.95 }), -5.24, 2.2, -6.2, plaqueGroup);
  plaqueFace.rotation.y = Math.PI / 2;

  const memorial = new THREE.Group();
  street.add(memorial);
  memorial.position.set(-4.5, 0, -6.3);
  const flameTex = A.radialTex('rgba(255,206,110,1)', 'rgba(255,150,40,0)');
  const candleFlames = [];
  for (let i = 0; i < 5; i++) {
    const cx = (i - 2) * 0.3, cz = (i % 2) * 0.22;
    mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.24, 8),
      new THREE.MeshStandardMaterial({ color: 0xe8e0cf, roughness: 0.7 }), cx, 0.12, cz, memorial);
    const fl = new THREE.Sprite(new THREE.SpriteMaterial({
      map: flameTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    fl.position.set(cx, 0.32, cz);
    fl.scale.set(0.16, 0.24, 1);
    memorial.add(fl);
    candleFlames.push(fl);
  }
  const wreath = mesh(new THREE.TorusGeometry(0.34, 0.1, 8, 20),
    new THREE.MeshStandardMaterial({ color: 0x2f4a33, roughness: 1 }), -0.7, 1.5, -0.1, memorial);
  wreath.rotation.y = Math.PI / 2;
  box(memorial, 0.1, 0.34, 0.1, M.white, -0.7, 1.28, -0.02);

  // -- umbrella resident (surprise scene) --
  const umbrellaRes = person(street, { x: -4.1, z: -9.5, rotY: Math.PI / 2, coat: 0x5a4a6a, mood: 'shock', hat: null });
  const umbrellaGrp = new THREE.Group();
  umbrellaRes.group.add(umbrellaGrp);
  mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6), M.woodDark, 0.3, 1.9, 0, umbrellaGrp);
  const umbCanopy = mesh(new THREE.ConeGeometry(0.78, 0.4, 12),
    new THREE.MeshStandardMaterial({ color: 0x2c3e66, roughness: 0.9 }), 0.3, 2.5, 0, umbrellaGrp);
  umbrellaRes.group.visible = false;

  // -- rubble + fallen chimney (destruction) --
  const rubble = new THREE.Group();
  street.add(rubble);
  for (const [rx, rz, ry, rs] of [[4.3, -6.6, 0.5, 1], [4.8, -7.6, -0.3, 0.8], [3.9, -8.2, 1.1, 0.9],
    [4.6, -7.0, 0.2, 1.15], [4.1, -7.5, -0.8, 0.7]]) {
    const br = box(rubble, 0.55 * rs, 0.32 * rs, 0.4 * rs, brickMats[1], rx, 0.16 * rs, rz);
    br.rotation.y = ry;
    br.rotation.z = ry * 0.2;
  }
  // fallen chimney stack
  const ch1 = box(rubble, 0.7, 0.7, 2.4, brickMats[0], 4.7, 0.35, -7.0);
  ch1.rotation.y = 0.9; ch1.rotation.z = 0.15;
  box(rubble, 0.6, 0.6, 1.6, brickMats[3], 4.4, 0.85, -7.4).rotation.y = 1.3;

  // -- sandbags (crews/mud) --
  const sandbags = new THREE.Group();
  street.add(sandbags);
  const sandMat = new THREE.MeshStandardMaterial({ color: 0x8a7a5c, roughness: 1 });
  for (const [sx, sy, sz] of [[-2.6, 0.18, -6.0], [-2.0, 0.18, -6.1], [-2.3, 0.5, -6.05],
    [-1.7, 0.18, -6.2], [-2.0, 0.5, -6.15], [-2.3, 0.82, -6.1]]) {
    const sb = mesh(new THREE.SphereGeometry(0.3, 10, 8), sandMat, sx, sy, sz, sandbags);
    sb.scale.set(1.2, 0.6, 0.9);
  }

  // -- bucket brigade (mud scene) --
  const brigade1 = person(street, { x: -1.3, z: -3.4, rotY: -0.5, coat: 0x6b5a3f, mood: 'determined', hat: 'cap' });
  const brigade2 = person(street, { x: -2.5, z: -3.9, rotY: 2.4, coat: 0x40525f, mood: 'determined', hat: 'bonnet' });
  const bucketFly = mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.2, 10), M.iron, -1.3, 1.15, -3.4, street);
  brigade1.group.visible = brigade2.group.visible = false;
  bucketFly.visible = false;

  // -- party-hat resident (notParty close-up) --
  const hatRes = person(street, { x: 0.4, z: -3.6, rotY: 0.3, coat: 0x3f7a72, mood: 'worried', hat: null });
  {
    const cone = mesh(new THREE.ConeGeometry(0.17, 0.44, 10),
      new THREE.MeshStandardMaterial({ color: 0xf2b138, roughness: 0.7 }), 0, 1.95, 0, hatRes.group);
    cone.rotation.z = 0.12;
  }
  hatRes.group.visible = false;
  // party hat for the window resident
  const winHat = mesh(new THREE.ConeGeometry(0.15, 0.4, 10),
    new THREE.MeshStandardMaterial({ color: 0xe4572e, roughness: 0.7 }), 0, 1.9, 0, winRes1.group);
  winHat.visible = false;

  // -- floating debris on the flood --
  const floatGroup = new THREE.Group();
  street.add(floatGroup);
  const floatItems = [];
  {
    const fb = mesh(new THREE.CylinderGeometry(0.3, 0.33, 0.75, 12), M.wood, 0, 0, 0, floatGroup);
    fb.rotation.z = 1.45;
    floatItems.push({ m: fb, x: -2.4, z0: -20, sp: 0.055, ph: 0 });
    const fc = box(floatGroup, 0.55, 0.45, 0.5, M.woodDark, 0, 0, 0);
    floatItems.push({ m: fc, x: 1.8, z0: -26, sp: 0.048, ph: 0.4 });
    const fh = new THREE.Group();
    floatGroup.add(fh);
    mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.2, 12), M.dark, 0, 0.1, 0, fh);
    mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 14), M.dark, 0, 0.02, 0, fh);
    floatItems.push({ m: fh, x: 0.3, z0: -14, sp: 0.06, ph: 0.8 });
    const fp = new THREE.Group();
    floatGroup.add(fp);
    box(fp, 0.5, 0.32, 0.4, M.white, 0, 0, 0);
    const tag = mesh(new THREE.PlaneGeometry(0.36, 0.18),
      new THREE.MeshStandardMaterial({ map: A.signTex('FRAGILE', { bg: '#8a2f26', fg: '#f7efe0' }), roughness: 0.9 }),
      0, 0.17, 0, fp);
    tag.rotation.x = -Math.PI / 2;
    floatItems.push({ m: fp, x: 3.2, z0: -30, sp: 0.05, ph: 1.2 });
  }

  // -- walkers (dry scenes) --
  const walkers = [];
  {
    const w1 = person(street, { x: -3.0, z: -2.0, rotY: Math.PI / 2, coat: 0x4c6650, mood: 'calm', hat: 'cap' });
    const w2 = person(street, { x: 3.0, z: -16.5, rotY: -Math.PI / 2, coat: 0x74465c, mood: 'calm', hat: 'bonnet', scale: 0.97 });
    walkers.push(w1, w2);
    w2.group.visible = false;
  }

  // ============================================================
  // DREAM extras: night window + bedside tea
  // ============================================================
  const nightWin = mesh(new THREE.PlaneGeometry(1.6, 1.9), winDark, 103, 3.6, -2.78, dream);
  mesh(new THREE.CircleGeometry(0.32, 16),
    new THREE.MeshBasicMaterial({ color: 0xe8e4d0, fog: false }), 103.4, 4.1, -2.74, dream);
  box(dream, 0.7, 0.5, 0.6, M.woodDark, 98.3, 0.25, -1.6);
  mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.12, 10), M.white, 98.3, 0.56, -1.6, dream);

  // ============================================================
  // BREWERY extras: ladder, sacks, pipes, furnace, pulley,
  // background vats, pressure gauge, hogsheads, quill, rope
  // ============================================================
  {
    const ladder = new THREE.Group();
    brewery.add(ladder);
    ladder.position.set(202.2, 2.3, -5.9);
    ladder.rotation.set(0.24, -0.85, 0);
    for (const lx of [-0.24, 0.24]) {
      mesh(new THREE.CylinderGeometry(0.045, 0.045, 4.6, 6), M.wood, lx, 0, 0, ladder);
    }
    for (let i = 0; i < 7; i++) {
      const rung = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.48, 6), M.wood, 0, -2.0 + i * 0.66, 0, ladder);
      rung.rotation.z = Math.PI / 2;
    }
  }
  const sackMat = new THREE.MeshStandardMaterial({ color: 0x8a8354, roughness: 1 });
  for (const [sx, sy, sz] of [[193.5, 0.32, -8.8], [194.4, 0.28, -9.4], [193.9, 0.85, -9.05]]) {
    const sk = mesh(new THREE.SphereGeometry(0.5, 10, 8), sackMat, sx, sy, sz, brewery);
    sk.scale.set(1.1, 0.75, 0.95);
  }
  // copper pipes along the left wall + valve
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x9a6b3f, roughness: 0.45, metalness: 0.6 });
  for (const py of [6.6, 7.3]) {
    const pipe = mesh(new THREE.CylinderGeometry(0.09, 0.09, 22, 8), pipeMat, 186.3, py, -2, brewery);
    pipe.rotation.x = Math.PI / 2;
  }
  mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.4, 8), pipeMat, 192, 5.2, -2, brewery);
  mesh(new THREE.TorusGeometry(0.26, 0.05, 6, 16), M.iron, 192, 4.0, -2, brewery).rotation.y = Math.PI / 2;
  // furnace with flickering door
  box(brewery, 1.6, 2.0, 1.1, brickMats[1], 213.9, 1.0, -9.5);
  const furnaceDoor = mesh(new THREE.PlaneGeometry(0.9, 1.0),
    new THREE.MeshStandardMaterial({ color: 0x2a1a10, emissive: 0xff7a1f, emissiveIntensity: 0.8, roughness: 0.8 }),
    213.9, 1.0, -8.93, brewery);
  const furnaceGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  furnaceGlow.position.set(213.5, 1.1, -8.7);
  furnaceGlow.scale.setScalar(2.2);
  brewery.add(furnaceGlow);
  // pulley + hoisted barrel
  const pulley = new THREE.Group();
  brewery.add(pulley);
  pulley.position.set(200, 9.3, -8);
  box(pulley, 1.4, 0.18, 0.3, M.woodDark, 0, 0.1, 0);
  mesh(new THREE.TorusGeometry(0.36, 0.07, 8, 18), M.iron, 0, -0.1, 0, pulley);
  mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.9, 5), M.wood, 0, -1.1, 0, pulley);
  const hoistBarrel = mesh(new THREE.CylinderGeometry(0.4, 0.43, 0.9, 12), M.wood, 0, -2.4, 0, pulley);
  for (const hy of [-0.28, 0.28]) {
    const hp = mesh(new THREE.TorusGeometry(0.42, 0.03, 6, 16), M.iron, 0, -2.4 + hy, 0, pulley);
    hp.rotation.x = Math.PI / 2;
  }
  // background vat row
  vat(194, -10.6, { r: 1.6, h: 5.8 });
  vat(206, -10.6, { r: 1.6, h: 5.8 });
  // pressure gauge on a stand (vatGauge insert)
  mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.4, 8), M.iron, 201.35, 1.7, -2.35, brewery);
  mesh(new THREE.CircleGeometry(0.42, 24),
    new THREE.MeshStandardMaterial({ map: A.gaugeTex(), roughness: 0.7 }), 201.35, 3.55, -2.29, brewery);
  const gaugeNeedle = box(brewery, 0.035, 0.3, 0.02, M.red, 201.35, 3.55, -2.26);
  // hogsheads that get smashed (smash + cascade)
  function hogshead(x, z) {
    const g = new THREE.Group();
    brewery.add(g);
    g.position.set(x, 0, z);
    mesh(new THREE.CylinderGeometry(0.62, 0.66, 1.5, 14), M.wood, 0, 0.75, 0, g);
    for (const hy of [0.35, 1.15]) {
      const hp = mesh(new THREE.TorusGeometry(0.65, 0.045, 6, 18), M.iron, 0, hy, 0, g);
      hp.rotation.x = Math.PI / 2;
    }
    const gush = new THREE.Group();
    g.add(gush);
    gush.position.set(0, 1.0, 0.5);
    for (let i = 0; i < 6; i++) {
      mesh(new THREE.SphereGeometry(0.24 + (i % 3) * 0.1, 8, 6), M.foam,
        Math.cos(i * 1.1) * 0.7, (i % 2) * 0.4, Math.sin(i * 1.1) * 0.5, gush);
    }
    gush.visible = false;
    blob(brewery, x, z, 2.0, 1.7);
    return { g, gush };
  }
  const hog1 = hogshead(204.7, -6.6);
  const hog2 = hogshead(195.3, -6.9);
  // quill on the ledger
  const quill = mesh(new THREE.ConeGeometry(0.03, 0.3, 6), M.white, 198.62, 0.64, -0.4, brewery);
  quill.rotation.z = 0.7;
  // rope coil
  for (let i = 0; i < 3; i++) {
    const rc = mesh(new THREE.TorusGeometry(0.34 - i * 0.05, 0.05, 6, 16),
      new THREE.MeshStandardMaterial({ color: 0x9a8a62, roughness: 1 }), 192.5, 0.06 + i * 0.07, 1.5, brewery);
    rc.rotation.x = Math.PI / 2;
  }

  // ============================================================
  // NEWS extras: printing press + pressman + stack + flying sheets
  // ============================================================
  const pressGroup = new THREE.Group();
  news.add(pressGroup);
  pressGroup.position.set(303.2, 0, 0.6);
  pressGroup.rotation.y = -0.35;
  box(pressGroup, 1.7, 0.3, 1.3, M.woodDark, 0, 0.15, 0);
  box(pressGroup, 1.4, 1.1, 1.0, M.iron, 0, 0.85, 0);
  const pressRoll1 = mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.3, 14), M.wood, 0, 1.55, -0.24, pressGroup);
  pressRoll1.rotation.z = Math.PI / 2;
  const pressRoll2 = mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.3, 14), M.wood, 0, 1.55, 0.24, pressGroup);
  pressRoll2.rotation.z = Math.PI / 2;
  const pressWheel = mesh(new THREE.TorusGeometry(0.55, 0.08, 8, 22), M.iron, -0.85, 1.0, 0, pressGroup);
  pressWheel.rotation.y = Math.PI / 2;
  const pressLever = box(pressGroup, 0.1, 1.2, 0.1, M.woodDark, 0.6, 2.1, 0);
  mesh(new THREE.SphereGeometry(0.12, 10, 8), M.red, 0.6, 2.75, 0, pressGroup);
  const pressman = person(news, { x: 304.7, z: 1.7, rotY: -2.3, coat: 0x3a3f4a, mood: 'determined', hat: 'cap', scale: 0.95 });
  // paper stack
  for (let i = 0; i < 6; i++) {
    const st = box(news, 0.9, 0.05, 0.65, M.white, 301.5, 0.03 + i * 0.055, 1.9);
    st.rotation.y = 0.04 * (i % 3);
  }
  // flying sheets
  const flyPapers = [];
  for (let i = 0; i < 3; i++) {
    const fp = mesh(new THREE.PlaneGeometry(0.7, 0.9),
      new THREE.MeshStandardMaterial({ color: 0xe8e2d2, roughness: 0.95, side: THREE.DoubleSide }),
      299 + i, 2.6 + i * 0.5, -1 + i * 0.8, news);
    flyPapers.push(fp);
  }

  // ============================================================
  // STRANGE extras: wall clock, rope, engraved map (mapGB insert)
  // ============================================================
  const wallClock = new THREE.Group();
  strange.add(wallClock);
  wallClock.position.set(399.4, 5.4, -4.24);
  mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.07, 20),
    new THREE.MeshStandardMaterial({ color: 0x2b2b2e, roughness: 0.7 }), 0, 0, 0, wallClock)
    .rotation.x = Math.PI / 2;
  mesh(new THREE.CircleGeometry(0.38, 20),
    new THREE.MeshStandardMaterial({ color: 0xe8e0cf, roughness: 0.8 }), 0, 0, 0.05, wallClock);
  const clockMin = box(wallClock, 0.03, 0.3, 0.02, M.dark, 0, 0.13, 0.07);
  const clockHr = box(wallClock, 0.035, 0.2, 0.02, M.dark, 0, 0.08, 0.08);
  for (const [rx, rz] of [[398.4, 1.2]]) {
    for (let i = 0; i < 3; i++) {
      const rc = mesh(new THREE.TorusGeometry(0.3 - i * 0.05, 0.05, 6, 16),
        new THREE.MeshStandardMaterial({ color: 0x9a8a62, roughness: 1 }), rx, 0.06 + i * 0.06, rz, strange);
      rc.rotation.x = Math.PI / 2;
    }
  }
  const mapGroup = new THREE.Group();
  strange.add(mapGroup);
  box(mapGroup, 1.9, 2.3, 0.1, M.woodDark, 400.8, 2.5, -4.25);
  mesh(new THREE.PlaneGeometry(1.7, 2.1),
    new THREE.MeshStandardMaterial({ map: A.mapTex(), roughness: 0.9 }), 400.8, 2.5, -4.18, mapGroup);
  const mapPin = new THREE.Sprite(new THREE.SpriteMaterial({
    map: A.radialTex('rgba(255,90,60,1)', 'rgba(255,60,40,0)'),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  mapPin.position.set(400.92, 2.17, -4.1);
  mapPin.scale.setScalar(0.5);
  strange.add(mapPin);

  // ============================================================
  // per-frame updates (all pure functions of t)
  // ============================================================
  const allPersons = [];
  root.traverse((o) => { if (o.userData.person) allPersons.push(o.userData.person); });

  function update(t, s) {
    const sc = s?.scene ?? sceneAt(t);

    // ---------- visibility ----------
    street.visible = STREET_SCENES.has(sc);
    dream.visible = DREAM_SCENES.has(sc);
    brewery.visible = BREWERY_SCENES.has(sc);
    news.visible = NEWS_SCENES.has(sc);
    strange.visible = STRANGE_SCENES.has(sc);

    // lights per scene mood
    const sombre = sc === S.serious || sc === S.toll || sc === S.destruction
      || sc === S.crews || sc === S.mud;
    const dark = NEWS_SCENES.has(sc) || STRANGE_SCENES.has(sc);
    const inBrew = BREWERY_SCENES.has(sc);
    sun.intensity = sombre ? 0.42 : dark ? 0.35 : inBrew ? 0.55 : DREAM_SCENES.has(sc) ? 0.5 : 1.05;
    sun.color.set(sombre ? 0xbcc7d4 : inBrew || DREAM_SCENES.has(sc) ? 0xffe6c0 : 0xfff1dd);
    hemi.intensity = sombre ? 0.45 : dark ? 0.35 : inBrew ? 0.5 : 0.75;
    dreamLight.intensity = DREAM_SCENES.has(sc) ? 1.6 : 0;
    brewLight.intensity = inBrew ? 1.3 : 0;
    lampLight.intensity = STRANGE_SCENES.has(sc) ? 1.5 : 0;
    newsLight.intensity = NEWS_SCENES.has(sc) ? 18 : 0;
    pressLight.intensity = NEWS_SCENES.has(sc) ? 9 : 0;
    scene.fog.near = dark ? 18 : 46;
    scene.fog.far = dark ? 60 : 130;

    // ---------- STREET ----------
    {
      // wave choreography (pure f(t))
      let wx = 0, wy = 1.1, wz = -30, wrot = 0, wscale = 1;
      if (sc === S.street) {
        const u = clamp01((t - 0.8) / 0.9);
        wz = lerp(-31, -27, u); wy = 1.0; wscale = 0.85;
      } else if (sc === S.doorman) {
        const u = clamp01((t - T.doorman) / (T.waveFar - T.doorman));
        wz = lerp(-27, -24.5, u); wy = 1.0; wscale = 0.88;
      } else if (sc === S.waveFar) {
        const u = smooth(clamp01((t - T.waveFar) / (T.waveRush - T.waveFar)));
        wz = lerp(-24.5, -16, u); wy = 1.1; wscale = lerp(0.9, 1.1, u);
      } else if (sc === S.waveRush) {
        const u = smooth(clamp01((t - T.waveRush) / (T.dream - T.waveRush)));
        wz = lerp(-16, -7, u); wy = 1.2; wscale = lerp(1.1, 1.3, u);
      } else if (sc === S.nightmare) {
        wx = 3.4; wz = -3.6; wy = 1.7 + Math.sin(t * 5) * 0.12;
        wrot = -0.55; wscale = 1.35;
      } else if (sc === S.flood || sc === S.floodRush) {
        const u = smooth(clamp01((t - T.flood) / (T.door - T.flood)));
        wz = lerp(-24, -9.5, u); wy = 1.3; wscale = 1.25;
      } else if (sc === S.door) {
        const u = smooth(clamp01((t - T.door) / (T.tsunami - T.door)));
        wz = lerp(-9.5, 3.0, u); wy = 1.35; wscale = 1.3;
      } else if (sc === S.tsunami) {
        const u = smooth(clamp01((t - T.tsunami) / (T.hood - T.tsunami)));
        wz = lerp(3.0, 6.2, u); wy = 1.4; wscale = 1.35;
      } else if (sc === S.hood) {
        const u = clamp01((t - T.hood) / 2.8);
        wz = lerp(6.2, 8.0, u); wy = 1.4; wscale = 1.3;
      } else if (sc === S.callback) {
        const u = clamp01((t - T.callback) / (T.pubSign - T.callback));
        wz = lerp(-28, -25, u); wy = 1.0; wscale = 0.95;
      } else if (sc === S.seconds) {
        const u = smooth(clamp01((t - T.seconds) / (DURATION - T.seconds)));
        wz = lerp(-24, -7, u); wy = 1.15; wscale = lerp(0.95, 1.25, u);
      }
      const waveOn = WAVE_SCENES.has(sc);
      wave.visible = waveOn;
      if (waveOn) {
        wave.position.set(wx, wy, wz);
        wave.rotation.z = wrot;
        wave.scale.setScalar(wscale);
        // living foam + droplets
        foamBits.forEach((f, i) => {
          f.position.x = f.userData.bx ?? (f.userData.bx = f.position.x);
          f.position.x = f.userData.bx + Math.sin(t * 7 + i * 1.7) * 0.07;
          f.position.y = (f.userData.by ?? (f.userData.by = f.position.y)) + Math.cos(t * 6 + i) * 0.05;
        });
        drops.forEach((d, i) => {
          const u = (t * 1.4 + i * 0.13) % 1;
          d.position.y = 3.2 + u * 1.4;
          d.scale.setScalar(1 - u * 0.6);
        });
      }

      // flood plane level (pure)
      let fy = -2, murky = false;
      if (t >= T.flood && t < T.serious) {
        const rise = smooth(clamp01((t - T.flood) / 7));
        fy = lerp(-0.4, 1.18, rise);
      } else if (t >= T.serious && t < DURATION) {
        const ebb = smooth(clamp01((t - T.serious) / 5));
        fy = lerp(1.0, 0.16, ebb);
        murky = t >= T.serious;
      }
      const floodOn = FLOOD_SCENES.has(sc);
      flood.visible = floodOn;
      floodFoamEdge.visible = floodOn && t < T.serious;
      if (floodOn) {
        flood.position.y = fy;
        flood.material.map.offset.y = -t * 0.05;
        flood.material.color.set(murky ? 0x8a6a3a : 0xffb84d);
        floodFoamEdge.position.y = fy + 0.03;
        floodFoamEdge.position.z = lerp(-6, 4, clamp01((t - T.flood) / 16));
      }

      // door-man moods + teacup gag
      // teacup flight at the tsunami hit, then restored
      const cupU = clamp01((t - 47.15) / 0.9);
      if (t >= 47.15 && t < T.hood) {
        if (cupU > 0 && cupU < 1) {
          teacup.position.set(cupU * -1.4, Math.sin(cupU * Math.PI) * 1.6, cupU * -0.8);
          teacup.rotation.z = cupU * 7;
          teacup.visible = true;
        } else {
          teacup.position.set(0, 0, 0);
          teacup.rotation.z = 0;
          teacup.visible = cupU === 0;
        }
      } else {
        teacup.position.set(0, 0, 0);
        teacup.rotation.z = 0;
        teacup.visible = true;
      }
      // moods: worried through the flood, shocked on impact, calm otherwise
      if (t >= 47.0 && t < T.hood) {
        doorMan.setMood('shock');
      } else if (FLOOD_MOOD.has(sc)) {
        doorMan.setMood('worried');
      } else {
        doorMan.setMood('calm');
      }
      // teacup2: proud raise on "And trust me"
      const raise = sc === S.teacup2 ? smooth(clamp01((t - T.teacup2) / 0.5)) : 0;
      doorMan.arms[1].rotation.x = -0.5 * raise * 2.4;
      if (raise > 0) {
        teacup.position.set(0.44 - raise * 0.06, raise * 0.62, 0.1 - raise * 0.16);
        teacup.rotation.z = -raise * 0.35;
      }

      // residents
      const hoodOn = sc === S.hood;
      runner.group.visible = hoodOn;
      winRes1.group.visible = hoodOn || sc === S.party || sc === S.notParty;
      winRes2.group.visible = hoodOn;
      if (hoodOn) {
        const u = smooth(clamp01((t - T.hood) / (T.party - T.hood)));
        runner.group.position.z = lerp(-14, 7, u);
        runner.group.position.y = Math.abs(Math.sin(t * 9)) * 0.06;
        runner.group.rotation.z = Math.sin(t * 9) * 0.06;
        winRes1.group.rotation.y = -Math.PI / 2 + Math.sin(t * 3) * 0.2;
        winRes2.group.position.y = 3.4 + Math.sin(t * 5) * 0.05;
      }

      // party dressing
      party.visible = sc === S.party || sc === S.notParty;
      if (party.visible) {
        balloons.forEach((b, i) => {
          b.position.y = 3.1 + Math.sin(t * 2.2 + i * 2) * 0.14;
          b.rotation.z = Math.sin(t * 1.6 + i) * 0.16;
        });
        dancer.group.rotation.y = Math.sin(t * 3.2) * 1.4;
        dancer.group.position.y = Math.abs(Math.sin(t * 6.4)) * 0.1;
        dancer.setMood(t >= T.serious - 0.35 ? 'worried' : 'happy');
      }

      // damage / aftermath
      damage.visible = sombre;
      const workOn = sc === S.crews || sc === S.mud;
      cart.visible = workOn;
      crew1.group.visible = workOn;
      crew2.group.visible = workOn;
      mudPatches.visible = workOn;
      rubble.visible = sc === S.destruction || workOn;
      sandbags.visible = workOn;
      memorial.visible = sc === S.toll;
      brigade1.group.visible = brigade2.group.visible = sc === S.mud;
      if (damage.visible && workOn) {
        crew1.group.position.y = Math.abs(Math.sin(t * 4)) * 0.03;
        crew1.arms[1].rotation.x = -0.6 + Math.sin(t * 4) * 0.3;
        crew2.group.position.y = Math.abs(Math.sin(t * 4 + 2)) * 0.03;
      }
      // bucket hand-off (mud scene): bucket arcs between the two crew
      if (sc === S.mud) {
        const bu = (Math.sin((t - T.mud) * 3.2) + 1) / 2;
        bucketFly.visible = true;
        bucketFly.position.set(lerp(-1.3, -2.5, bu), 1.15 + Math.sin(bu * Math.PI) * 0.5, lerp(-3.4, -3.9, bu));
        bucketFly.rotation.z = (bu - 0.5) * 1.2;
        brigade1.arms[1].rotation.x = -0.6 - bu * 0.7;
        brigade2.arms[0].rotation.x = -0.6 - (1 - bu) * 0.7;
      } else {
        bucketFly.visible = false;
      }

      // party-bunting flags flutter (cheap: whole-group sway)
      if (party.visible) party.rotation.z = Math.sin(t * 2.4) * 0.008;
    }

    // ---------- DREAM ----------
    {
      const u = (t - T.dream);
      dreamCoins.forEach((c, i) => {
        const a = u * 1.8 + (i / dreamCoins.length) * Math.PI * 2;
        c.position.set(100 + Math.cos(a) * 2.6, 3.2 + Math.sin(a * 2 + i) * 0.5, -0.6 + Math.sin(a) * 1.4);
        c.rotation.z = a * 2;
      });
      dreamFoam.forEach((f, i) => {
        f.position.y = 4.3 + (i % 2) * 0.5 + Math.sin(u * 2 + i) * 0.18;
      });
      halo.material.opacity = 0.14 + Math.sin(u * 4) * 0.05;
      owner.setMood('happy');
      owner.arms[0].rotation.x = Math.sin(u * 3) * 0.4 - 0.3;
      owner.arms[1].rotation.x = -Math.sin(u * 3) * 0.4 - 0.3;
    }

    // ---------- BREWERY ----------
    {
      // foam tops breathe + bubbles rise
      for (const v of [vat2, heroVat, vat3]) {
        v.foamTop.scale.setScalar(1 + Math.sin(t * 3 + v.g.position.x) * 0.05);
        v.bubbles.forEach((b, i) => {
          const u = (t * 0.5 + i * 0.25) % 1;
          b.position.set(Math.sin(i * 2.1) * 0.16, v.h * 0.42 - 0.7 + u * 1.4, v.r * 1.06);
          b.scale.setScalar(0.7 + u * 0.6);
        });
      }

      // workers flee the shaking hall
      const flee = smooth(clamp01((t - T.struck) / 4.5));
      worker1.group.visible = t < T.burst;
      worker2.group.visible = t < T.burst;
      worker1.group.position.set(lerp(198.2, 193, flee), 0, lerp(-1.2, 2.5, flee));
      worker1.group.rotation.y = lerp(2.6, 3.6, flee);
      worker1.group.position.y = flee > 0 && flee < 1 ? Math.abs(Math.sin(t * 10)) * 0.05 : 0;
      worker2.group.position.set(lerp(202.4, 208, flee), 0, lerp(-7.5, -1, flee));
      worker2.group.rotation.y = lerp(-0.7, 0.5, flee);
      if (t < T.struck) { worker1.setMood('calm'); worker2.setMood('calm'); }
      else { worker1.setMood('worried'); worker2.setMood('worried'); }

      // business barrel stamps the ledger
      const bizOn = sc === S.business;
      biz.visible = bizOn || sc === S.struck;
      stamp.visible = bizOn;
      if (bizOn) {
        const u = Math.max(0, Math.sin((t - T.business) * 6.5));
        stamp.position.set(198.5, 0.62 + u * 0.4, -0.5);
        stamp.rotation.y = 0.4;
        bizArms[1].rotation.x = -0.5 - u * 0.7;
        bizFace.material = faceMoods.monocle;
      }

      // hero hoop: tension → snap → pieces fly
      const snapT = 28.95;
      heroHoop.visible = t < snapT;
      hoopA.visible = hoopB.visible = t >= snapT && t < T.burst + 1.5;
      if (t < snapT && t >= T.struck) {
        const j = Math.sin(t * 42) * 0.02 * clamp01((t - T.struck) / 1.5);
        heroHoop.position.set(200 + j, 3.1 + j * 0.6, -4);
        heroHoop.rotation.z = j * 2;
      } else if (t < snapT) {
        heroHoop.position.set(200, 3.1, -4);
        heroHoop.rotation.z = 0;
      } else {
        const u = clamp01((t - snapT) / 1.1);
        const eu = u * u;
        hoopA.position.set(200 + Math.cos(0.6) * eu * 6, 3.1 + Math.sin(u * Math.PI) * 1.6 - eu * 2.6, -4 + Math.sin(0.6) * eu * 6);
        hoopA.rotation.z = eu * 7;
        hoopB.position.set(200 - Math.cos(0.4) * eu * 5, 3.1 + Math.sin(u * Math.PI) * 1.1 - eu * 2.2, -4 - Math.sin(0.4) * eu * 5);
        hoopB.rotation.z = -eu * 6;
        hoopA.visible = hoopB.visible = u < 1;
      }

      // leak trickle
      const leakOn = t >= T.leak && t < T.burst;
      trickle.visible = puddle.visible = leakOn;
      if (leakOn) {
        const u = clamp01((t - T.leak) / 1.6);
        trickle.scale.y = 0.4 + u * 0.6;
        puddle.scale.setScalar(0.3 + u * 1.0);
      }

      // the burst
      const burstOn = t >= T.burst && t < DURATION;
      heroVat.body.visible = t < T.burst;
      beerCol.visible = burstOn && t < T.burst + 2.2;
      staves.forEach((st) => {
        st.visible = burstOn && t < T.chain + 1;
        if (st.visible) {
          const u = clamp01((t - T.burst) / 1.4);
          const eu = u * u;
          const a = st.userData.a;
          st.position.set(
            200 + Math.cos(a) * (1.5 + eu * 7),
            heroVat.h / 2 + Math.sin(u * Math.PI) * 2.4 - eu * 1.5,
            -4 + Math.sin(a) * (1.5 + eu * 7),
          );
          st.rotation.set(u * 5 * Math.cos(a), a, u * 6 * Math.sin(a));
        }
      });
      if (beerCol.visible) {
        const u = clamp01((t - T.burst) / 2.0);
        beerCol.scale.set(1 - u * 0.85, 1 - u * 0.5, 1 - u * 0.85);
        beerCol.position.y = 2.6 - u * 1.0;
      }
      burstFoam.visible = burstOn && t < T.burst + 1.6;
      if (burstFoam.visible) {
        const u = clamp01((t - T.burst) / 1.6);
        burstFoam.scale.setScalar(0.4 + smooth(u) * 2.4);
        burstFoam.position.y = 1.6 + u * 0.8;
      }
      brewWave.visible = t >= T.burst + 0.7 && t < T.chain + 0.5;
      if (brewWave.visible) {
        const u = clamp01((t - T.burst - 0.7) / (T.chain + 0.5 - T.burst - 0.7));
        brewWave.position.set(200, 1.0, lerp(-4, 7, smooth(u)));
        brewWave.scale.setScalar(1 + u * 0.5);
      }
      brewFloor.visible = t >= T.burst + 0.4;
      if (brewFloor.visible) {
        const u = clamp01((t - T.burst - 0.4) / 3);
        brewFloor.material.map.offset.y = -t * 0.08;
        brewFloor.scale.setScalar(0.3 + smooth(u) * 0.7);
      }

      // chain reaction: vats 2 and 3 topple in turn
      const topple2 = smooth(clamp01((t - (T.chain + 0.4)) / 1.0));
      const topple3 = smooth(clamp01((t - (T.chain + 1.6)) / 1.0));
      vat2.g.rotation.z = -topple2 * 1.35;
      vat2.g.position.y = Math.sin(topple2 * Math.PI) * 0.2;
      vat3.g.rotation.z = topple3 * 1.35;
      vat3.g.position.y = Math.sin(topple3 * Math.PI) * 0.2;
      vat2.foamTop.visible = !(t >= T.chain + 0.4 && topple2 >= 0.5);
      vat3.foamTop.visible = !(t >= T.chain + 1.6 && topple3 >= 0.5);
    }

    // ---------- NEWSPAPER ----------
    {
      const u = clamp01((t - T.headline) / (T.strange - T.headline));
      const e = smooth(clamp01(u * 2.4));
      paper.rotation.y = lerp(-4.6, 0.1, e);
      paper.rotation.x = lerp(0.5, 0.04, e);
      paper.position.y = 2.6 + Math.sin(u * Math.PI) * 0.5;
      paper.scale.setScalar(lerp(0.5, 0.82, e) * (1 + Math.sin(u * Math.PI) * 0.05));
      newsBarrel.rotation.y = t * 0.3;
    }

    // ---------- SUSPICIOUS BARREL ----------
    {
      const u = t - T.strange;
      sBarrel1.face.material = faceMoods.sideEye;
      sBarrel2.face.material = faceMoods.calm;
      sBarrel1.g.rotation.y = 0.7 + Math.sin(u * 1.4) * 0.08;
      sBarrel3.rotation.x = Math.sin(u * 2) * 0.05;
      lampGlow.material.emissiveIntensity = 1.0 + Math.sin(u * 8) * 0.15;
    }

    // ---------- pass-2 dressing animation (all pure f(t)) ----------
    {
      const dryish = [0, 1, 2, 3, 6, 7, 8, 9, 40, 41, 42, 43, 44].includes(sc);
      smokePuffs.forEach((p, i) => {
        const u = ((t * 0.15) + i * 0.19) % 1;
        p.visible = dryish;
        p.position.y = p.userData.y0 + u * 2.4;
        p.material.opacity = 0.32 * (1 - u) * Math.min(1, u * 6);
        p.scale.setScalar(1.0 + u * 1.7);
      });
      birds.forEach((b, i) => {
        b.visible = [0, 1, 2, 40, 41].includes(sc);
        const a = t * 0.35 + i * 2.1;
        b.position.set(Math.cos(a) * 5.5, 8.6 + Math.sin(a * 1.7 + i) * 0.7, -18 + Math.sin(a) * 4);
        b.rotation.y = -a;
        b.userData.wings[0].rotation.z = 0.5 + Math.sin(t * 7 + i) * 0.25;
        b.userData.wings[1].rotation.z = -0.5 - Math.sin(t * 7 + i) * 0.25;
      });
      laundry.forEach((c, i) => {
        c.visible = [0, 1, 2, 3, 40, 41, 42].includes(sc);
        c.rotation.x = Math.sin(t * 1.6 + i * 1.3) * 0.16;
        c.rotation.z = Math.sin(t * 1.1 + i) * 0.05;
      });
      stall.visible = [0, 1, 2, 3, 40, 41, 42].includes(sc);
      // gas lamps: brighter when the mood drops
      const glowBase = sombre || dark ? 0.85 : 0.3;
      lampGlows.forEach((g, i) => {
        g.material.opacity = glowBase * (0.86 + 0.14 * Math.sin(t * 9 + i * 2));
      });
      // calendar page: flutter + flip on the 1814 insert
      const calU = sc === S.year1814 ? clamp01((t - T.year1814) / (T.brewery - T.year1814))
        : (t >= T.brewery ? 1 : 0);
      calPage.rotation.y = -Math.PI / 2 + Math.sin(t * 3.2) * 0.05
        - smooth(clamp01((calU - 0.55) / 0.45)) * 1.15;
      // Drowned Rat sign swing (bigger on its insert)
      pubSign.rotation.y = -Math.PI / 2 + Math.sin(t * 1.7) * 0.05
        + (sc === S.pubSign ? Math.sin(t * 3.4) * 0.1 : 0);
      // memorial candle flames
      candleFlames.forEach((f, i) => {
        f.scale.set(0.14 + Math.sin(t * 11 + i * 2.4) * 0.03, 0.22 + Math.sin(t * 9 + i) * 0.05, 1);
      });
      // umbrella resident ducks the spray
      umbrellaRes.group.visible = sc === S.surprise;
      if (umbrellaRes.group.visible) {
        const duck = Math.max(0, Math.sin((t - T.surprise) * 4.2));
        umbrellaRes.group.position.y = -duck * 0.14;
        umbrellaGrp.rotation.z = 0.28 * Math.sin(t * 3.1) - duck * 0.3;
      }
      // party-hat resident on the notParty close-up
      hatRes.group.visible = sc === S.notParty;
      if (hatRes.group.visible) {
        hatRes.group.position.y = Math.abs(Math.sin(t * 3.4)) * 0.05;
        hatRes.setMood('worried');
      }
      winHat.visible = sc === S.party || sc === S.notParty;
      // walkers ping-pong the street (dry scenes)
      walkers.forEach((w, i) => {
        // always compute (pure f(t)); visibility is a separate flag so scrubs stay clean
        const ph = ((t * 0.13) + i * 0.5) % 1;
        const tri = ph < 0.5 ? ph * 2 : 2 - ph * 2;
        w.group.position.x = lerp(-3.2, 3.2, tri);
        w.group.rotation.y = ph < 0.5 ? Math.PI / 2 : -Math.PI / 2;
        w.group.position.y = Math.abs(Math.sin(t * 7 + i)) * 0.045;
        const legs = w.group.children.filter((c) => c.name === 'leg');
        legs.forEach((lg, li) => { lg.rotation.x = Math.sin(t * 7 + li * Math.PI + i) * 0.55; });
        w.group.visible = WALK_SCENES.has(sc);
      });
      // floating debris rides the flood
      floatGroup.visible = FLOOD_SCENES.has(sc);
      if (floatGroup.visible) {
        const fy = Math.max(flood.position.y, 0.2);
        floatItems.forEach((it) => {
          const u = ((t - T.flood) * it.sp + it.ph) % 1;
          it.m.position.set(
            it.x + Math.sin(t * 0.7 + it.ph * 6) * 0.5,
            fy + 0.16 + Math.sin(t * 2 + it.ph * 5) * 0.06,
            lerp(-30, 8, u),
          );
          it.m.rotation.y = t * 0.4 + it.ph * 3;
        });
      }
      // pressure gauge: idle → sweep on the insert → red-line → drops at the snap
      let ga = -0.9;
      if (t >= T.vatGauge && t < T.business) {
        const gu = smooth(clamp01((t - T.vatGauge) / (T.business - T.vatGauge)));
        ga = lerp(-0.9, 1.15, gu) + Math.sin(t * 18) * 0.05 * gu;
      } else if (t >= T.business && t < T.snap + 0.05) {
        ga = 1.15 + Math.sin(t * 22) * 0.07;
      } else if (t >= T.snap + 0.05) {
        ga = -1.35;
      }
      gaugeNeedle.rotation.z = ga;
      // furnace breathes
      furnaceDoor.material.emissiveIntensity = 0.75 + Math.sin(t * 7.3) * 0.2 + Math.sin(t * 17) * 0.1;
      furnaceGlow.material.opacity = 0.5 + Math.sin(t * 7.3) * 0.12;
      // hoisted barrel sways on the pulley
      pulley.rotation.z = Math.sin(t * 0.9) * 0.05;
      // hogsheads tip + gush (smash + cascade beats)
      const tip1 = smooth(clamp01((t - 34.55) / 0.7));
      hog1.g.rotation.z = -tip1 * 1.35;
      hog1.g.position.y = Math.sin(tip1 * Math.PI) * 0.15;
      hog1.gush.visible = tip1 > 0.4 && t < 36.4;
      if (hog1.gush.visible) hog1.gush.scale.setScalar(0.5 + smooth(clamp01((t - 34.9) / 1.2)) * 1.6);
      const tip2 = smooth(clamp01((t - 37.85) / 0.7));
      hog2.g.rotation.z = tip2 * 1.35;
      hog2.g.position.y = Math.sin(tip2 * Math.PI) * 0.15;
      hog2.gush.visible = tip2 > 0.4 && t < 39.4;
      if (hog2.gush.visible) hog2.gush.scale.setScalar(0.5 + smooth(clamp01((t - 38.2) / 1.2)) * 1.6);
      // quill scratches while the barrel does business
      quill.rotation.z = 0.7 + ((t >= T.business && t < T.struck) ? Math.sin(t * 9) * 0.14 : 0);
      // printing press cycles on the legacy scenes
      const pressOn = NEWS_SCENES.has(sc);
      pressWheel.rotation.z = pressOn ? t * 2.2 : 0;
      if (pressOn) {
        pressRoll1.rotation.x = t * 3.0;
        pressRoll2.rotation.x = -t * 3.0;
        pressLever.rotation.z = Math.sin(t * 4.4) * 0.12;
        pressman.arms[0].rotation.x = -0.6 + Math.sin(t * 4.4) * 0.5;
        pressman.arms[1].rotation.x = -0.6 - Math.sin(t * 4.4) * 0.5;
        pressman.group.position.y = Math.abs(Math.sin(t * 4.4)) * 0.04;
      }
      flyPapers.forEach((fp, i) => {
        fp.visible = pressOn;
        if (!fp.visible) return;
        fp.position.set(
          299.5 + i + Math.sin(t * 0.9 + i * 2.1) * 1.5,
          2.6 + i * 0.5 + Math.sin(t * 1.3 + i) * 0.7,
          -0.6 + Math.cos(t * 0.8 + i * 1.7) * 1.3,
        );
        fp.rotation.set(t * 0.7 + i, t * 0.9 + i * 2, Math.sin(t + i));
      });
      // wall clock hands sweep (pivot-corrected)
      const ma = -t * 0.5, ha = -t * 0.042;
      clockMin.rotation.z = ma;
      clockMin.position.set(-Math.sin(ma) * 0.13, Math.cos(ma) * 0.13, 0.07);
      clockHr.rotation.z = ha;
      clockHr.position.set(-Math.sin(ha) * 0.08, Math.cos(ha) * 0.08, 0.08);
      // London pin pulses on the map
      mapPin.material.opacity = 0.75 + Math.sin(t * 4) * 0.25;
      mapPin.scale.setScalar(0.45 + Math.sin(t * 4) * 0.1);
    }
  }

  function vis() {
    const sc = sceneAt(lastT);
    return {
      _street: street.visible,
      _dream: dream.visible,
      _brewery: brewery.visible,
      _news: news.visible,
      _strange: strange.visible,
      _wave: wave.visible,
      _flood: flood.visible,
      _party: party.visible,
      _damage: damage.visible,
      _cart: cart.visible,
      _heroHoop: heroHoop.visible,
      _staves: staves[0].visible,
      _brewWave: brewWave.visible,
      _paper: news.visible,
      _dancer: party.visible,
      _walkers: walkers[0].group.visible,
      _press: NEWS_SCENES.has(sc),
      _candles: memorial.visible,
      _float: floatGroup.visible,
      _hat: hatRes.group.visible,
      scene: sc,
    };
  }

  let lastT = 0;
  let meshCount = 0;
  root.traverse((o) => { if (o.isMesh) meshCount++; });

  function stats() { return { meshes: meshCount }; }

  // pure snapshot for the scrub-order regression
  function stateDump() {
    const t = lastT;
    const sc = sceneAt(t);
    return {
      sc,
      waveZ: wave.visible ? +wave.position.z.toFixed(3) : null,
      floodY: flood.visible ? +flood.position.y.toFixed(3) : null,
      hoop: heroHoop.visible ? 1 : hoopA.visible ? 2 : 0,
      stave0: staves[0].visible ? staves[0].position.toArray().map((v) => +v.toFixed(2)) : null,
      vat2r: +vat2.g.rotation.z.toFixed(3),
      vat3r: +vat3.g.rotation.z.toFixed(3),
      paperR: news.visible ? +paper.rotation.y.toFixed(3) : null,
      runnerZ: runner.group.visible ? +runner.group.position.z.toFixed(3) : null,
      stampY: stamp.visible ? +stamp.position.y.toFixed(3) : null,
      mood: doorMan.face.material.uuid.slice(0, 8),
      walk: +walkers[0].group.position.x.toFixed(3),
      sig: +pubSign.rotation.y.toFixed(3),
      cal: +calPage.rotation.y.toFixed(3),
      press: +pressWheel.rotation.z.toFixed(3),
      gauge: +gaugeNeedle.rotation.z.toFixed(3),
    };
  }

  function setCameraRef() { /* blob shadows are texture-based; no ref needed */ }

  // wrapper keeps lastT fresh for vis/stateDump
  const baseUpdate = update;
  function updateWrapped(t, s) {
    lastT = t;
    baseUpdate(t, s);
  }

  return { scene, root, update: updateWrapped, vis, stats, stateDump, setCameraRef };
}
