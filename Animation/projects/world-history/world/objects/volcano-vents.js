// Reusable 3D Object: Glowing Volcanic / Hydrothermal Crust Hotspot Vents
import * as THREE from '../../vendor/three.module.js';

export function createVolcanicVents(count = 12, radius = 2.37) {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 });
  for (let i = 0; i < count; i++) {
    const v = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), mat);
    const th = (i / count) * Math.PI * 2, ph = Math.PI * (0.35 + (i % 3) * 0.15);
    v.position.set(Math.sin(ph) * Math.cos(th) * radius, Math.cos(ph) * radius, Math.sin(ph) * Math.sin(th) * radius);
    group.add(v);
  }
  return {
    group, mat,
    update(opacity = 0.85) { mat.opacity = opacity; }
  };
}
