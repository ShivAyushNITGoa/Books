// Reusable 3D Object: Cratered Moon + optional orbital ring
import * as THREE from '../../vendor/three.module.js';

export function createMoonObject(radius = 0.56, orbitRadius = 4.3) {
  const group = new THREE.Group();
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 40, 40),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.92, metalness: 0.05 })
  );
  const orbitRing = new THREE.Mesh(
    new THREE.RingGeometry(orbitRadius - 0.02, orbitRadius + 0.02, 96),
    new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
  );
  orbitRing.rotation.x = Math.PI / 2;
  group.add(orbitRing, moon);
  return {
    group, moon, orbitRing,
    update(t, speed = 0.65) {
      const a = t * speed;
      moon.position.set(Math.cos(a) * orbitRadius, 0.2, Math.sin(a) * orbitRadius);
      moon.rotation.y = t * 0.4;
    }
  };
}
