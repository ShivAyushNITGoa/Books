// Dedicated 3D visual module for Volume 1 · Chapter 1 · Parts 1 & 2 (2026 Modern Earth -> Borderless Earth)
import * as THREE from '../../vendor/three.module.js';
import { createSmartphone3D, createSkyscraperCity3D, createCargoShip3D, createRefrigerator3D, createFlintSparks3D, createGreatPyramid3D, createCaravelShip3D, createApolloLander3D } from '../objects/index.js';

const loader = new THREE.TextureLoader();

export function createModernEarth3D(dissolveMode = false) {
  const group = new THREE.Group();
  const earthTex = loader.load('./assets/earth/surface-8k.jpg');
  const cloudTex = loader.load('./assets/earth/clouds-4k.png');

  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(2.3, 64, 64),
    new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.55, metalness: 0.1 })
  );
  group.add(earth);

  const clouds = new THREE.Mesh(
    new THREE.SphereGeometry(2.35, 64, 64),
    new THREE.MeshStandardMaterial({ map: cloudTex, transparent: true, opacity: 0.52, depthWrite: false })
  );
  group.add(clouds);

  // 24 orbiting LEO satellites
  const satGrp = new THREE.Group();
  const satGeo = new THREE.BoxGeometry(0.08, 0.04, 0.16);
  const satMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.95 });
  const sats = [];
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(satGeo, satMat);
    const inc = (i % 4) * 0.42 - 0.6;
    const rad = 2.85 + (i % 3) * 0.25;
    sats.push({ mesh: m, ang: (i / 24) * Math.PI * 2, rad, inc, spd: 0.45 + (i % 3) * 0.15 });
    satGrp.add(m);
  }
  group.add(satGrp);

  // 8 glowing 3D great-circle flight arcs + city hub beacons + moving airliners
  const arcMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 });
  const planeGeo = new THREE.SphereGeometry(0.04, 10, 10);
  const planeMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.95 });
  const hubGeo = new THREE.SphereGeometry(0.05, 10, 10);
  const hubMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.9 });
  const arcPairs = [
    [[40.7,-74],[51.5,-0.1]], [[51.5,-0.1],[28.6,77.2]], [[28.6,77.2],[35.7,139.7]],
    [[35.7,139.7],[37.8,-122.4]], [[40.7,-74],[-23.5,-46.6]], [[51.5,-0.1],[-33.9,18.4]],
    [[28.6,77.2],[-33.8,151.2]], [[1.3,103.8],[25.2,55.3]]
  ];
  const ll3 = (lat, lon, r) => {
    const ph = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180;
    return new THREE.Vector3(-r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th));
  };
  const arcGrp = new THREE.Group();
  const planes = [];
  arcPairs.forEach(([a, b], idx) => {
    const v0 = ll3(a[0], a[1], 2.33), v1 = ll3(b[0], b[1], 2.33);
    const mid = v0.clone().add(v1).multiplyScalar(0.5).normalize().multiplyScalar(2.92);
    const curve = new THREE.QuadraticBezierCurve3(v0, mid, v1);
    arcGrp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(32)), arcMat));
    const h0 = new THREE.Mesh(hubGeo, hubMat); h0.position.copy(v0);
    const h1 = new THREE.Mesh(hubGeo, hubMat); h1.position.copy(v1);
    arcGrp.add(h0, h1);
    const pl = new THREE.Mesh(planeGeo, planeMat);
    arcGrp.add(pl);
    planes.push({ mesh: pl, curve, phase: idx * 0.13 });
  });
  earth.add(arcGrp);

  // Glowing orbital network rings
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
  const ring1 = new THREE.Mesh(new THREE.RingGeometry(2.84, 2.87, 96), ringMat);
  ring1.rotation.x = Math.PI / 2.4;
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(3.08, 3.11, 96), ringMat);
  ring2.rotation.x = -Math.PI / 2.8; ring2.rotation.y = 0.6;
  group.add(ring1, ring2);

  // Foreground narrative 3D props synced to Parts 1 & 2
  const phone = createSmartphone3D(0.65); phone.group.position.set(3.6, -0.4, 1.4);
  const city = createSkyscraperCity3D(0.38); city.group.position.set(-3.7, -0.8, 1.2);
  const cargo = createCargoShip3D(0.45); cargo.group.position.set(3.7, 1.0, 1.2);
  const fridge = createRefrigerator3D(0.65); fridge.group.position.set(-3.7, -0.2, 1.3);
  const flint = createFlintSparks3D(0.85); flint.group.position.set(-3.8, 0.9, 1.2);
  const pyramid = createGreatPyramid3D(0.45); pyramid.group.position.set(-3.8, -0.9, 1.2);
  const caravel = createCaravelShip3D(0.55); caravel.group.position.set(3.8, -0.8, 1.2);
  const apollo = createApolloLander3D(0.65); apollo.group.position.set(3.8, 0.9, 1.2);
  if (!dissolveMode) group.add(phone.group, city.group, cargo.group, fridge.group);
  else group.add(flint.group, pyramid.group, caravel.group, apollo.group);

  return {
    group,
    update(t, prog) {
      earth.rotation.y = t * 0.18;
      clouds.rotation.y = t * 0.24;
      if (!dissolveMode) {
        city.group.visible = prog < 0.44;
        cargo.group.visible = prog > 0.08 && prog < 0.44;
        phone.group.visible = prog > 0.14 && prog < 0.44;
        fridge.group.visible = prog >= 0.44 && prog < 0.76;
        city.update(t); cargo.update(t); phone.update(t); fridge.update(t);
      } else {
        flint.group.visible = prog > 0.40 && prog < 0.65;
        pyramid.group.visible = prog > 0.55;
        caravel.group.visible = prog > 0.68;
        apollo.group.visible = prog > 0.78;
        flint.update(t); pyramid.update(t); caravel.update(t); apollo.update(t);
      }
      const vis = dissolveMode ? Math.max(0, 1.0 - prog * 2.2) : 1.0;
      satMat.opacity = vis;
      ringMat.opacity = vis * 0.35;
      arcMat.opacity = vis * 0.65;
      planeMat.opacity = vis * 0.95;
      hubMat.opacity = vis * 0.9;
      planes.forEach((p) => {
        const u = (t * 0.28 + p.phase) % 1;
        p.mesh.position.copy(p.curve.getPoint(u));
      });
      sats.forEach((s) => {
        const a = s.ang + t * s.spd;
        s.mesh.position.set(Math.cos(a) * s.rad, Math.sin(a) * Math.sin(s.inc) * s.rad, Math.sin(a) * Math.cos(s.inc) * s.rad);
        s.mesh.lookAt(0, 0, 0);
      });
    }
  };
}
