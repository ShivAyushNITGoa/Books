// Reusable 3D Object: Icy Comet Swarm streaking toward a target planet
import * as THREE from '../../vendor/three.module.js';

export function createCometSwarm(count = 6) {
  const group = new THREE.Group();
  const comets = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(
      new THREE.ConeGeometry(0.08, 0.9, 10),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
    );
    group.add(m);
    comets.push({ mesh: m, phase: i / count, ang: (i / count) * Math.PI * 2, yOff: ((i % 3) - 1) * 1.4 });
  }
  return {
    group,
    update(t, active = true) {
      comets.forEach((cm) => {
        const p = (t * 0.45 + cm.phase) % 1;
        const r = 7.2 * (1 - p) + 2.4 * p;
        cm.mesh.position.set(Math.cos(cm.ang) * r, cm.yOff * (1 - p), Math.sin(cm.ang) * r);
        cm.mesh.lookAt(0, 0, 0);
        cm.mesh.material.opacity = active ? (1 - p) * 0.9 : 0;
      });
    }
  };
}
