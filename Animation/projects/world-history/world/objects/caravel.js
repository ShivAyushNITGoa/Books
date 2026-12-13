// Reusable 3D Object: Ocean-Going Caravel Ship (wooden hull, mast & billowing sail)
import * as THREE from '../../vendor/three.module.js';

export function createCaravelShip3D(scale = 1.0) {
  const group = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(1.4 * scale, 0.32 * scale, 0.52 * scale),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 })
  );
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03 * scale, 0.04 * scale, 1.35 * scale, 8),
    new THREE.MeshStandardMaterial({ color: 0x92400e })
  );
  mast.position.y = 0.72 * scale;
  const sail = new THREE.Mesh(
    new THREE.PlaneGeometry(0.85 * scale, 0.95 * scale),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, side: THREE.DoubleSide, roughness: 0.7 })
  );
  sail.position.set(0.08 * scale, 0.82 * scale, 0);
  sail.rotation.y = Math.PI / 2;
  group.add(hull, mast, sail);
  return {
    group,
    update(t) {
      group.position.y = Math.sin(t * 2.4) * 0.08;
      group.rotation.z = Math.sin(t * 1.8) * 0.06;
    }
  };
}
