// Reusable 3D Object: Deep-Sea Black-Smoker Hydrothermal Vent Chimney + Mineral Plume
import * as THREE from '../../vendor/three.module.js';

export function createHydrothermalVent3D() {
  const group = new THREE.Group();
  const chimney = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.85, 2.6, 18),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.92 })
  );
  const throat = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xf97316 })
  );
  throat.position.y = 1.28;
  group.add(chimney, throat);

  const N = 220, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i*3] = (Math.random() - 0.5) * 0.6;
    pos[i*3+1] = 1.3 + Math.random() * 4.2;
    pos[i*3+2] = (Math.random() - 0.5) * 0.6;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const plume = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xfb923c, size: 0.14, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending }));
  group.add(plume);
  return {
    group,
    update(t) {
      const arr = pGeo.attributes.position.array;
      for (let i = 0; i < N; i++) {
        arr[i*3+1] += 0.04;
        if (arr[i*3+1] > 5.5) arr[i*3+1] = 1.3;
        arr[i*3] += Math.sin(t * 2 + i) * 0.004;
      }
      pGeo.attributes.position.needsUpdate = true;
    }
  };
}
