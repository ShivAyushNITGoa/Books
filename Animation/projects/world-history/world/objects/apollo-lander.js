// Reusable 3D Object: Apollo Lunar Module (gold-foil descent stage, 4 legs & ascent cabin)
import * as THREE from '../../vendor/three.module.js';

export function createApolloLander3D(scale = 1.0) {
  const group = new THREE.Group();
  const descent = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55 * scale, 0.62 * scale, 0.42 * scale, 8),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.75, roughness: 0.3 })
  );
  const ascent = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.45 * scale, 0),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.5, roughness: 0.4 })
  );
  ascent.position.y = 0.48 * scale;
  group.add(descent, ascent);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * scale, 0.025 * scale, 0.75 * scale, 6), legMat);
    leg.position.set(Math.cos(a) * 0.65 * scale, -0.32 * scale, Math.sin(a) * 0.65 * scale);
    leg.rotation.z = Math.cos(a) * -0.45; leg.rotation.x = Math.sin(a) * 0.45;
    group.add(leg);
  }
  return {
    group,
    update(t) { group.rotation.y = t * 0.35; }
  };
}
