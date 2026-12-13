// Reusable 3D Object: Rotating Double-Helix RNA/DNA Strand (24 base-pair rungs)
import * as THREE from '../../vendor/three.module.js';

export function createDnaHelix3D(rungs = 24) {
  const group = new THREE.Group();
  const matA = new THREE.MeshBasicMaterial({ color: 0x34d399 });
  const matB = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const rungMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 });
  for (let i = 0; i < rungs; i++) {
    const y = (i - rungs / 2) * 0.22;
    const a = i * 0.45;
    const n1 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), matA);
    n1.position.set(Math.cos(a) * 0.65, y, Math.sin(a) * 0.65);
    const n2 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), matB);
    n2.position.set(-Math.cos(a) * 0.65, y, -Math.sin(a) * 0.65);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 6), rungMat);
    bar.position.y = y; bar.rotation.z = Math.PI / 2; bar.rotation.y = -a;
    group.add(n1, n2, bar);
  }
  return {
    group,
    update(t) { group.rotation.y = t * 0.85; }
  };
}
