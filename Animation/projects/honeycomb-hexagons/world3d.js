// Vast, richly detailed Carrington-inspired 3D World for
// "Why Are Honeycombs Made of Perfect Hexagons?" (Mr. Syn)
// 600x640 rolling valley & distant mountain ridges, winding creek, 320 instanced
// trees, 450 wildflowers, rustic apiary barn & Langstroth hives, twin towering
// honeycomb canyon walls, dripping honey stalactites, 14 live worker bees, and
// 6 seamlessly connected 3D story zones.

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { cameraAt } from './direction.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeInOut = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

function seedRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function terrainHeight(x, z) {
  const valley = Math.sin(x * 0.025) * Math.cos(z * 0.025) * 2.2 + Math.sin(x * 0.07 + z * 0.05) * 0.55;
  const edgeDist = Math.max(0, Math.abs(x) - 55);
  const mountains = Math.pow(edgeDist / 45, 1.8) * 18;
  return -4.5 + valley + mountains;
}

function createMeadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  const rng = seedRandom(402859);
  ctx.fillStyle = '#58783e';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 24000; i++) {
    const g = 90 + Math.floor(rng() * 72);
    ctx.fillStyle = `rgba(${g - 18},${g + 18},${g - 38},${0.16 + rng() * 0.32})`;
    ctx.fillRect(rng() * 512, rng() * 512, 1 + rng() * 2.5, 2 + rng() * 8);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(44, 44);
  return tex;
}

function createSkyDome() {
  const c = document.createElement('canvas');
  c.width = 32; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, '#1d4ed8');
  g.addColorStop(0.38, '#38bdf8');
  g.addColorStop(0.68, '#fde68a');
  g.addColorStop(1.0, '#fef3c7');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.SphereGeometry(360, 24, 16),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })
  );
}

function createInstancedForest(scene) {
  const rng = seedRandom(4201859);
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x65503c });
  const oakMat = new THREE.MeshLambertMaterial({ color: 0x4b743f });
  const pineMat = new THREE.MeshLambertMaterial({ color: 0x2d5a3c });
  const count = 320;
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.32, 4.0, 7), trunkMat, count);
  const oaks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.9, 1), oakMat, count);
  const pines = new THREE.InstancedMesh(new THREE.ConeGeometry(1.6, 5.2, 7), pineMat, count);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  let placed = 0, oakIdx = 0, pineIdx = 0;
  for (let i = 0; i < count * 4 && placed < count; i++) {
    const x = (rng() - 0.5) * 320;
    const z = 70 - rng() * 320;
    if (Math.abs(x) < 19) continue;
    const s = 0.85 + rng() * 1.35;
    const y = terrainHeight(x, z);
    dummy.position.set(x, y + 2.0 * s, z);
    dummy.scale.set(s, s, s);
    dummy.rotation.y = rng() * Math.PI * 2;
    dummy.updateMatrix();
    trunks.setMatrixAt(placed, dummy.matrix);

    if (rng() > 0.45) {
      dummy.position.set(x, y + 4.4 * s, z);
      dummy.scale.set(s * 1.15, s * (0.9 + rng() * 0.45), s * 1.15);
      dummy.updateMatrix();
      oaks.setMatrixAt(oakIdx, dummy.matrix);
      color.setHSL(0.26 + (rng() - 0.5) * 0.06, 0.44, 0.30 + rng() * 0.16);
      oaks.setColorAt(oakIdx, color);
      oakIdx++;
    } else {
      dummy.position.set(x, y + 4.8 * s, z);
      dummy.scale.set(s, s * 1.15, s);
      dummy.updateMatrix();
      pines.setMatrixAt(pineIdx, dummy.matrix);
      color.setHSL(0.36 + (rng() - 0.5) * 0.05, 0.40, 0.24 + rng() * 0.12);
      pines.setColorAt(pineIdx, color);
      pineIdx++;
    }
    placed++;
  }
  trunks.count = placed; oaks.count = oakIdx; pines.count = pineIdx;
  trunks.instanceMatrix.needsUpdate = oaks.instanceMatrix.needsUpdate = pines.instanceMatrix.needsUpdate = true;
  if (oaks.instanceColor) oaks.instanceColor.needsUpdate = true;
  if (pines.instanceColor) pines.instanceColor.needsUpdate = true;
  scene.add(trunks, oaks, pines);
}

function createWildflowers(scene) {
  const rng = seedRandom(99123);
  const count = 450;
  const flowers = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(0.24, 0),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
    count
  );
  const palette = [0xfef08a, 0xf472b6, 0x38bdf8, 0xfb923c, 0xffffff, 0xc084fc];
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const x = (rng() - 0.5) * 85;
    const z = 42 - rng() * 88;
    const y = terrainHeight(x, z) + 0.35;
    dummy.position.set(x, y, z);
    dummy.scale.setScalar(0.6 + rng() * 0.95);
    dummy.updateMatrix();
    flowers.setMatrixAt(i, dummy.matrix);
    col.setHex(palette[i % palette.length]);
    flowers.setColorAt(i, col);
  }
  flowers.instanceMatrix.needsUpdate = true;
  flowers.instanceColor.needsUpdate = true;
  scene.add(flowers);
}

function createApiaryVillage(scene) {
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb4834e, roughness: 0.78 });
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.72 });
  const barnMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.75 });

  // Rustic Apiary Barn overlooking the meadow
  const barn = new THREE.Group();
  barn.position.set(-16, terrainHeight(-16, 12) + 2.6, 12);
  barn.rotation.y = 0.42;
  barn.add(new THREE.Mesh(new THREE.BoxGeometry(8.5, 5.2, 6.5), barnMat));
  const barnRoof = new THREE.Mesh(new THREE.ConeGeometry(6.4, 3.2, 4), darkWood);
  barnRoof.position.y = 4.2;
  barnRoof.rotation.y = Math.PI / 4;
  barn.add(barnRoof);
  scene.add(barn);

  // Langstroth wooden apiary hives flanking the approach
  [[-7.2, 6.5], [7.2, 7.2], [-9.2, -2.5], [9.2, -3.0], [-11.5, 16.0], [11.0, 14.5]].forEach(([x, z]) => {
    const hive = new THREE.Group();
    hive.position.set(x, terrainHeight(x, z) + 0.4, z);
    hive.rotation.y = x < 0 ? 0.35 : -0.35;
    for (let tier = 0; tier < 3; tier++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.78, 2.1), woodMat);
      b.position.y = tier * 0.82;
      hive.add(b);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.24, 2.45), darkWood);
    roof.position.y = 2.52;
    hive.add(roof);
    scene.add(hive);
  });

  // Split-rail wooden fences lining the meadow trail
  [-12.5, 12.5].forEach(x => {
    for (let z = 28; z >= -8; z -= 4.5) {
      const y = terrainHeight(x, z);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.8, 0.22), darkWood);
      post.position.set(x, y + 0.9, z);
      scene.add(post);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 4.5), woodMat);
      rail.position.set(x, y + 1.35, z - 2.25);
      scene.add(rail);
    }
  });
}

function makeHexPrism(radius, depth, mat, morph = 1) {
  const shape = new THREE.Shape();
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2 - Math.PI / 6;
    const sector = ((a + Math.PI / 6) % (Math.PI / 3) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6;
    const hexR = (radius * Math.cos(Math.PI / 6)) / Math.cos(sector);
    const r = radius * (1 - morph) + hexR * morph;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 2,
  });
  geo.center();
  return new THREE.Mesh(geo, mat);
}

function createDetailedBee(opts = {}) {
  const { glasses = true, hasCap = true } = opts;
  const bee = new THREE.Group();
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42, metalness: 0.08 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55, metalness: 0.1 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const wingMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe, transparent: true, opacity: 0.62, roughness: 0.08, metalness: 0.1, side: THREE.DoubleSide
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.8 });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 20), yellowMat);
  head.position.set(0, 0.1, 0.95);
  bee.add(head);

  const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.74, 24, 20), darkMat);
  thorax.scale.set(0.95, 0.92, 1.08);
  thorax.position.set(0, 0.08, 0.1);
  bee.add(thorax);

  const abd = new THREE.Mesh(new THREE.SphereGeometry(0.85, 28, 22), yellowMat);
  abd.scale.set(0.95, 0.92, 1.32);
  abd.position.set(0, -0.02, -0.95);
  bee.add(abd);

  [-0.55, -0.95, -1.35].forEach(z => {
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.11, 12, 28), darkMat);
    stripe.position.set(0, -0.02, z);
    stripe.scale.set(0.96, 0.93, 1.0);
    bee.add(stripe);
  });

  const stinger = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 12), darkMat);
  stinger.rotation.x = -Math.PI / 2;
  stinger.position.set(0, -0.04, -2.18);
  bee.add(stinger);

  [-0.24, 0.24].forEach(x => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), whiteMat);
    eye.position.set(x, 0.2, 1.44);
    bee.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkMat);
    pupil.position.set(x, 0.2, 1.58);
    bee.add(pupil);
  });

  [-1, 1].forEach(s => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(s * 0.18, 0.62, 1.15),
      new THREE.Vector3(s * 0.42, 1.08, 1.45),
      new THREE.Vector3(s * 0.62, 1.02, 1.68)
    );
    bee.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.035, 8, false), darkMat));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), darkMat);
    tip.position.set(s * 0.62, 1.02, 1.68);
    bee.add(tip);
  });

  [-0.4, 0, 0.4].forEach((z, idx) => {
    [-1, 1].forEach(s => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.62, 8), darkMat);
      leg.position.set(s * 0.48, -0.62, z - 0.15);
      leg.rotation.z = s * 0.45;
      leg.rotation.x = (idx - 1) * 0.2;
      bee.add(leg);
    });
  });

  const wings = [];
  const wingGeo = new THREE.SphereGeometry(0.68, 18, 12);
  wingGeo.scale(1.35, 0.08, 0.58);
  [[-1, 0.25], [1, 0.25], [-1, -0.22], [1, -0.22]].forEach(([s, z], i) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.36, 0.62, z);
    const w = new THREE.Mesh(wingGeo, wingMat);
    w.position.set(s * 0.65, 0, 0);
    w.scale.setScalar(i >= 2 ? 0.78 : 1.0);
    pivot.add(w);
    bee.add(pivot);
    wings.push({ pivot, side: s, phase: i >= 2 ? 0.5 : 0 });
  });

  if (glasses) {
    const gGroup = new THREE.Group();
    gGroup.position.set(0, 0.2, 1.56);
    [-0.24, 0.24].forEach(x => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.028, 10, 24), darkMat);
      rim.position.x = x;
      gGroup.add(rim);
    });
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 8), darkMat);
    bridge.rotation.z = Math.PI / 2;
    gGroup.add(bridge);
    bee.add(gGroup);
  }

  const cap = new THREE.Group();
  if (hasCap) {
    cap.add(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.40, 0.22, 16), darkMat));
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.07, 0.98), darkMat);
    board.position.y = 0.14;
    board.rotation.y = Math.PI / 4;
    cap.add(board);
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), goldMat);
    btn.position.y = 0.2;
    cap.add(btn);
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.045, 0.45, 8), goldMat);
    tassel.position.set(0.45, -0.05, 0.15);
    tassel.rotation.z = 0.35;
    cap.add(tassel);
    cap.position.set(0, 2.4, 0.95);
    cap.visible = false;
    bee.add(cap);
  }

  bee.userData = { wings, cap };
  return bee;
}

export function createVastHoneycombWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth || 540, canvas.clientHeight || 960, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xd8e8f8, 0.0065);

  const camera = new THREE.PerspectiveCamera(48, 9 / 16, 0.1, 600);
  camera.position.set(0, 5, 24);

  const skyDome = createSkyDome();
  scene.add(skyDome);

  scene.add(new THREE.HemisphereLight(0xfffbeb, 0x3f6212, 1.05));
  const key = new THREE.DirectionalLight(0xfff3c4, 1.95);
  key.position.set(18, 32, 22);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x38bdf8, 0.78);
  rim.position.set(-14, 10, -12);
  scene.add(rim);

  // Vast 600x640 rolling valley & distant mountain ridges
  const terrainGeo = new THREE.PlaneGeometry(600, 640, 80, 80);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i), z = posAttr.getZ(i) - 100;
    posAttr.setY(i, terrainHeight(x, z));
  }
  terrainGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(terrainGeo, new THREE.MeshLambertMaterial({ map: createMeadowTexture() }));
  terrain.position.z = -100;
  scene.add(terrain);

  createInstancedForest(scene);
  createWildflowers(scene);
  createApiaryVillage(scene);

  const honeyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b, emissive: 0x78350f, emissiveIntensity: 0.24,
    roughness: 0.18, metalness: 0.14, clearcoat: 0.88, clearcoatRoughness: 0.12
  });
  const warmWaxMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.35,
    roughness: 0.28, metalness: 0.05, clearcoat: 0.55
  });
  const circleMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.28, metalness: 0.2 });
  const squareMat = new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.3, metalness: 0.15 });
  const triMat = new THREE.MeshStandardMaterial({ color: 0xa78bfa, roughness: 0.3, metalness: 0.15 });
  const gapMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85 });

  // 1200 floating golden pollen motes across entire world
  const pollenGeo = new THREE.BufferGeometry();
  const pollenPos = new Float32Array(1200 * 3);
  for (let i = 0; i < 1200; i++) {
    pollenPos[i * 3] = (Math.random() - 0.5) * 44;
    pollenPos[i * 3 + 1] = -2 + Math.random() * 22;
    pollenPos[i * 3 + 2] = 32 - Math.random() * 238;
  }
  pollenGeo.setAttribute('position', new THREE.BufferAttribute(pollenPos, 3));
  const pollen = new THREE.Points(
    pollenGeo,
    new THREE.PointsMaterial({ color: 0xfef08a, size: 0.18, transparent: true, opacity: 0.78 })
  );
  scene.add(pollen);

  // Twin Towering Honeycomb Canyon Walls & Dripping Honey Stalactites (z = -16 to -196)
  const archMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.52, metalness: 0.18 });
  const dropGeo = new THREE.ConeGeometry(0.28, 1.3, 8);
  dropGeo.rotateX(Math.PI);
  for (let z = -16; z >= -196; z -= 14) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(12.2, 0.42, 8, 6), archMat);
    arch.position.set(0, 1.2, z);
    arch.rotation.z = Math.PI / 6;
    scene.add(arch);

    // Honey droplets hanging from top of arch
    for (let dx = -3; dx <= 3; dx += 3) {
      const drop = new THREE.Mesh(dropGeo, honeyMat);
      drop.position.set(dx, 10.6, z);
      scene.add(drop);
    }

    // Side hexagonal canyon pillars
    [-10.8, 10.8].forEach(sx => {
      const pillar = makeHexPrism(2.2, 4.5, honeyMat, 1);
      pillar.rotation.y = Math.PI / 2;
      pillar.position.set(sx, 0.5 + (Math.abs(z) % 3) * 1.1, z);
      scene.add(pillar);
    });
  }

  // Living swarm of 12 background worker bees cruising through the vast world
  const swarm = [];
  for (let i = 0; i < 12; i++) {
    const wb = createDetailedBee({ glasses: false, hasCap: false });
    wb.scale.setScalar(0.36 + (i % 3) * 0.08);
    wb.userData.orbit = { cx: (i % 2 ? 1 : -1) * (4 + (i % 3) * 2), cy: 1.5 + (i % 4), cz: 8 - i * 16, r: 2.5 + (i % 3), spd: 0.8 + (i % 4) * 0.25, ph: i * 1.3 };
    scene.add(wb);
    swarm.push(wb);
  }

  // ZONE 1 (z = 0): Sunlit Meadow Hive Wall + Detailed Bee Architect
  const z1 = new THREE.Group();
  const r1 = 1.15, dx1 = r1 * Math.sqrt(3), dy1 = r1 * 1.5;
  for (let row = -2; row <= 2; row++) {
    for (let col = -1; col <= 2; col++) {
      const cell = makeHexPrism(r1 - 0.04, 0.9, honeyMat, 1);
      cell.position.set(1.6 + col * dx1 + (Math.abs(row) % 2 ? dx1 / 2 : 0), row * dy1, -1.8);
      z1.add(cell);
    }
  }
  const bee1 = createDetailedBee({ glasses: true, hasCap: true });
  bee1.position.set(-1.35, -0.35, 1.4);
  bee1.rotation.y = 0.58;
  bee1.scale.setScalar(1.05);
  z1.add(bee1);
  scene.add(z1);

  // ZONE 2 (z = -34): Geometry Lab (Circles + Squares + Triangles + Sliding Hexagons + Calculator)
  const z2 = new THREE.Group();
  z2.position.set(0, 0, -34);
  const cr = 0.82;
  for (let row = 0; row < 2; row++) {
    for (let col = -1; col <= 1; col++) {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(cr - 0.03, cr - 0.03, 0.7, 28), circleMat);
      cyl.rotation.x = Math.PI / 2;
      cyl.position.set(col * cr * 2 + (row ? cr * 0.6 : 0), 2.5 - row * cr * 1.8, 0);
      z2.add(cyl);
      if (col < 1 && row === 0) {
        const gap = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), gapMat);
        gap.position.set(col * cr * 2 + cr, 2.5 - cr * 0.75, 0.25);
        z2.add(gap);
      }
    }
  }
  // Floating 3D Square & Triangle props flanking the lab
  const sq = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 0.65), squareMat);
  sq.position.set(-3.8, 1.2, 0.5);
  z2.add(sq);
  const tri = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.65, 3), triMat);
  tri.rotation.x = Math.PI / 2;
  tri.position.set(3.8, 1.2, 0.5);
  z2.add(tri);

  const z2Hexes = [];
  const hr2 = 0.95, dx2 = hr2 * Math.sqrt(3), dy2 = hr2 * 1.5;
  [[-dx2, -1.3], [0, -1.3], [dx2, -1.3], [-dx2 / 2, -1.3 - dy2], [dx2 / 2, -1.3 - dy2], [0, -1.3 - dy2 * 2]].forEach(([tx, ty], i) => {
    const h = makeHexPrism(hr2 - 0.03, 0.75, honeyMat, 1);
    h.userData = { tx, ty, i };
    h.position.set(tx, ty, 0);
    z2.add(h);
    z2Hexes.push(h);
  });
  const calc = new THREE.Group();
  calc.position.set(2.8, -3.5, 1.2);
  calc.rotation.z = -0.18;
  calc.add(new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.45, 0.22), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 })));
  const calcScreen = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.35, 0.25), new THREE.MeshBasicMaterial({ color: 0x86efac }));
  calcScreen.position.y = 0.4;
  calc.add(calcScreen);
  const xMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const x1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 0.32), xMat); x1.rotation.z = Math.PI / 4; calc.add(x1);
  const x2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 0.32), xMat); x2.rotation.z = -Math.PI / 4; calc.add(x2);
  z2.add(calc);
  scene.add(z2);

  // ZONE 3 (z = -68): Towering Honeycomb Pantry Hall
  const z3 = new THREE.Group();
  z3.position.set(0, 0, -68);
  const r3 = 1.0, dx3 = r3 * Math.sqrt(3), dy3 = r3 * 1.5;
  for (let row = -2; row <= 2; row++) {
    for (let col = -2; col <= 2; col++) {
      const c = makeHexPrism(r3 - 0.03, 1.2 + Math.abs(col) * 0.2, honeyMat, 1);
      c.position.set(col * dx3 + (Math.abs(row) % 2 ? dx3 / 2 : 0), 1.4 + row * dy3, -1.0);
      z3.add(c);
    }
  }
  scene.add(z3);

  // ZONE 4 (z = -104): Warm Wax Physics Chamber
  const z4 = new THREE.Group();
  z4.position.set(0, 0, -104);
  const warmLight = new THREE.PointLight(0xfb923c, 0.5, 24);
  warmLight.position.set(0, 0, 4);
  z4.add(warmLight);
  const r4 = 1.15, dx4 = r4 * Math.sqrt(3), dy4 = r4 * 1.5;
  const z4Coords = [[0, 0], [-dx4, 0], [dx4, 0], [-dx4 / 2, dy4], [dx4 / 2, dy4], [-dx4 / 2, -dy4], [dx4 / 2, -dy4]];
  const z4RoundGroup = new THREE.Group();
  const z4HexGroup = new THREE.Group();
  z4Coords.forEach(([x, y]) => {
    const rc = makeHexPrism(r4 - 0.03, 1.1, warmWaxMat, 0.0); rc.position.set(x, y, 0); z4RoundGroup.add(rc);
    const hc = makeHexPrism(r4 - 0.03, 1.1, warmWaxMat, 1.0); hc.position.set(x, y, 0); z4HexGroup.add(hc);
  });
  z4.add(z4RoundGroup, z4HexGroup);
  const workerBee = createDetailedBee({ glasses: false, hasCap: false });
  workerBee.scale.setScalar(0.62);
  z4.add(workerBee);
  scene.add(z4);

  // ZONE 5 (z = -142): Grand Honeycomb Cathedral + Proud Bee Architect
  const z5 = new THREE.Group();
  z5.position.set(0, 0, -142);
  const r5 = 0.92, dx5 = r5 * Math.sqrt(3), dy5 = r5 * 1.5;
  for (let row = -3; row <= 3; row++) {
    for (let col = -3; col <= 3; col++) {
      const c = makeHexPrism(r5 - 0.03, 1.1, honeyMat, 1);
      c.position.set(col * dx5 + (Math.abs(row) % 2 ? dx5 / 2 : 0), row * dy5, -2.5);
      z5.add(c);
    }
  }
  const bee5 = createDetailedBee({ glasses: true, hasCap: true });
  bee5.position.set(0, -1.6, 2.2);
  bee5.scale.setScalar(1.22);
  bee5.userData.cap.visible = true;
  bee5.userData.cap.position.set(0, 0.82, 0.95);
  z5.add(bee5);
  scene.add(z5);

  // ZONE 6 (z = -182): Mr. Syn Branded Sanctuary
  const z6 = new THREE.Group();
  z6.position.set(0, 0, -182);
  const synOuter = makeHexPrism(2.8, 0.65, honeyMat, 1);
  const synInner = makeHexPrism(2.25, 0.78, new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.4 }), 1);
  const synRing = new THREE.Mesh(new THREE.TorusGeometry(3.5, 0.08, 12, 6), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
  synRing.rotation.z = Math.PI / 6;
  z6.add(synOuter, synInner, synRing);
  scene.add(z6);

  const dayFog = new THREE.Color(0xd8e8f8);
  const hiveFog = new THREE.Color(0x231409);

  function animateBee(bee, time) {
    bee.userData.wings.forEach(w => {
      w.pivot.rotation.z = w.side * (0.28 + Math.sin(time * 42 + w.phase) * 0.42);
    });
  }

  return {
    resize(w, h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    update(partIdx, prog, time, dt) {
      const cam = cameraAt(partIdx, prog);
      camera.position.set(cam.position[0], cam.position[1], cam.position[2]);
      camera.lookAt(cam.target[0], cam.target[1], cam.target[2]);
      skyDome.position.copy(camera.position);

      const indoorFactor = clamp((-camera.position.z - 8) / 26);
      scene.fog.color.copy(dayFog).lerp(hiveFog, indoorFactor);
      scene.fog.density = 0.0065 + indoorFactor * 0.0065;

      pollen.rotation.z = Math.sin(time * 0.15) * 0.04;

      // Animate living swarm
      swarm.forEach(wb => {
        const o = wb.userData.orbit;
        const a = time * o.spd + o.ph;
        wb.position.set(o.cx + Math.cos(a) * o.r, o.cy + Math.sin(a * 1.4) * 0.8, o.cz + Math.sin(a) * o.r);
        wb.rotation.y = -a;
        animateBee(wb, time);
      });

      animateBee(bee1, time);
      bee1.position.y = -0.35 + Math.sin(time * 4.5) * 0.12;
      bee1.rotation.y = 0.55 + Math.sin(time * 1.4) * 0.18;
      if (partIdx === 0 && prog > 0.58) {
        const p = easeOutBack(clamp((prog - 0.58) / 0.22));
        bee1.userData.cap.visible = true;
        bee1.userData.cap.position.y = 0.82 + (1 - p) * 2.2;
      } else if (partIdx === 0) {
        bee1.userData.cap.visible = false;
      }

      sq.rotation.y = time * 0.9;
      tri.rotation.z = time * 0.8;
      z2Hexes.forEach(h => {
        const startT = 0.16 + h.userData.i * 0.085;
        const p = partIdx === 1 ? easeOutBack(clamp((prog - startT) / 0.15)) : 1;
        const offX = (h.userData.i % 2 === 0 ? -1 : 1) * 4.5 * (1 - p);
        h.position.set(h.userData.tx + offX, h.userData.ty, 0);
      });
      calc.visible = partIdx !== 1 || prog > 0.68;
      calc.rotation.y = Math.sin(time * 2.5) * 0.25;

      const morph = partIdx === 3 ? easeInOut(clamp((prog - 0.40) / 0.42)) : (partIdx > 3 ? 1 : 0);
      z4RoundGroup.scale.setScalar(1 - morph * 0.99);
      z4RoundGroup.visible = morph < 0.95;
      z4HexGroup.scale.setScalar(0.01 + morph * 0.99);
      z4HexGroup.visible = morph > 0.05;
      warmLight.intensity = 0.6 + morph * 3.8;
      workerBee.position.set(Math.cos(time * 1.6) * 2.8, Math.sin(time * 1.6) * 2.2 - 1.5, 2.2);
      workerBee.rotation.y = -time * 1.6;
      animateBee(workerBee, time);

      animateBee(bee5, time);
      bee5.position.y = -1.6 + Math.sin(time * 4.2) * 0.12;
      bee5.rotation.y = Math.sin(time * 1.2) * 0.28;

      synOuter.rotation.z = time * 0.25;
      synInner.rotation.z = time * 0.25;
      synRing.rotation.z = -time * 0.4;

      renderer.render(scene, camera);
    }
  };
}
