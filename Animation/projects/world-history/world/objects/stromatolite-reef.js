// Reusable 3D Object: Cyanobacteria Stromatolite Reef + Rising O2 Bubbles
import * as THREE from '../../vendor/three.module.js';

export function createStromatoliteReef3D() {
  const group = new THREE.Group();
  const moundMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x047857, emissiveIntensity: 0.35, roughness: 0.75 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, r = i === 0 ? 0 : 1.1 + (i % 2) * 0.5;
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.42 + (i % 3) * 0.12, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), moundMat);
    m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    group.add(m);
  }
  const N = 120, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i*3] = (Math.random() - 0.5) * 3.2; pos[i*3+1] = Math.random() * 4.0; pos[i*3+2] = (Math.random() - 0.5) * 3.2;
  }
  const bGeo = new THREE.BufferGeometry();
  bGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const bubbles = new THREE.Points(bGeo, new THREE.PointsMaterial({ color: 0xa7f3d0, size: 0.1, transparent: true, opacity: 0.85 }));
  group.add(bubbles);
  return {
    group,
    update(t) {
      const arr = bGeo.attributes.position.array;
      for (let i = 0; i < N; i++) {
        arr[i*3+1] += 0.03;
        if (arr[i*3+1] > 4.2) arr[i*3+1] = 0.2;
      }
      bGeo.attributes.position.needsUpdate = true;
    }
  };
}
