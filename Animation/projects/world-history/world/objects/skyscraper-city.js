// Reusable 3D Object: Illuminated 25-Skyscraper Modern City Skyline Grid
import * as THREE from '../../vendor/three.module.js';

export function createSkyscraperCity3D(scale = 1.0) {
  const group = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(3.4 * scale, 0.1 * scale, 3.4 * scale),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 })
  );
  group.add(base);
  for (let gx = -2; gx <= 2; gx++) {
    for (let gz = -2; gz <= 2; gz++) {
      const h = (0.45 + Math.abs(Math.sin(gx * 2.1 + gz * 3.7)) * 1.65) * scale;
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(0.42 * scale, h, 0.42 * scale),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: (gx + gz) % 2 === 0 ? 0x38bdf8 : 0xfbbf24, emissiveIntensity: 0.25, roughness: 0.4 })
      );
      b.position.set(gx * 0.62 * scale, h * 0.5 + 0.05 * scale, gz * 0.62 * scale);
      group.add(b);
    }
  }
  return {
    group,
    update(t) { group.rotation.y = t * 0.15; }
  };
}
