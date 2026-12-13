// Reusable 3D Object: Glowing Pocket Smartphone + Floating Holographic Knowledge Globe
import * as THREE from '../../vendor/three.module.js';

export function createSmartphone3D(scale = 1.0) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.68 * scale, 1.32 * scale, 0.08 * scale),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.75, roughness: 0.25 })
  );
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.60 * scale, 1.20 * scale),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
  );
  screen.position.z = 0.042 * scale;
  const holo = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.26 * scale, 1),
    new THREE.MeshBasicMaterial({ color: 0xfde047, wireframe: true, transparent: true, opacity: 0.85 })
  );
  holo.position.set(0, 0.1 * scale, 0.42 * scale);
  group.add(body, screen, holo);
  return {
    group,
    update(t) {
      group.rotation.y = Math.sin(t * 0.7) * 0.35;
      holo.rotation.y = t * 1.4; holo.rotation.x = t * 0.8;
    }
  };
}
