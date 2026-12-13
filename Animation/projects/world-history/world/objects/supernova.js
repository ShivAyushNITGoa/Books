// Reusable 3D Object: Multi-Shell Supernova Remnant (C, O, Fe) + Polar Gamma-Ray Jets
import * as THREE from '../../vendor/three.module.js';

export function createSupernovaRemnant() {
  const group = new THREE.Group();
  const shells = [0x38bdf8, 0xfbbf24, 0xfb923c].map((hex) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.6, 36, 36),
      new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0, wireframe: true, blending: THREE.AdditiveBlending })
    );
    group.add(m);
    return m;
  });
  const jetMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
  const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.35, 11, 16, 1, true), jetMat);
  group.add(jet);
  return {
    group,
    update(t, k = 0) {
      jetMat.opacity = Math.sin(Math.min(1, Math.max(0, k)) * Math.PI) * 0.75;
      shells.forEach((sh, i) => {
        sh.scale.setScalar(1 + k * (7.5 + i * 2.4));
        sh.material.opacity = k > 0 ? Math.max(0, 0.75 - k * 0.8) : 0;
        sh.rotation.y = t * (0.4 + i * 0.2);
      });
    }
  };
}
