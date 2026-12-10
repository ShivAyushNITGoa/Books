import * as THREE from '../../engine/vendor/three.module.js';

const makeMaterial = (color, roughness = 1) => new THREE.MeshStandardMaterial({ color, roughness, flatShading: true });

/** Build one weathered, flat-topped sandstone mesa. Local ground is Y=0. */
export function createMesa(parent, {
  position = [0, 0, 0], width = 24, height = 36, depth = 28,
  color = 0x995b45, sides = 12, seed = 17,
} = {}) {
  if (![...position, width, height, depth].every(Number.isFinite) ||
      width <= 0 || height <= 0 || depth <= 0 || !Number.isInteger(sides) || sides < 6) {
    throw new Error('Invalid mesa dimensions');
  }
  const root = new THREE.Group();
  root.name = 'Sandstone mesa';
  root.position.fromArray(position);
  parent.add(root);
  const geometry = new THREE.CylinderGeometry(1, 1, 1, sides, 8, false);
  let state = seed >>> 0;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i);
    const radial = 1 + 0.035 * Math.sin(x * 19 + z * 13 + seed) + 0.018 * Math.sin(y * 61 + x * 7);
    p.setXYZ(i, x * radial, y, z * radial);
  }
  geometry.computeVertexNormals();
  const material = makeMaterial(color);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.scale.set(width, height, depth);
  mesh.position.y = height / 2;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  root.add(mesh);
  // Small talus blocks soften the foot without baking in a story-specific layout.
  const talusMaterial = makeMaterial(0x805044);
  const talusGeometry = new THREE.DodecahedronGeometry(1, 0);
  const talus = new THREE.InstancedMesh(talusGeometry, talusMaterial, 12);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const r = 0.48 + random() * 0.12;
    dummy.position.set(Math.cos(angle) * r * width, 0.12 + random() * 0.25, Math.sin(angle) * r * depth);
    dummy.rotation.set(random(), random() * Math.PI, random());
    const s = 0.7 + random() * 0.8;
    dummy.scale.set(s * width * 0.045, s * height * 0.018, s * depth * 0.045);
    dummy.updateMatrix();
    talus.setMatrixAt(i, dummy.matrix);
  }
  root.add(talus);
  return {
    root, mesh,
    dispose() {
      root.removeFromParent();
      geometry.dispose(); material.dispose(); talusGeometry.dispose(); talusMaterial.dispose();
    },
  };
}

/** Saguaro-style cactus with configurable height and paired arms. */
export function createSaguaro(parent, {
  position = [0, 0, 0], height = 2.4, radius = 0.16, color = 0x39716d,
  arms = [[-1, 0.38], [1, 0.58]],
} = {}) {
  if (![...position, height, radius].every(Number.isFinite) || height <= 0 || radius <= 0 ||
      !Array.isArray(arms) || arms.some(a => !Array.isArray(a) || a.length !== 2 || !a.every(Number.isFinite))) {
    throw new Error('Invalid cactus dimensions');
  }
  const root = new THREE.Group();
  root.name = 'Saguaro cactus';
  root.position.fromArray(position);
  parent.add(root);
  const material = makeMaterial(color, 0.9);
  const parts = [];
  const cylinder = (r, h, x, y, z, radial = 8) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, radial), material);
    mesh.position.set(x, y, z); mesh.castShadow = true; root.add(mesh); parts.push(mesh); return mesh;
  };
  const sphere = (r, x, y, z) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), material);
    mesh.position.set(x, y, z); root.add(mesh); parts.push(mesh); return mesh;
  };
  cylinder(radius, height, 0, height / 2, 0);
  sphere(radius, 0, height, 0);
  for (const [side, fraction] of arms) {
    const y = height * fraction, armLength = height * 0.23;
    cylinder(radius * 0.82, armLength, side * armLength * 0.52, y, 0);
    cylinder(radius * 0.68, armLength * 0.7, side * armLength, y + armLength * 0.34, 0);
    sphere(radius * 0.82, side * armLength, y + armLength * 0.69, 0);
  }
  return {
    root, parts,
    dispose() { root.removeFromParent(); for (const p of parts) p.geometry.dispose(); material.dispose(); },
  };
}

/** Deterministic arid outcrop scatter; returns individually disposable mesa/cactus groups. */
export function createAridLandforms(parent, {
  seed = 872, mesaCount = 12, cactusCount = 24, extent = [180, 300],
  mesaHeight = [24, 70], cactusHeight = [0.8, 2.2], rockColor = 0x995b45,
} = {}) {
  if (![seed, mesaCount, cactusCount, ...extent, ...mesaHeight, ...cactusHeight].every(Number.isFinite) ||
      !Number.isInteger(mesaCount) || mesaCount < 0 || !Number.isInteger(cactusCount) || cactusCount < 0 ||
      extent.length !== 2 || mesaHeight.length !== 2 || cactusHeight.length !== 2 ||
      extent.some(v => v <= 0) || mesaHeight[0] <= 0 || mesaHeight[1] < mesaHeight[0] ||
      cactusHeight[0] <= 0 || cactusHeight[1] < cactusHeight[0]) {
    throw new Error('Invalid arid landform options');
  }
  let state = seed >>> 0;
  const random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
  const mesas = [], cacti = [];
  for (let i = 0; i < mesaCount; i++) {
    const h = mesaHeight[0] + random() * (mesaHeight[1] - mesaHeight[0]);
    mesas.push(createMesa(parent, {
      position: [(random() - 0.5) * extent[0], 0, (random() - 0.5) * extent[1]],
      width: 12 + random() * 30, height: h, depth: 14 + random() * 34,
      color: rockColor, seed: Math.floor(random() * 0x7fffffff),
    }));
  }
  for (let i = 0; i < cactusCount; i++) {
    const h = cactusHeight[0] + random() * (cactusHeight[1] - cactusHeight[0]);
    cacti.push(createSaguaro(parent, {
      position: [(random() - 0.5) * extent[0] * 0.72, 0, (random() - 0.5) * extent[1] * 0.72],
      height: h, radius: 0.07 + h * 0.045,
    }));
  }
  return {
    mesas, cacti,
    dispose() { for (const item of [...mesas, ...cacti]) item.dispose(); },
  };
}
