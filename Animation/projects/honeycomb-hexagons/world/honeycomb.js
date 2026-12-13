// Dedicated World Element: Realistic Hollow Beeswax Honeycomb Cells, Wooden Langstroth Frame,
// Recessed Glossy Amber Honey Pools, Geometry Lab, Warm Wax Morph, and Mr. Syn 3D Logo Medallion.
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { createDetailedBee } from './bee.js';

// Build a morphable 2D contour (morph 0 = circle, morph 1 = crisp hexagon)
function buildContourPoints(radius, morph, steps = 48) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2 - Math.PI / 6;
    const sector = ((a + Math.PI / 6) % (Math.PI / 3) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6;
    const hexR = (radius * Math.cos(Math.PI / 6)) / Math.cos(sector);
    const r = radius * (1 - morph) + hexR * morph;
    pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
  }
  return pts;
}

// REALISTIC HOLLOW HONEYCOMB CELL: thin beeswax wall (outer contour minus inner hole)
// + recessed glossy translucent amber liquid honey pool inside!
export function makeRealisticHoneycombCell(radius, depth, waxMat, liquidHoneyMat, morph = 1, fillLevel = 0.65) {
  const group = new THREE.Group();
  const wallThickness = radius * 0.14;

  // Hollow extruded beeswax wall
  const outerShape = new THREE.Shape(buildContourPoints(radius, morph));
  const innerHole = new THREE.Path(buildContourPoints(radius - wallThickness, morph).reverse());
  outerShape.holes.push(innerHole);

  const wallGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  wallGeo.center();
  group.add(new THREE.Mesh(wallGeo, waxMat));

  // Recessed glossy amber honey pool seated inside the hollow cavity
  if (fillLevel > 0) {
    const poolShape = new THREE.Shape(buildContourPoints(radius - wallThickness * 0.92, morph));
    const poolGeo = new THREE.ShapeGeometry(poolShape);
    const pool = new THREE.Mesh(poolGeo, liquidHoneyMat);
    pool.position.z = -depth * 0.5 + depth * fillLevel;
    group.add(pool);
  }

  return group;
}

export function buildHoneycombWorld(scene) {
  // Realistic warm pale-gold beeswax material
  const waxMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4cf6b, emissive: 0x6b440a, emissiveIntensity: 0.14,
    roughness: 0.42, metalness: 0.04, clearcoat: 0.35, clearcoatRoughness: 0.3
  });
  // Realistic deep translucent glossy amber liquid honey
  const liquidHoneyMat = new THREE.MeshPhysicalMaterial({
    color: 0xd97706, emissive: 0x92400e, emissiveIntensity: 0.28,
    roughness: 0.06, metalness: 0.05, clearcoat: 1.0, clearcoatRoughness: 0.05
  });
  const warmWaxMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.32,
    roughness: 0.35, metalness: 0.04, clearcoat: 0.5
  });
  const woodFrameMat = new THREE.MeshStandardMaterial({ color: 0xa47148, roughness: 0.78 });
  const circleMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.28, metalness: 0.18 });
  const squareMat = new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.3, metalness: 0.15 });
  const triMat = new THREE.MeshStandardMaterial({ color: 0xa78bfa, roughness: 0.3, metalness: 0.15 });
  const gapMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85 });

  // 1200 floating sunlit pollen motes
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
    new THREE.PointsMaterial({ color: 0xfef08a, size: 0.16, transparent: true, opacity: 0.72 })
  );
  scene.add(pollen);

  // Twin Towering Honeycomb Canyon Walls & Honey Stalactites
  const archMat = new THREE.MeshStandardMaterial({ color: 0x7c4a1a, roughness: 0.62, metalness: 0.1 });
  const dropGeo = new THREE.ConeGeometry(0.24, 1.15, 8);
  dropGeo.rotateX(Math.PI);
  for (let z = -16; z >= -196; z -= 14) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(12.2, 0.42, 8, 6), archMat);
    arch.position.set(0, 1.2, z);
    arch.rotation.z = Math.PI / 6;
    scene.add(arch);
    for (let dx = -3; dx <= 3; dx += 3) {
      const drop = new THREE.Mesh(dropGeo, liquidHoneyMat);
      drop.position.set(dx, 10.6, z);
      scene.add(drop);
    }
    [-10.8, 10.8].forEach(sx => {
      const pillar = makeRealisticHoneycombCell(2.2, 3.8, waxMat, liquidHoneyMat, 1, 0.55);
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

  // ZONE 1 (z = 0): Realistic Hollow Honeycomb mounted inside a Wooden Langstroth Hive Frame!
  const z1 = new THREE.Group();
  const r1 = 1.05, dx1 = r1 * Math.sqrt(3), dy1 = r1 * 1.5;
  for (let row = -2; row <= 2; row++) {
    for (let col = -1; col <= 2; col++) {
      const fill = ((row + col + 6) % 3 === 0) ? 0.35 : 0.72;
      const cell = makeRealisticHoneycombCell(r1, 0.95, waxMat, liquidHoneyMat, 1, fill);
      cell.position.set(1.6 + col * dx1 + (Math.abs(row) % 2 ? dx1 / 2 : 0), row * dy1, -1.8);
      z1.add(cell);
    }
  }
  // Logical Wooden Langstroth Comb Frame holding the honeycomb
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.42, 1.25), woodFrameMat);
  frameTop.position.set(2.8, 4.15, -1.8);
  const frameBot = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.36, 1.25), woodFrameMat);
  frameBot.position.set(2.8, -4.15, -1.8);
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 8.6, 1.25), woodFrameMat);
  frameL.position.set(-1.2, 0, -1.8);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 8.6, 1.25), woodFrameMat);
  frameR.position.set(6.8, 0, -1.8);
  z1.add(frameTop, frameBot, frameL, frameR);

  const bee1 = createDetailedBee({ glasses: true, hasCap: true });
  bee1.position.set(-1.35, -0.35, 1.4);
  bee1.rotation.y = 0.58;
  bee1.scale.setScalar(1.05);
  z1.add(bee1);
  scene.add(z1);

  // ZONE 2 (z = -34): Geometry Lab (Hollow Cylinders + Squares + Triangles + Realistic Hollow Hexagons)
  const z2 = new THREE.Group();
  z2.position.set(0, 0, -34);
  const cr = 0.82;
  for (let row = 0; row < 2; row++) {
    for (let col = -1; col <= 1; col++) {
      const cyl = makeRealisticHoneycombCell(cr, 0.7, circleMat, circleMat, 0.0, 0.0);
      cyl.position.set(col * cr * 2 + (row ? cr * 0.6 : 0), 2.5 - row * cr * 1.8, 0);
      z2.add(cyl);
      if (col < 1 && row === 0) {
        const gap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), gapMat);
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
    const h = makeRealisticHoneycombCell(hr2, 0.85, waxMat, liquidHoneyMat, 1, 0.68);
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

  // ZONE 3 (z = -68): Towering Realistic Hollow Honeycomb Pantry Hall
  const z3 = new THREE.Group();
  z3.position.set(0, 0, -68);
  const r3 = 1.0, dx3 = r3 * Math.sqrt(3), dy3 = r3 * 1.5;
  for (let row = -2; row <= 2; row++) {
    for (let col = -2; col <= 2; col++) {
      const c = makeRealisticHoneycombCell(r3, 1.25, waxMat, liquidHoneyMat, 1, 0.72);
      c.position.set(col * dx3 + (Math.abs(row) % 2 ? dx3 / 2 : 0), 1.4 + row * dy3, -1.0);
      z3.add(c);
    }
  }
  scene.add(z3);

  // ZONE 4 (z = -104): Warm Wax Physics Chamber (Hollow Rounded Tubes -> Hollow 120° Hexagons!)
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
    const rc = makeRealisticHoneycombCell(r4, 1.15, warmWaxMat, liquidHoneyMat, 0.0, 0.45);
    rc.position.set(x, y, 0);
    z4RoundGroup.add(rc);
    const hc = makeRealisticHoneycombCell(r4, 1.15, warmWaxMat, liquidHoneyMat, 1.0, 0.65);
    hc.position.set(x, y, 0);
    z4HexGroup.add(hc);
  });
  z4.add(z4RoundGroup, z4HexGroup);
  const workerBee = createDetailedBee({ glasses: false, hasCap: false });
  workerBee.scale.setScalar(0.62);
  z4.add(workerBee);
  scene.add(z4);

  // ZONE 5 (z = -142): Grand Realistic Honeycomb Cathedral + Proud Bee Architect
  const z5 = new THREE.Group();
  z5.position.set(0, 0, -142);
  const r5 = 0.92, dx5 = r5 * Math.sqrt(3), dy5 = r5 * 1.5;
  for (let row = -3; row <= 3; row++) {
    for (let col = -3; col <= 3; col++) {
      const fill = ((row + col + 10) % 4 === 0) ? 0.35 : 0.78;
      const c = makeRealisticHoneycombCell(r5, 1.1, waxMat, liquidHoneyMat, 1, fill);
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

  // ZONE 6 (z = -182): Mr. Syn Branded Sanctuary with the ACTUAL Attached Circular Mascot Logo!
  const z6 = new THREE.Group();
  z6.position.set(0, 0, -182);
  const logoTex = new THREE.TextureLoader().load('./assets/mr-syn-logo.png');
  logoTex.colorSpace = THREE.SRGBColorSpace;
  const synOuter = makeRealisticHoneycombCell(3.3, 0.65, waxMat, liquidHoneyMat, 1, 0.0);
  const synInner = new THREE.Mesh(
    new THREE.CircleGeometry(2.55, 64),
    new THREE.MeshBasicMaterial({ map: logoTex })
  );
  synInner.position.z = 0.38;
  const synRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.65, 0.08, 12, 6),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  synRing.rotation.z = Math.PI / 6;
  z6.add(synOuter, synInner, synRing);
  scene.add(z6);

  return { pollen, swarm, bee1, sq, tri, z2Hexes, calc, z4RoundGroup, z4HexGroup, warmLight, workerBee, bee5, synOuter, synInner, synRing };
}
