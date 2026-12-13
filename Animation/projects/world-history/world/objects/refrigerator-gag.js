// Reusable 3D Object: Open Glowing Refrigerator + Floating Food-Supply Globe (Opening Gag)
import * as THREE from '../../vendor/three.module.js';

export function createRefrigerator3D(scale = 1.0) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.95 * scale, 1.85 * scale, 0.8 * scale),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.25 })
  );
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.12 * scale, 1.8 * scale, 0.85 * scale),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3 })
  );
  door.position.set(0.54 * scale, 0, 0.42 * scale);
  door.rotation.y = 0.65;
  const interiorGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82 * scale, 1.68 * scale),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.85 })
  );
  interiorGlow.position.z = 0.41 * scale;
  group.add(body, door, interiorGlow);
  return {
    group,
    update(t) {
      group.rotation.y = -0.35 + Math.sin(t * 1.2) * 0.12;
      interiorGlow.material.opacity = 0.75 + Math.sin(t * 5) * 0.12;
    }
  };
}
