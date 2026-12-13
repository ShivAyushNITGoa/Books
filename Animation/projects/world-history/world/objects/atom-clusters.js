// Reusable 3D Object: Hydrogen & Helium Atomic Clusters (nuclei + orbiting electron shells)
import * as THREE from '../../vendor/three.module.js';

export function createHydrogenHeliumAtoms(count = 16) {
  const group = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8 });
  const nucMat = new THREE.MeshBasicMaterial({ color: 0xf87171, transparent: true, opacity: 0.95 });
  const atoms = [];
  for (let i = 0; i < count; i++) {
    const atom = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.02, 8, 24), ringMat);
    const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), nucMat);
    atom.add(ring, nuc);
    const th = (i / count) * Math.PI * 2, r = 2.2 + (i % 3) * 1.15;
    atom.position.set(Math.cos(th) * r, ((i % 4) - 1.5) * 1.1, Math.sin(th) * r);
    atom.rotation.set(i * 0.5, i * 0.8, 0);
    group.add(atom);
    atoms.push(atom);
  }
  return {
    group,
    update(t, opacity = 0.85) {
      ringMat.opacity = opacity; nucMat.opacity = opacity;
      group.rotation.y = -t * 0.25;
      atoms.forEach((a, i) => { a.rotation.x = t * (0.9 + (i % 3) * 0.3); });
    }
  };
}
