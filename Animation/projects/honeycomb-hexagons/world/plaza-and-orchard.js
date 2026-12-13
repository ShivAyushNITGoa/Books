// Orchard, Oak Honey Barrels, Walkway Flower Archways & Mr. Syn Ceremonial Columns
import * as THREE from 'three';
import { terrainHeight, seedRandom } from './terrain.js';
import { createWoodMaterial } from './materials.js';

export function buildPlazaAndOrchard(scene) {
  const rng = seedRandom(61234);
  const woodMat = createWoodMaterial('#8c5a3c');
  const darkWood = createWoodMaterial('#5c4033');
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.75 });
  const blossomMat = new THREE.MeshLambertMaterial({ color: 0xfbcfe8 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.8 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.8 });
  const leafMat = new THREE.MeshLambertMaterial({ color: 0x4d7c0f });

  // 1. Sunlit Blossom Orchard (28 blooming fruit trees flanking the valley)
  for (let i = 0; i < 28; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (16 + rng() * 14);
    const z = 20 - i * 7.2;
    const y = terrainHeight(x, z);
    const tree = new THREE.Group();
    tree.position.set(x, y, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.8, 7), darkWood);
    trunk.position.y = 1.4;
    const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(1.65, 1), blossomMat);
    canopy.position.y = 3.2;
    tree.add(trunk, canopy);
    scene.add(tree);
  }

  // 2. Oak Honey Barrels with Iron Hoops beside the Barn & Pantry Hall
  [[-10.2, 13.5], [-9.2, 14.2], [7.8, -64.5], [8.6, -63.8], [-7.8, -138.0]].forEach(([bx, bz]) => {
    const barrel = new THREE.Group();
    barrel.position.set(bx, terrainHeight(bx, bz), bz);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.35, 12), woodMat);
    body.position.y = 0.68;
    barrel.add(body);
    [0.25, 0.68, 1.1].forEach(hy => {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.035, 6, 16), ironMat);
      hoop.rotation.x = Math.PI / 2;
      hoop.position.y = hy;
      barrel.add(hoop);
    });
    scene.add(barrel);
  });

  // 3. Flowering Garden Archways spanning the walkway between zones
  [-18, -52, -86, -124, -162].forEach(az => {
    const arch = new THREE.Group();
    arch.position.set(0, terrainHeight(0, az), az);
    const curve = new THREE.TorusGeometry(5.6, 0.22, 8, 20, Math.PI);
    const frame = new THREE.Mesh(curve, darkWood);
    frame.position.y = 2.6;
    const foliage = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.42, 6, 16, Math.PI), leafMat);
    foliage.position.y = 2.75;
    arch.add(frame, foliage);
    scene.add(arch);
  });

  // 4. Ceremonial Stone & Gold Columns framing the Mr. Syn Logo Plaza (z = -182)
  [[-6.5, -180], [6.5, -180], [-8.5, -186], [8.5, -186]].forEach(([cx, cz]) => {
    const col = new THREE.Group();
    col.position.set(cx, terrainHeight(cx, cz), cz);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 6.2, 12), stoneMat);
    shaft.position.y = 3.1;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.55, 0.45, 6), goldMat);
    cap.position.y = 6.35;
    col.add(shaft, cap);
    scene.add(col);
  });
}
