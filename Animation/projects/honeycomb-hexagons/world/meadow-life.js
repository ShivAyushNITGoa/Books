// Living Meadow Details: 1,600 Instanced Grass Tufts, Wooden Footbridge Over Stream,
// River Boulders, Wooden Apiary Signpost, and 8 Animated Fluttering 3D Butterflies.
import * as THREE from 'three';
import { terrainHeight, seedRandom } from './terrain.js';
import { createWoodMaterial } from './materials.js';

export function buildMeadowLife(scene) {
  const rng = seedRandom(88421);
  const woodMat = createWoodMaterial('#8c5a3c');
  const darkWood = createWoodMaterial('#5c4033');
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.92 });

  // 1. 1,600 Instanced Sunlit Grass Tufts across the meadow floor
  const grassGeo = new THREE.ConeGeometry(0.14, 0.72, 4);
  const grassMat = new THREE.MeshLambertMaterial({ color: 0x65a30d });
  const grassCount = 1600;
  const grass = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  for (let i = 0; i < grassCount; i++) {
    const x = (rng() - 0.5) * 110;
    const z = 48 - rng() * 240;
    const y = terrainHeight(x, z);
    const s = 0.65 + rng() * 0.95;
    dummy.position.set(x, y + 0.3 * s, z);
    dummy.rotation.set((rng() - 0.5) * 0.25, rng() * Math.PI * 2, (rng() - 0.5) * 0.25);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    grass.setMatrixAt(i, dummy.matrix);
    col.setHSL(0.24 + (rng() - 0.5) * 0.05, 0.55, 0.34 + rng() * 0.16);
    grass.setColorAt(i, col);
  }
  grass.instanceMatrix.needsUpdate = true;
  grass.instanceColor.needsUpdate = true;
  scene.add(grass);

  // 2. Mossy River Boulders lining the stream bank & forest edge
  const boulderGeo = new THREE.DodecahedronGeometry(0.85, 1);
  const boulderCount = 65;
  const boulders = new THREE.InstancedMesh(boulderGeo, rockMat, boulderCount);
  for (let i = 0; i < boulderCount; i++) {
    const x = 14 + rng() * 14;
    const z = 48 - rng() * 90;
    const y = terrainHeight(x, z);
    const sx = 0.6 + rng() * 1.1;
    dummy.position.set(x, y + 0.2, z);
    dummy.rotation.set(rng(), rng(), rng());
    dummy.scale.set(sx, sx * 0.62, sx * 0.85);
    dummy.updateMatrix();
    boulders.setMatrixAt(i, dummy.matrix);
  }
  boulders.instanceMatrix.needsUpdate = true;
  scene.add(boulders);

  // 3. Rustic Wooden Arch Footbridge spanning the meadow stream at (19, z = 14)
  const bridge = new THREE.Group();
  bridge.position.set(19, terrainHeight(19, 14) + 0.6, 14);
  bridge.rotation.y = 0.2;
  for (let i = -4; i <= 4; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 2.8), woodMat);
    plank.position.set(i * 0.72, Math.cos(i * 0.25) * 0.55, 0);
    bridge.add(plank);
  }
  [-1.3, 1.3].forEach(rz => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 0.14), darkWood);
    rail.position.set(0, 1.35, rz);
    bridge.add(rail);
  });
  scene.add(bridge);

  // 4. Wooden Apiary Signpost beside the walkway
  const sign = new THREE.Group();
  sign.position.set(4.8, terrainHeight(4.8, 12), 12);
  sign.rotation.y = -0.35;
  const sPost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 8), darkWood);
  sPost.position.y = 1.6;
  const plank1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.48, 0.12), woodMat);
  plank1.position.set(0.3, 2.65, 0.14);
  const plank2 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.12), woodMat);
  plank2.position.set(-0.2, 2.08, 0.14);
  sign.add(sPost, plank1, plank2);
  scene.add(sign);

  // 5. 8 Colorful Animated 3D Butterflies fluttering over the wildflowers
  const butterflies = [];
  const bfColors = [0xf472b6, 0x38bdf8, 0xfbbf24, 0xc084fc, 0xfb923c];
  const wingGeo = new THREE.CircleGeometry(0.24, 6);
  for (let i = 0; i < 8; i++) {
    const bf = new THREE.Group();
    const wMat = new THREE.MeshBasicMaterial({ color: bfColors[i % bfColors.length], side: THREE.DoubleSide });
    const leftW = new THREE.Mesh(wingGeo, wMat); leftW.position.x = -0.18;
    const rightW = new THREE.Mesh(wingGeo, wMat); rightW.position.x = 0.18;
    const lp = new THREE.Group(); lp.add(leftW);
    const rp = new THREE.Group(); rp.add(rightW);
    bf.add(lp, rp);
    bf.userData = { lp, rp, cx: (i % 2 ? 1 : -1) * (3 + i * 0.9), cy: -1.8 + (i % 3) * 0.8, cz: 18 - i * 6, r: 2.2 + (i % 3), spd: 1.1 + i * 0.12, ph: i * 1.1 };
    scene.add(bf);
    butterflies.push(bf);
  }

  return {
    update(time) {
      butterflies.forEach(bf => {
        const d = bf.userData;
        const a = time * d.spd + d.ph;
        bf.position.set(d.cx + Math.cos(a) * d.r, d.cy + Math.sin(a * 2.1) * 0.55, d.cz + Math.sin(a) * d.r);
        bf.rotation.y = -a;
        const flap = Math.sin(time * 18 + d.ph) * 0.85;
        d.lp.rotation.y = flap;
        d.rp.rotation.y = -flap;
      });
    }
  };
}
