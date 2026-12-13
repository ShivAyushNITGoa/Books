// Dedicated World Element: Honeycomb Canyon, Honey Stalactites, Pollen & 6 Story Zones
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { createDetailedBee } from './bee.js';

export function makeHexPrism(radius, depth, mat, morph = 1) {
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

export function buildHoneycombWorld(scene) {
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

  // 1200 floating golden pollen motes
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

  // Twin Towering Honeycomb Canyon Walls & Honey Stalactites
  const archMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.52, metalness: 0.18 });
  const dropGeo = new THREE.ConeGeometry(0.28, 1.3, 8);
  dropGeo.rotateX(Math.PI);
  for (let z = -16; z >= -196; z -= 14) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(12.2, 0.42, 8, 6), archMat);
    arch.position.set(0, 1.2, z);
    arch.rotation.z = Math.PI / 6;
    scene.add(arch);
    for (let dx = -3; dx <= 3; dx += 3) {
      const drop = new THREE.Mesh(dropGeo, honeyMat);
      drop.position.set(dx, 10.6, z);
      scene.add(drop);
    }
    [-10.8, 10.8].forEach(sx => {
      const pillar = makeHexPrism(2.2, 4.5, honeyMat, 1);
      pillar.rotation.y = Math.PI / 2;
      pillar.position.set(sx, 0.5 + (Math.abs(z) % 3) * 1.1, z);
      scene.add(pillar);
    });
  }

  // Living swarm of 12 background worker bees
  const swarm = [];
  for (let i = 0; i < 12; i++) {
    const wb = createDetailedBee({ glasses: false, hasCap: false });
    wb.scale.setScalar(0.36 + (i % 3) * 0.08);
    wb.userData.orbit = { cx: (i % 2 ? 1 : -1) * (4 + (i % 3) * 2), cy: 1.5 + (i % 4), cz: 8 - i * 16, r: 2.5 + (i % 3), spd: 0.8 + (i % 4) * 0.25, ph: i * 1.3 };
    scene.add(wb);
    swarm.push(wb);
  }

  // ZONE 1 (z = 0): Sunlit Meadow Hive Wall + Bee Architect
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

  // ZONE 2 (z = -34): Geometry Lab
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

  return { pollen, swarm, bee1, sq, tri, z2Hexes, calc, z4RoundGroup, z4HexGroup, warmLight, workerBee, bee5, synOuter, synInner, synRing };
}
