import * as THREE from '../../engine/vendor/three.module.js';

const material = (color, roughness = 0.75, metalness = 0.15) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const box = (parent, mat, position, size) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  mesh.position.set(...position); parent.add(mesh); return mesh;
};
const rod = (parent, mat, a, b, radius = 0.05) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, d.length(), 8), mat);
  mesh.position.copy(A).add(B).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  parent.add(mesh); return mesh;
};

/**
 * Reusable straight railway track, local forward +Z, ground at Y=0.
 * Optional three-wire overhead equipment is schematic scenery, not electrical engineering geometry.
 */
export function createRailwayTrack(parent, {
  position = [0, 0, 0], length = 60, gauge = 1.435, sleeperSpacing = 0.65,
  ballastWidth = 3.2, ballast = true, overhead = false, poleSpacing = 12,
  sleeperColor = 0x76583b, railColor = 0xa7acb2, rustColor = 0x8c482e,
} = {}) {
  if (![...position, length, gauge, sleeperSpacing, ballastWidth, poleSpacing].every(Number.isFinite) ||
      length <= 0 || gauge <= 0 || sleeperSpacing <= 0 || ballastWidth <= gauge || poleSpacing <= 0) {
    throw new Error('Invalid railway track dimensions');
  }
  const root = new THREE.Group(); root.name = 'Reusable railway track';
  root.position.fromArray(position); parent.add(root);
  const sleeperMat = material(sleeperColor, 0.94), railMat = material(railColor, 0.3, 0.78),
    rustMat = material(rustColor, 0.55, 0.55), ballastMat = material(0x77736d, 1),
    poleMat = material(0x4c5557, 0.55, 0.65), insulatorMat = material(0xb9c4b8, 0.4, 0.25),
    wireMat = material(0x343b3d, 0.4, 0.75);
  const meshes = [];
  if (ballast) meshes.push(box(root, ballastMat, [0, -0.16, 0], [ballastWidth, 0.18, length]));
  const sleeperCount = Math.floor(length / sleeperSpacing) + 1;
  for (let i = 0; i < sleeperCount; i++) {
    const z = -length / 2 + i * sleeperSpacing;
    if (z > length / 2) break;
    meshes.push(box(root, sleeperMat, [0, -0.015, z], [gauge + 1.1, 0.16, Math.min(0.42, sleeperSpacing * 0.9)]));
  }
  for (const side of [-1, 1]) {
    const x = side * gauge / 2;
    meshes.push(box(root, railMat, [x, 0.18, 0], [0.18, 0.08, length]));
    meshes.push(box(root, rustMat, [x, 0.04, 0], [0.055, 0.22, length]));
    meshes.push(box(root, railMat, [x, -0.08, 0], [0.3, 0.055, length]));
  }
  const poles = [], wires = [];
  if (overhead) {
    const count = Math.floor(length / poleSpacing) + 1;
    for (let i = 0; i <= count; i++) {
      const z = -length / 2 + i * poleSpacing;
      if (z > length / 2) break;
      for (const side of [-1, 1]) {
        const x = side * (gauge / 2 + 1.1);
        meshes.push(rod(root, poleMat, [x, 0, z], [x, 5, z], 0.09));
        meshes.push(box(root, poleMat, [x, 4.55, z], [0.12, 0.12, 2.4]));
        for (const dx of [-0.65, 0, 0.65]) {
          const insulator = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 8), insulatorMat);
          insulator.position.set(x + dx, 4.68, z); root.add(insulator); meshes.push(insulator);
        }
      }
      poles.push(z);
    }
    for (const dx of [-0.65, 0, 0.65]) {
      const points = [];
      const segments = Math.max(8, Math.ceil(length / 2));
      for (let i = 0; i <= segments; i++) {
        const t = i / segments, z = -length / 2 + t * length;
        const sag = 0.22 * (1 - Math.cos(t * Math.PI * 2 * Math.max(1, length / poleSpacing))) / 2;
        points.push(new THREE.Vector3(dx, 4.72 - sag, z));
      }
      const curve = new THREE.CatmullRomCurve3(points);
      const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, segments * 2, 0.012, 6, false), wireMat);
      root.add(wire); wires.push(wire);
    }
  }
  return {
    root, meshes, poles, wires, sleeperCount,
    dispose() {
      root.removeFromParent();
      root.traverse(o => o.geometry?.dispose());
      for (const m of [sleeperMat, railMat, rustMat, ballastMat, poleMat, insulatorMat, wireMat]) m.dispose();
    },
  };
}
