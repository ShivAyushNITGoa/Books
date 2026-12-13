// Reusable 3D Object: Tumbling 3D Rocky Asteroid Belt / Planetesimals
import * as THREE from '../../vendor/three.module.js';

export function createAsteroidBelt(count = 80, minDist = 3.0, maxDist = 7.5) {
  const group = new THREE.Group();
  const geo = new THREE.DodecahedronGeometry(0.09, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9 });
  const list = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.scale.setScalar(0.5 + Math.random() * 1.1);
    group.add(m);
    list.push({ mesh: m, dist: minDist + Math.random() * (maxDist - minDist), ang: Math.random() * Math.PI * 2, y: (Math.random() - 0.5) * 0.5, spd: 0.3 + Math.random() * 0.5 });
  }
  return {
    group,
    update(t) {
      list.forEach((as) => {
        const a = as.ang + t * as.spd;
        as.mesh.position.set(Math.cos(a) * as.dist, as.y, Math.sin(a) * as.dist);
        as.mesh.rotation.x = t * 1.4; as.mesh.rotation.y = t * 1.1;
      });
    }
  };
}
