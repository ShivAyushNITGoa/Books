import * as THREE from 'three';
import {
  mat, metal, glass, emissive, box, cyl, torus, plane, sphere, makeScreen, makeLabel,
  contactShadow, dustField, glowSprite, makeChip, updateScreen, tubeCurve, clamp, lerp, smooth, wrap01,
} from '../gfx.js';
import {makeBackdrop, makeFloor, makeBench, makeWorkLight, makeHaze, makeDust} from '../stage.js';

function arcLine(radius, start, end, y, color, opacity) {
  const pts = [];
  const steps = 36;
  for (let i = 0; i <= steps; i++) {
    const a = start + (end - start) * (i / steps);
    pts.push(new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius));
  }
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({
    color, transparent: true, opacity, blending: THREE.AdditiveBlending,
  }));
}

export function buildRadio() {
  const g = new THREE.Group();
  const pois = {
    phone: {c: [0, 1.05, 0], r: 1.7, az: -0.65, hgt: 1.4, fov: 34},
    tower: {c: [-1.7, 1.5, -3.2], r: 2.2, az: -0.25, hgt: 1.9, fov: 30},
    waves: {c: [0, 1.05, 0], r: 1.1, az: -0.4, hgt: 1.15, fov: 32},
    antenna: {c: [0, 1.02, 0], r: 0.75, az: 0.35, hgt: 1.0, fov: 28},
    packet: {c: [-0.7, 1.1, -1.8], r: 1.2, az: -0.3, hgt: 1.2, fov: 30},
    router: {c: [0.62, 0.95, 0.15], r: 0.95, az: -0.55, hgt: 1.05, fov: 32},
    earbuds: {c: [0.82, 1.0, -0.1], r: 0.7, az: 0.35, hgt: 1.0, fov: 30},
    satellites: {c: [0, 2.5, -2.6], r: 2.0, az: -0.4, hgt: 2.2, fov: 34},
    globe: {c: [0, 2.55, -3.4], r: 1.4, az: 0.35, hgt: 2.2, fov: 32},
    clock: {c: [-0.3, 1.1, 0.2], r: 0.8, az: 0.4, hgt: 1.1, fov: 30},
  };

  g.add(makeBackdrop({top: '#07111f', bottom: '#0b1a2a', glow: '#1f4f7a'}));
  g.add(makeFloor({color: '#070a10', grid: true}));
  g.add(makeBench({top: '#141a24', edge: '#334052', height: 0.84, depth: 2.8}));
  g.add(makeHaze());
  g.add(makeWorkLight({pos: [1.4, 2.4, -1.6], color: '#9fc8ff', intensity: 2.2}));
  g.add(new THREE.HemisphereLight('#8fb6e8', '#0a1220', 0.55));

  // skyline silhouette behind
  const skyline = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const w = 0.18 + (i % 4) * 0.06;
    const h = 0.35 + ((i * 7) % 9) * 0.08;
    skyline.add(box(w, h, 0.06, mat('#0a1220', {roughness: 0.9}), (i - 6.5) * 0.22, h / 2, -5.2));
  }
  g.add(skyline);

  // cell tower
  const tower = new THREE.Group();
  tower.position.set(-1.75, 0.84, -3.3);
  tower.add(cyl(0.02, 0.035, 2.3, metal('#8d98a8', 0.3), 0, 1.15, 0));
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    const leg = tubeCurve([[0, 0.1, 0], [Math.cos(a) * 0.18, 2.1, Math.sin(a) * 0.18]], 0.006, metal('#8d98a8', 0.3), 20);
    tower.add(leg);
  }
  for (let i = 0; i < 3; i++) {
    const y = 1.2 + i * 0.35;
    tower.add(torus(0.14 + i * 0.02, 0.006, metal('#8d98a8', 0.3), 0, y, 0));
  }
  const beacon = sphere(0.025, emissive('#ff5a5a', 1.8), 0, 2.3, 0, 16);
  tower.add(beacon);
  g.add(tower);

  // phone
  const phone = new THREE.Group();
  phone.position.set(0, 1.0, 0);
  phone.rotation.y = -0.12;
  phone.add(box(0.152, 0.0085, 0.074, mat('#10141b', {roughness: 0.35, metalness: 0.25}), 0, 0, 0));
  const scr = makeScreen(0.138, 0.066, (ctx, w, h, t) => {
    ctx.fillStyle = '#06101c'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 35; i++) {
      const x = (i * 83.7 + Math.sin(t * 0.1 + i) * 8) % w;
      const y = (i * 57.3 + Math.cos(t * 0.07 + i) * 6) % h;
      ctx.fillStyle = `rgba(120,190,255,${0.15 + (i % 4) * 0.12})`;
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }, {dpr: 2});
  scr.position.set(0, 0.004, 0);
  phone.add(scr);
  phone.add(makeLabel('PHONE', {width: 0.08, height: 0.016, fontSize: 9, bg: 'transparent', color: 'rgba(190,220,255,.6)', align: 'left'}));
  // antenna traces
  for (let i = 0; i < 4; i++) {
    const path = [[-0.05, 0.003, -0.02], [-0.07 + i * 0.01, 0.004, 0.02], [-0.09 + i * 0.01, 0.005, 0.05]];
    const line = tubeCurve(path, 0.0018, emissive('#e0b36a', 0.8), 12);
    phone.add(line);
  }
  g.add(phone);
  g.add(contactShadow(0.2, 0.5));

  // router
  const router = new THREE.Group();
  router.position.set(0.62, 0.86, 0.18);
  router.add(box(0.12, 0.05, 0.16, mat('#111820', {roughness: 0.4}), 0, 0, 0));
  router.add(box(0.1, 0.006, 0.14, emissive('#2f6fb5', 0.2), 0, 0.028, 0));
  for (let i = 0; i < 3; i++) {
    router.add(cyl(0.006, 0.006, 0.1, 10, metal('#c7d0dc', 0.3), -0.02 + i * 0.02, 0.05, 0));
  }
  for (let i = 0; i < 3; i++) {
    router.add(sphere(0.006, emissive(i === 1 ? '#5aff8a' : '#7fd1ff', 1.2), -0.03 + i * 0.03, 0.03, 0.08, 10));
  }
  g.add(router);

  // earbuds case
  const buds = new THREE.Group();
  buds.position.set(0.82, 0.86, -0.1);
  buds.add(box(0.09, 0.035, 0.07, mat('#111820', {roughness: 0.5}), 0, 0, 0));
  buds.add(cyl(0.012, 0.012, 0.05, 14, mat('#e8edf5', {roughness: 0.4}), -0.015, 0.04, 0));
  buds.add(cyl(0.012, 0.012, 0.05, 14, mat('#e8edf5', {roughness: 0.4}), 0.015, 0.04, 0));
  buds.add(sphere(0.004, emissive('#7fd1ff', 1.2), -0.015, 0.065, 0, 10));
  buds.add(sphere(0.004, emissive('#7fd1ff', 1.2), 0.015, 0.065, 0, 10));
  g.add(buds);

  // globe and satellites
  const globe = new THREE.Group();
  globe.position.set(0, 2.55, -3.4);
  const globeMesh = sphere(0.72, mat('#1d4f8a', {roughness: 0.7, metalness: 0.05}), 0, 0, 0, 32);
  globe.add(globeMesh);
  const land = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const patch = sphere(0.12 + (i % 3) * 0.02, mat(i % 2 ? '#3f7a4a' : '#5a8a4a', {roughness: 0.8}), (i % 4 - 1.5) * 0.18, (i % 3 - 1) * 0.16, (i % 2 - 0.5) * 0.1);
    patch.scale.set(1, 1, 1);
    land.add(patch);
  }
  globe.add(land);
  const halo = glowSprite('#5fa8ff', 1.6, 0.18);
  globe.add(halo);
  g.add(globe);
  const satellites = [];
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Group();
    s.position.set(0, 2.55, -3.4);
    const body = box(0.16, 0.06, 0.1, mat('#d8d2c4', {roughness: 0.5}), 0, 0, 0);
    s.add(body);
    for (let side = -1; side <= 1; side += 2) {
      const panelMesh = box(0.16, 0.006, 0.07, mat('#2f6fb5', {roughness: 0.4, metalness: 0.2}), side * 0.09, 0, 0);
      s.add(panelMesh);
    }
    globe.add(s);
    satellites.push({node: s, phase: i * 1.7});
  }
  // orbit rings
  for (let i = 0; i < 3; i++) {
    const ring = torus(0.95 + i * 0.16, 0.003, emissive('#5fa8ff', 0.35), 0, 0, 0, Math.PI / 2, i * 0.4);
    ring.position.set(0, 2.55, -3.4);
    g.add(ring);
  }

  // signal rings around phone
  const rings = [];
  for (let i = 0; i < 3; i++) {
    const ring = torus(0.22 + i * 0.08, 0.003, emissive('#7fd1ff', 0.35), 0, 0, 0, Math.PI / 2);
    ring.position.set(0, 1.02, 0);
    g.add(ring);
    rings.push(ring);
  }
  // directional arcs
  const arcs = [
    arcLine(1.6, -0.9, -0.2, 1.05, '#7fd1ff', 0.35),
    arcLine(1.3, 0.2, 0.9, 1.05, '#7fd1ff', 0.3),
    arcLine(1.0, 1.9, 2.6, 1.05, '#7fd1ff', 0.25),
  ];
  for (const a of arcs) g.add(a);

  // packets
  const packetPaths = [
    [[-0.05, 1.05, 0], [-0.5, 1.15, -0.8], [-1.2, 1.25, -2.2], [-1.7, 1.3, -3.0]],
    [[0.05, 1.05, 0], [0.35, 1.05, 0.1], [0.6, 1.0, 0.18]],
    [[0.05, 1.05, 0], [0.45, 1.05, -0.2], [0.8, 1.02, -0.1]],
  ];
  const packetMat = new THREE.MeshStandardMaterial({color: '#9bd4ff', emissive: '#38bdf8', emissiveIntensity: 1.8, roughness: 0.2});
  const packets = [];
  for (let i = 0; i < packetPaths.length; i++) {
    const curve = new THREE.CatmullRomCurve3(packetPaths[i].map(p => new THREE.Vector3(...p)));
    for (let j = 0; j < 5; j++) {
      const s = sphere(0.004, packetMat, 0, 0, 0, 10);
      g.add(s);
      packets.push({node: s, curve, phase: (j / 5 + i * 0.2) % 1});
    }
  }

  const dust = makeDust(200, 71);
  g.add(dust);

  const key = new THREE.DirectionalLight('#9fc8ff', 1.5);
  key.position.set(1.5, 2.8, 1.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2.5; key.shadow.camera.right = 2.5;
  key.shadow.camera.top = 2.5; key.shadow.camera.bottom = -2.5;
  g.add(key);
  const warm = new THREE.PointLight('#ffb46b', 0.35, 5);
  warm.position.set(-1.8, 1.5, -2.5);
  g.add(warm);

  return {
    group: g,
    pois,
    update(localT, t) {
      rings.forEach((ring, i) => {
        const s = 0.9 + 0.1 * Math.sin(t * 1.2 + i);
        ring.scale.setScalar(s);
        ring.material.opacity = 0.18 + 0.2 * (0.5 + 0.5 * Math.sin(t * 1.8 + i));
      });
      packets.forEach((p) => {
        const u = wrap01(t * 0.22 + p.phase);
        p.node.position.copy(p.curve.getPointAt(u));
        p.node.material.emissiveIntensity = 1.2 + 0.6 * Math.sin(t * 3 + p.phase * 10);
      });
      satellites.forEach((s) => {
        const a = t * 0.12 + s.phase;
        s.node.position.set(Math.cos(a) * 1.05, Math.sin(a) * 0.35, Math.sin(a) * 0.75);
        s.node.rotation.y = t * 0.8 + s.phase;
      });
      beacon.material.emissiveIntensity = 0.8 + 0.8 * (0.5 + 0.5 * Math.sin(t * 2.2));
      dust.userData.update(t, 0.12);
    },
    dispose() {},
  };
}
