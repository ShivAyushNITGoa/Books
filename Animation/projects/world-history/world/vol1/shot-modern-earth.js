// Dedicated 3D visual module for Volume 1 · Chapter 1 · Parts 1 & 2 (2026 Modern Earth -> Borderless Earth)
import * as THREE from '../../vendor/three.module.js';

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

  // Glowing orbital network rings
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
  const ring1 = new THREE.Mesh(new THREE.RingGeometry(2.84, 2.87, 96), ringMat);
  ring1.rotation.x = Math.PI / 2.4;
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(3.08, 3.11, 96), ringMat);
  ring2.rotation.x = -Math.PI / 2.8; ring2.rotation.y = 0.6;
  group.add(ring1, ring2);

  return {
    group,
    update(t, prog) {
      earth.rotation.y = t * 0.18;
      clouds.rotation.y = t * 0.24;
      const vis = dissolveMode ? Math.max(0, 1.0 - prog * 2.2) : 1.0;
      satMat.opacity = vis;
      ringMat.opacity = vis * 0.35;
      arcMat.opacity = vis * 0.65;
      sats.forEach((s) => {
        const a = s.ang + t * s.spd;
        s.mesh.position.set(Math.cos(a) * s.rad, Math.sin(a) * Math.sin(s.inc) * s.rad, Math.sin(a) * Math.cos(s.inc) * s.rad);
        s.mesh.lookAt(0, 0, 0);
      });
    }
  };
}
