// Vast, continuous 3D Hive World for "Why Are Honeycombs Made of Perfect Hexagons?" (Mr. Syn)
// All 6 zones coexist in ONE persistent 3D coordinate space; C1-smooth flying camera.

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeInOut = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

// Helper: create a morphable 3D prism (morph 0 = cylinder/circle, morph 1 = hexagon)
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
    depth,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  geo.center();
  return new THREE.Mesh(geo, mat);
}

// Detailed 3D Bee Architect (fuzzy stripes, antennae, 4 wings, 6 legs, glasses, graduation cap)
function createDetailedBee(opts = {}) {
  const { glasses = true, hasCap = true } = opts;
  const bee = new THREE.Group();

  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45, metalness: 0.08 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55, metalness: 0.1 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const wingMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe, transparent: true, opacity: 0.58, roughness: 0.1, metalness: 0.1, side: THREE.DoubleSide
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.8 });

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 20), yellowMat);
  head.position.set(0, 0.1, 0.95);
  bee.add(head);

  // Thorax
  const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.74, 24, 20), darkMat);
  thorax.scale.set(0.95, 0.92, 1.08);
  thorax.position.set(0, 0.08, 0.1);
  bee.add(thorax);

  // Abdomen with 3D stripes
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

  // Stinger
  const stinger = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 12), darkMat);
  stinger.rotation.x = -Math.PI / 2;
  stinger.position.set(0, -0.04, -2.18);
  bee.add(stinger);

  // Glossy Eyes
  [-0.24, 0.24].forEach(x => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), whiteMat);
    eye.position.set(x, 0.2, 1.44);
    bee.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkMat);
    pupil.position.set(x, 0.2, 1.58);
    bee.add(pupil);
  });

  // Curved Antennae
  [-1, 1].forEach(s => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(s * 0.18, 0.62, 1.15),
      new THREE.Vector3(s * 0.42, 1.08, 1.45),
      new THREE.Vector3(s * 0.62, 1.02, 1.68)
    );
    const ant = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.035, 8, false), darkMat);
    bee.add(ant);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), darkMat);
    tip.position.set(s * 0.62, 1.02, 1.68);
    bee.add(tip);
  });

  // 6 Jointed Legs
  [-0.4, 0, 0.4].forEach((z, idx) => {
    [-1, 1].forEach(s => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.62, 8), darkMat);
      leg.position.set(s * 0.48, -0.62, z - 0.15);
      leg.rotation.z = s * 0.45;
      leg.rotation.x = (idx - 1) * 0.2;
      bee.add(leg);
    });
  });

  // 4 Iridescent Flapping Wings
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

  // Tiny Gold-Rimmed Architect Glasses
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

  // 3D Graduation Cap
  const cap = new THREE.Group();
  if (hasCap) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.40, 0.22, 16), darkMat);
    cap.add(base);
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
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c1222);
  scene.fog = new THREE.FogExp2(0x161224, 0.014);

  const camera = new THREE.PerspectiveCamera(48, 9 / 16, 0.1, 400);
  camera.position.set(0, 1.5, 11);

  // Rich 3-point + warm hive lighting
  const hemi = new THREE.HemisphereLight(0xfff7ed, 0x1e1b4b, 0.95);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfef08a, 1.85);
  key.position.set(8, 14, 12);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x38bdf8, 0.85);
  rim.position.set(-10, 6, -8);
  scene.add(rim);

  // Shared materials
  const honeyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b, emissive: 0x78350f, emissiveIntensity: 0.22,
    roughness: 0.22, metalness: 0.12, clearcoat: 0.8, clearcoatRoughness: 0.15
  });
  const warmWaxMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.35,
    roughness: 0.32, metalness: 0.05, clearcoat: 0.5
  });
  const circleMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3, metalness: 0.2 });
  const gapMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.78 });

  // =========================================================================
  // VAST CONTINUOUS CORRIDOR: 800 Floating Golden Pollen Motes + Distant Hive Arches
  // =========================================================================
  const pollenGeo = new THREE.BufferGeometry();
  const pollenPos = new Float32Array(800 * 3);
  for (let i = 0; i < 800; i++) {
    pollenPos[i * 3] = (Math.random() - 0.5) * 32;
    pollenPos[i * 3 + 1] = (Math.random() - 0.5) * 26;
    pollenPos[i * 3 + 2] = 15 - Math.random() * 215;
  }
  pollenGeo.setAttribute('position', new THREE.BufferAttribute(pollenPos, 3));
  const pollen = new THREE.Points(
    pollenGeo,
    new THREE.PointsMaterial({ color: 0xfde047, size: 0.16, transparent: true, opacity: 0.72 })
  );
  scene.add(pollen);

  // Repeating giant architectural honeycomb rib arches connecting ALL 6 zones continuously!
  const archMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65, metalness: 0.15, wireframe: false });
  for (let z = -12; z >= -195; z -= 18) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(11.5, 0.35, 8, 6), archMat);
    arch.position.set(0, 0, z);
    arch.rotation.z = Math.PI / 6;
    scene.add(arch);
  }

  // =========================================================================
  // ZONE 1 (z = 0): Meadow Hive Wall + Detailed Bee Architect + Graduation Cap
  // =========================================================================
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

  // =========================================================================
  // ZONE 2 (z = -34): Geometry Lab (Circles w/ Red Gaps vs Sliding Hexagons + Calculator)
  // =========================================================================
  const z2 = new THREE.Group();
  z2.position.set(0, 0, -34);
  // Top: 6 Cylinders with flashing red gap pillars
  const cr = 0.85;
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
  // Bottom: 6 Golden Hexagons that slide smoothly into zero-gap tessellation
  const z2Hexes = [];
  const hr2 = 0.95, dx2 = hr2 * Math.sqrt(3), dy2 = hr2 * 1.5;
  [[-dx2, -1.3], [0, -1.3], [dx2, -1.3], [-dx2 / 2, -1.3 - dy2], [dx2 / 2, -1.3 - dy2], [0, -1.3 - dy2 * 2]].forEach(([tx, ty], i) => {
    const h = makeHexPrism(hr2 - 0.03, 0.75, honeyMat, 1);
    h.userData = { tx, ty, i };
    h.position.set(tx, ty, 0);
    z2.add(h);
    z2Hexes.push(h);
  });
  // 3D Calculator with Red X
  const calc = new THREE.Group();
  calc.position.set(2.8, -3.5, 1.2);
  calc.rotation.z = -0.18;
  const calcBody = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.45, 0.22), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 }));
  calc.add(calcBody);
  const calcScreen = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.35, 0.25), new THREE.MeshBasicMaterial({ color: 0x86efac }));
  calcScreen.position.y = 0.4;
  calc.add(calcScreen);
  const xMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const x1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 0.32), xMat); x1.rotation.z = Math.PI / 4; calc.add(x1);
  const x2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 0.32), xMat); x2.rotation.z = -Math.PI / 4; calc.add(x2);
  z2.add(calc);
  scene.add(z2);

  // =========================================================================
  // ZONE 3 (z = -68): Towering 3D Honeycomb Pantry Hall
  // =========================================================================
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

  // =========================================================================
  // ZONE 4 (z = -104): Warm Wax Physics Chamber (7 Morphing Circle -> Hex Cells)
  // =========================================================================
  const z4 = new THREE.Group();
  z4.position.set(0, 0, -104);
  const warmLight = new THREE.PointLight(0xfb923c, 0.5, 22);
  warmLight.position.set(0, 0, 4);
  z4.add(warmLight);

  const r4 = 1.15, dx4 = r4 * Math.sqrt(3), dy4 = r4 * 1.5;
  const z4Coords = [[0, 0], [-dx4, 0], [dx4, 0], [-dx4 / 2, dy4], [dx4 / 2, dy4], [-dx4 / 2, -dy4], [dx4 / 2, -dy4]];
  const z4RoundGroup = new THREE.Group();
  const z4HexGroup = new THREE.Group();
  z4Coords.forEach(([x, y]) => {
    const roundCell = makeHexPrism(r4 - 0.03, 1.1, warmWaxMat, 0.0);
    roundCell.position.set(x, y, 0);
    z4RoundGroup.add(roundCell);

    const hexCell = makeHexPrism(r4 - 0.03, 1.1, warmWaxMat, 1.0);
    hexCell.position.set(x, y, 0);
    z4HexGroup.add(hexCell);
  });
  z4.add(z4RoundGroup);
  z4.add(z4HexGroup);

  const workerBee = createDetailedBee({ glasses: false, hasCap: false });
  workerBee.scale.setScalar(0.62);
  z4.add(workerBee);
  scene.add(z4);

  // =========================================================================
  // ZONE 5 (z = -142): Giant Glistening Honeycomb Cathedral + Proud Bee Architect
  // =========================================================================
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

  // =========================================================================
  // ZONE 6 (z = -182): Mr. Syn Branded 3D Hexagonal Sanctuary
  // =========================================================================
  const z6 = new THREE.Group();
  z6.position.set(0, 0, -182);
  const synOuter = makeHexPrism(2.8, 0.65, honeyMat, 1);
  z6.add(synOuter);
  const synInner = makeHexPrism(2.25, 0.78, new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.4 }), 1);
  z6.add(synInner);
  const synRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.5, 0.08, 12, 6),
    new THREE.MeshBasicMaterial({ color: 0xfde047 })
  );
  synRing.rotation.z = Math.PI / 6;
  z6.add(synRing);
  scene.add(z6);

  // Camera waypoints for C1-smooth continuous flight through the vast 3D world
  const ZONES = [
    { pos: [0, 0.4, 11.2], look: [0, 0.0, 0] },
    { pos: [0, 0.2, -22.5], look: [0, 0.0, -34] },
    { pos: [0, 0.6, -56.2], look: [0, 0.8, -68] },
    { pos: [0, 0.0, -92.5], look: [0, 0.0, -104] },
    { pos: [0, -0.4, -129.0], look: [0, -0.4, -142] },
    { pos: [0, 0.2, -170.0], look: [0, 0.2, -182] },
  ];

  const curPos = new THREE.Vector3(...ZONES[0].pos);
  const curLook = new THREE.Vector3(...ZONES[0].look);

  function animateBee(bee, time) {
    bee.position.y += Math.sin(time * 5.2) * 0.008;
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
      const target = ZONES[partIdx] || ZONES[0];
      // Continuous always-moving gentle drift + smooth C1 zone-to-zone flight
      const driftX = Math.sin(time * 0.65) * 0.75;
      const driftY = Math.cos(time * 0.5) * 0.35;
      const zoomZ = partIdx === 3 ? -prog * 2.2 : (partIdx === 4 ? prog * 2.6 : 0);

      const goalPos = new THREE.Vector3(target.pos[0] + driftX, target.pos[1] + driftY, target.pos[2] + zoomZ);
      const goalLook = new THREE.Vector3(target.look[0], target.look[1], target.look[2]);
      const alpha = 1 - Math.exp(-dt * 3.8);
      curPos.lerp(goalPos, alpha);
      curLook.lerp(goalLook, alpha);
      camera.position.copy(curPos);
      camera.lookAt(curLook);

      // Animate pollen drift
      pollen.rotation.z = Math.sin(time * 0.15) * 0.05;

      // Zone 1: Bee Architect & Graduation Cap drop
      animateBee(bee1, time);
      bee1.rotation.y = 0.55 + Math.sin(time * 1.4) * 0.18;
      if (partIdx === 0 && prog > 0.58) {
        const p = easeOutBack(clamp((prog - 0.58) / 0.22));
        bee1.userData.cap.visible = true;
        bee1.userData.cap.position.y = 0.82 + (1 - p) * 2.2;
      } else if (partIdx === 0) {
        bee1.userData.cap.visible = false;
      }

      // Zone 2: Hexagons sliding into place + calculator spin
      z2Hexes.forEach(h => {
        const startT = 0.16 + h.userData.i * 0.085;
        const p = partIdx === 1 ? easeOutBack(clamp((prog - startT) / 0.15)) : 1;
        const offX = (h.userData.i % 2 === 0 ? -1 : 1) * 4.5 * (1 - p);
        h.position.set(h.userData.tx + offX, h.userData.ty, 0);
      });
      calc.visible = partIdx !== 1 || prog > 0.68;
      calc.rotation.y = Math.sin(time * 2.5) * 0.25;

      // Zone 4: Warm Wax Morph (round -> crisp hexagon)
      const morph = partIdx === 3 ? easeInOut(clamp((prog - 0.40) / 0.42)) : (partIdx > 3 ? 1 : 0);
      z4RoundGroup.scale.setScalar(1 - morph * 0.99);
      z4RoundGroup.visible = morph < 0.95;
      z4HexGroup.scale.setScalar(0.01 + morph * 0.99);
      z4HexGroup.visible = morph > 0.05;
      warmLight.intensity = 0.6 + morph * 3.8;
      workerBee.position.set(Math.cos(time * 1.6) * 2.8, Math.sin(time * 1.6) * 2.2 - 1.5, 2.2);
      workerBee.rotation.y = -time * 1.6;
      animateBee(workerBee, time);

      // Zone 5: Proud Bee Architect
      animateBee(bee5, time);
      bee5.rotation.y = Math.sin(time * 1.2) * 0.28;

      // Zone 6: Mr. Syn Sanctuary rotation
      synOuter.rotation.z = time * 0.25;
      synInner.rotation.z = time * 0.25;
      synRing.rotation.z = -time * 0.4;

      renderer.render(scene, camera);
    }
  };
}
