// Dedicated 3D visual module for Volume 1 · Chapter 1 · Part 6 (Yellow Sun & Proto-Earth Accretion Disk)
import * as THREE from '../../vendor/three.module.js';

export function createSolarAccretion3D() {
  const group = new THREE.Group();

  // Towering Yellow Sun
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 64, 64),
    new THREE.MeshBasicMaterial({ color: 0xfde047 })
  );
  const corona = new THREE.Mesh(
    new THREE.SphereGeometry(2.42, 48, 48),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, side: THREE.BackSide })
  );
  group.add(sun, corona);

  // 2,400-particle Keplerian protoplanetary accretion disk
  const N = 2400, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 2.9 + Math.random() * 4.8, a = Math.random() * Math.PI * 2;
    pos[i*3] = Math.cos(a) * r; pos[i*3+1] = (Math.random() - 0.5) * 0.35; pos[i*3+2] = Math.sin(a) * r;
    const c = new THREE.Color().setHSL(0.08 + Math.random() * 0.08, 0.9, 0.58);
    col[i*3] = c.r; col[i*3+1] = c.g; col[i*3+2] = c.b;
  }
  const dGeo = new THREE.BufferGeometry();
  dGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  dGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const disk = new THREE.Points(dGeo, new THREE.PointsMaterial({ size: 0.1, vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending }));
  group.add(disk);

  // Molten Proto-Earth orbiting in disk
  const protoEarth = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 36, 36),
    new THREE.MeshStandardMaterial({ color: 0x9a3412, emissive: 0xea580c, emissiveIntensity: 0.9, roughness: 0.65 })
  );
  group.add(protoEarth);

  return {
    group,
    update(t, prog) {
      sun.scale.setScalar(0.85 + Math.min(0.25, prog * 0.4) + Math.sin(t * 4) * 0.02);
      disk.rotation.y = t * 0.25;
      const a = t * 0.55;
      protoEarth.position.set(Math.cos(a) * 4.6, 0.05, Math.sin(a) * 4.6);
      protoEarth.rotation.y = t * 0.9;
    }
  };
}
