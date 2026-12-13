// Reusable 3D Object: Modern Ocean Container Cargo Ship
import * as THREE from '../../vendor/three.module.js';

export function createCargoShip3D(scale = 1.0) {
  const group = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(2.4 * scale, 0.32 * scale, 0.62 * scale),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.7 })
  );
  const bridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.32 * scale, 0.58 * scale, 0.54 * scale),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
  );
  bridge.position.set(-0.85 * scale, 0.42 * scale, 0);
  group.add(hull, bridge);
  const cols = [0x0284c7, 0xd97706, 0x16a34a, 0xdc2626];
  for (let i = 0; i < 6; i++) {
    const c = new THREE.Mesh(
      new THREE.BoxGeometry(0.24 * scale, 0.24 * scale, 0.48 * scale),
      new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.6 })
    );
    c.position.set((-0.4 + i * 0.28) * scale, 0.28 * scale, 0);
    group.add(c);
  }
  return {
    group,
    update(t) {
      group.position.y = Math.sin(t * 1.8) * 0.05;
      group.rotation.z = Math.sin(t * 1.3) * 0.03;
    }
  };
}
