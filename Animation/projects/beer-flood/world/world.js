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
  street: 0, wave: 1, dream: 2, nightmare: 3, brewery: 4, vats: 5,
  business: 6, struck: 7, hoop: 8, leak: 9, burst: 10, chain: 11,
  flood: 12, door: 13, hood: 14, party: 15, serious: 16, aftermath: 17,
  headline: 18, strange: 19, callback: 20, seconds: 21,
};

const STREET_SCENES = new Set([0, 1, 3, 4, 12, 13, 14, 15, 16, 17, 20, 21]);
const BREWERY_SCENES = new Set([5, 6, 7, 8, 9, 10, 11]);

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
  const signTex = A.signTex('THE GOLDEN KEG', { bg: '#4a2f14', fg: '#f2d9a0' });
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.8, side: THREE.DoubleSide });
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

  // ---- THE WAVE (stylised curl) ----
  const wave = new THREE.Group();
  street.add(wave);
  const waveBodyMat = new THREE.MeshStandardMaterial({
    map: A.beerTex(), color: 0xdb9433, roughness: 0.3, emissive: 0x3a2205, emissiveIntensity: 0.35,
  });
  for (const [sx, sy, sz, r, wy] of [[0, 1.3, 0, 2.3, 0], [-1.7, 1.0, -0.4, 1.7, -0.1], [1.7, 1.0, -0.4, 1.7, -0.1], [0, 2.1, -0.7, 1.6, 0]]) {
    const s = mesh(new THREE.SphereGeometry(r, 16, 12), waveBodyMat, sx, wy + sy * 0.4, sz, wave);
    s.scale.set(1.25, 0.85, 1.0);
  }
  // crest curl
  const crest = mesh(new THREE.TorusGeometry(1.7, 0.75, 10, 22, Math.PI * 1.15), waveBodyMat, 0, 2.6, 0.5, wave);
  crest.rotation.x = Math.PI / 2 + 0.5;
  crest.rotation.z = Math.PI * 0.92;
  // foam cluster
  const foamBits = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 1.15 + Math.PI * 0.92;
    const fx = Math.cos(a) * 1.7;
    const fy = 2.6 + Math.sin(a) * 1.15;
    const f = mesh(new THREE.SphereGeometry(0.34 + (i % 3) * 0.1, 10, 8), M.foam, fx, fy, 0.5, wave);
    foamBits.push(f);
  }
  for (let i = 0; i < 6; i++) {
    const f = mesh(new THREE.SphereGeometry(0.26 + (i % 2) * 0.12, 10, 8), M.foam,
      -2.6 + i * 1.05, 0.5 + (i % 2) * 0.3, 0.9 + (i % 3) * 0.4, wave);
    foamBits.push(f);
  }
  // splash droplets
  const drops = [];
  for (let i = 0; i < 8; i++) {
    const d = mesh(new THREE.SphereGeometry(0.12, 8, 6), M.foam,
      -2 + (i % 4) * 1.3, 3.2 + (i % 3) * 0.5, 0.2 + (i % 2) * 0.7, wave);
    drops.push(d);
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
  // per-frame updates (all pure functions of t)
  // ============================================================
  const allPersons = [];
  root.traverse((o) => { if (o.userData.person) allPersons.push(o.userData.person); });

  function update(t, s) {
    const sc = s?.scene ?? sceneAt(t);

    // ---------- visibility ----------
    street.visible = STREET_SCENES.has(sc);
    dream.visible = sc === S.dream;
    brewery.visible = BREWERY_SCENES.has(sc);
    news.visible = sc === S.headline;
    strange.visible = sc === S.strange;

    // lights per scene mood
    const sombre = sc === S.serious || sc === S.aftermath;
    const dark = sc === S.headline || sc === S.strange;
    const inBrew = BREWERY_SCENES.has(sc);
    sun.intensity = sombre ? 0.42 : dark ? 0.35 : inBrew ? 0.55 : sc === S.dream ? 0.5 : 1.05;
    sun.color.set(sombre ? 0xbcc7d4 : inBrew || sc === S.dream ? 0xffe6c0 : 0xfff1dd);
    hemi.intensity = sombre ? 0.45 : dark ? 0.35 : inBrew ? 0.5 : 0.75;
    dreamLight.intensity = sc === S.dream ? 1.6 : 0;
    brewLight.intensity = inBrew ? 1.3 : 0;
    lampLight.intensity = sc === S.strange ? 1.5 : 0;
    newsLight.intensity = sc === S.headline ? 18 : 0;
    scene.fog.near = dark ? 18 : 46;
    scene.fog.far = dark ? 60 : 130;

    // ---------- STREET ----------
    {
      // wave choreography (pure f(t))
      let wx = 0, wy = 1.1, wz = -30, wrot = 0, wscale = 1;
      if (sc === S.street) {
        const u = clamp01((t - 1.2) / 1.8);
        wz = lerp(-30, -24, u); wy = 1.0; wscale = 0.9;
      } else if (sc === S.wave) {
        const u = smooth(clamp01((t - T.wave) / (T.dream - T.wave)));
        wz = lerp(-24, -6.5, u); wy = 1.15; wscale = lerp(0.9, 1.15, u);
      } else if (sc === S.nightmare) {
        const u = clamp01((t - T.nightmare) / 2.2);
        wx = 3.4; wz = -3.6; wy = 1.7 + Math.sin(t * 5) * 0.12;
        wrot = -0.55; wscale = 1.35;
      } else if (sc === S.flood) {
        const u = smooth(clamp01((t - T.flood) / (T.door - T.flood)));
        wz = lerp(-27, -9, u); wy = 1.3; wscale = 1.25;
      } else if (sc === S.door) {
        const u = smooth(clamp01((t - T.door) / (T.hood - T.door)));
        wz = lerp(-9, 3.2, u); wy = 1.35; wscale = 1.3;
      } else if (sc === S.hood) {
        const u = clamp01((t - T.hood) / 2.5);
        wz = lerp(3.2, 6.5, u); wy = 1.4; wscale = 1.3;
      } else if (sc === S.callback) {
        const u = clamp01((t - T.callback) / (T.seconds - T.callback));
        wz = lerp(-27, -21, u); wy = 1.0; wscale = 0.95;
      } else if (sc === S.seconds) {
        const u = smooth(clamp01((t - T.seconds) / (DURATION - T.seconds)));
        wz = lerp(-21, -7, u); wy = 1.15; wscale = lerp(0.95, 1.2, u);
      }
      const waveOn = [S.street, S.wave, S.nightmare, S.flood, S.door, S.hood, S.callback, S.seconds].includes(sc);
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
        const rise = smooth(clamp01((t - T.flood) / 8));
        fy = lerp(-0.4, 1.18, rise);
      } else if (t >= T.serious && t < DURATION) {
        const ebb = smooth(clamp01((t - T.serious) / 4));
        fy = lerp(0.9, 0.16, ebb);
        murky = t >= T.serious;
      }
      const floodOn = t >= T.flood && t < DURATION && sc !== S.callback && sc !== S.seconds
        && sc !== S.dream && !BREWERY_SCENES.has(sc) && sc !== S.headline && sc !== S.strange;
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
      if (t >= T.door && t < T.hood) {
        doorMan.setMood(t >= 47.0 ? 'shock' : 'worried');
        // teacup flies at the splash
        const u = clamp01((t - 47.15) / 0.9);
        if (u > 0 && u < 1) {
          teacup.position.set(u * -1.4, Math.sin(u * Math.PI) * 1.6, u * -0.8);
          teacup.rotation.z = u * 7;
        } else {
          teacup.position.set(0, 0, 0);
          teacup.rotation.z = 0;
          teacup.visible = u === 0;
        }
      } else if (sc === S.hood || sc === S.party || sc === S.serious || sc === S.aftermath) {
        doorMan.setMood('worried');
        teacup.position.set(0, 0, 0); teacup.rotation.z = 0; teacup.visible = true;
      } else {
        doorMan.setMood('calm');
        teacup.position.set(0, 0, 0); teacup.rotation.z = 0; teacup.visible = true;
      }

      // residents
      const hoodOn = sc === S.hood;
      runner.group.visible = hoodOn;
      winRes1.group.visible = hoodOn || sc === S.party;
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
      party.visible = sc === S.party;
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
      damage.visible = sc === S.serious || sc === S.aftermath;
      const after = sc === S.aftermath;
      cart.visible = after;
      crew1.group.visible = after;
      crew2.group.visible = after;
      mudPatches.visible = after;
      if (damage.visible) {
        // crew shuffles buckets
        if (after) {
          crew1.group.position.y = Math.abs(Math.sin(t * 4)) * 0.03;
          crew1.arms[1].rotation.x = -0.6 + Math.sin(t * 4) * 0.3;
        }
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
      const snapT = 28.6;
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
