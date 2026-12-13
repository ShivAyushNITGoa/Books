// Reusable 3D Object: Great Pyramid of Giza (limestone tiers + golden electrum capstone)
import * as THREE from '../../vendor/three.module.js';

export function createGreatPyramid3D(scale = 1.0) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.ConeGeometry(1.6 * scale, 1.35 * scale, 4),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.82 })
  );
  body.rotation.y = Math.PI / 4;
  body.position.y = 0.675 * scale;
  const capstone = new THREE.Mesh(
    new THREE.ConeGeometry(0.28 * scale, 0.24 * scale, 4),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.45, metalness: 0.6, roughness: 0.25 })
  );
  capstone.rotation.y = Math.PI / 4;
  capstone.position.y = 1.24 * scale;
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(3.2 * scale, 0.14 * scale, 3.2 * scale),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.95 })
  );
  group.add(plinth, body, capstone);
  return {
    group,
    update(t) { group.rotation.y = t * 0.22; }
  };
}
