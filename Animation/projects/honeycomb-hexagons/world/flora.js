// Dedicated World Element: Detailed Multi-Species Woodland & Meadow Wildflowers
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { seedRandom, terrainHeight } from './terrain.js';

export function buildFlora(scene) {
  const rng = seedRandom(4201859);
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x65503c });
  const oakMat = new THREE.MeshLambertMaterial({ color: 0x4b743f });
  const pineMat = new THREE.MeshLambertMaterial({ color: 0x2d5a3c });

  const count = 320;
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.34, 4.2, 7), trunkMat, count);
  const oaks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.95, 1), oakMat, count);
  const pinesLow = new THREE.InstancedMesh(new THREE.ConeGeometry(1.8, 3.8, 7), pineMat, count);
  const pinesTop = new THREE.InstancedMesh(new THREE.ConeGeometry(1.25, 3.2, 7), pineMat, count);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  let placed = 0, oakIdx = 0, pineIdx = 0;
  for (let i = 0; i < count * 4 && placed < count; i++) {
    const x = (rng() - 0.5) * 320;
    const z = 70 - rng() * 320;
    if (Math.abs(x) < 19) continue;
    const s = 0.85 + rng() * 1.35;
    const y = terrainHeight(x, z);
    dummy.position.set(x, y + 2.0 * s, z);
    dummy.scale.set(s, s, s);
    dummy.rotation.y = rng() * Math.PI * 2;
    dummy.updateMatrix();
    trunks.setMatrixAt(placed, dummy.matrix);

    if (rng() > 0.45) {
      dummy.position.set(x, y + 4.4 * s, z);
      dummy.scale.set(s * 1.15, s * (0.9 + rng() * 0.45), s * 1.15);
      dummy.updateMatrix();
      oaks.setMatrixAt(oakIdx, dummy.matrix);
      color.setHSL(0.26 + (rng() - 0.5) * 0.06, 0.44, 0.30 + rng() * 0.16);
      oaks.setColorAt(oakIdx, color);
      oakIdx++;
    } else {
      dummy.position.set(x, y + 3.8 * s, z);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      pinesLow.setMatrixAt(pineIdx, dummy.matrix);
      dummy.position.set(x, y + 5.9 * s, z);
      dummy.updateMatrix();
      pinesTop.setMatrixAt(pineIdx, dummy.matrix);
      color.setHSL(0.36 + (rng() - 0.5) * 0.05, 0.40, 0.24 + rng() * 0.12);
      pinesLow.setColorAt(pineIdx, color);
      pinesTop.setColorAt(pineIdx, color);
      pineIdx++;
    }
    placed++;
  }
  trunks.count = placed; oaks.count = oakIdx; pinesLow.count = pinesTop.count = pineIdx;
  [trunks, oaks, pinesLow, pinesTop].forEach(m => {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    scene.add(m);
  });

  // 450 Wildflowers with green stems & bright blossoms
  const fRng = seedRandom(99123);
  const fCount = 450;
  const stems = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 5), oakMat, fCount);
  const heads = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.22, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), fCount);
  const palette = [0xfef08a, 0xf472b6, 0x38bdf8, 0xfb923c, 0xffffff, 0xc084fc];
  for (let i = 0; i < fCount; i++) {
    const x = (fRng() - 0.5) * 85;
    const z = 42 - fRng() * 88;
    const y = terrainHeight(x, z);
    const sc = 0.65 + fRng() * 0.85;
    dummy.position.set(x, y + 0.25 * sc, z);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    stems.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, y + 0.55 * sc, z);
    dummy.updateMatrix();
    heads.setMatrixAt(i, dummy.matrix);
    color.setHex(palette[i % palette.length]);
    heads.setColorAt(i, color);
  }
  stems.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true;
  heads.instanceColor.needsUpdate = true;
  scene.add(stems, heads);
}
