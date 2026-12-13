// Reusable 3D Object: Complex Eukaryotic Cell (translucent membrane, nucleus, mitochondria)
import * as THREE from '../../vendor/three.module.js';

export function createEukaryoteCell3D(radius = 1.35) {
  const group = new THREE.Group();
  const membrane = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 48, 48),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.35, transparent: true, opacity: 0.32, roughness: 0.25 })
  );
  const nucleus = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.36, 32, 32),
    new THREE.MeshStandardMaterial({ color: 0x8b5cf6, emissive: 0x7c3aed, emissiveIntensity: 0.55, roughness: 0.4 })
  );
  group.add(membrane, nucleus);
  const mitos = [];
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.11, 0.22, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.6 })
    );
    const a = (i / 5) * Math.PI * 2;
    m.position.set(Math.cos(a) * radius * 0.58, ((i % 3) - 1) * 0.32, Math.sin(a) * radius * 0.58);
    m.rotation.set(i, i * 0.7, 0.5);
    group.add(m);
    mitos.push(m);
  }
  return {
    group,
    update(t) {
      group.rotation.y = t * 0.3;
      membrane.scale.setScalar(1 + Math.sin(t * 2.5) * 0.03);
      mitos.forEach((m, i) => { m.rotation.z = t * 0.8 + i; });
    }
  };
}
