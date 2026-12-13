// Reusable 3D Object: Clashing Flint Stones + Golden Sparks ("banging two rocks together")
import * as THREE from '../../vendor/three.module.js';

export function createFlintSparks3D(scale = 1.0) {
  const group = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.92 });
  const r1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38 * scale, 0), rockMat);
  const r2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34 * scale, 0), rockMat);
  const spark = new THREE.Mesh(
    new THREE.SphereGeometry(0.18 * scale, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0, blending: THREE.AdditiveBlending })
  );
  group.add(r1, r2, spark);
  return {
    group,
    update(t) {
      const k = Math.abs(Math.sin(t * 4.5));
      r1.position.x = -(0.22 + k * 0.35) * scale;
      r2.position.x = (0.22 + k * 0.35) * scale;
      spark.material.opacity = k < 0.18 ? 0.95 : 0;
      spark.scale.setScalar(1 + (1 - k) * 1.6);
    }
  };
}
