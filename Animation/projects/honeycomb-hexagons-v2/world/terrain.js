// Continuous Level-Plain Meadow Terrain, Gravel Farm Road, Trees, Grass & Wildflowers
import { T, box } from './kit.js';
import { heightAt } from './layout.js';

function hash(i, seed = 1) {
  let x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function buildTerrain(scene) {
  const geo = new T.PlaneGeometry(540, 380, 96, 72);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + 120;
    const z = pos.getZ(i);
    pos.setX(i, x);
    pos.setY(i, heightAt(x, z));
  }
  geo.computeVertexNormals();
  const ground = new T.Mesh(geo, new T.MeshLambertMaterial({ color: 0x6ea04b }));
  ground.receiveShadow = true;
  scene.add(ground);

  // Continuous sunlit gravel farm road linking all 6 zones from west (x = -20) to east (x = 265)
  box(scene, 0xd6c7a9, [122, 0.04, 14], [295, 0.08, 4.6], [0, 0, 0], 0.92);

  // Scattered trees outside the central road/sets
  const trunkMat = new T.MeshLambertMaterial({ color: 0x6b4f3a });
  const leafMat = new T.MeshLambertMaterial({ color: 0x457b3b });
  const treeCount = 160;
  const trunks = new T.InstancedMesh(new T.CylinderGeometry(0.22, 0.34, 3.8, 7), trunkMat, treeCount);
  const crowns = new T.InstancedMesh(new T.IcosahedronGeometry(2.1, 1), leafMat, treeCount);
  const dummy = new T.Object3D();
  const col = new T.Color();
  let n = 0;
  for (let i = 0; i < 420 && n < treeCount; i++) {
    const x = -60 + hash(i, 1) * 390;
    const z = -110 + hash(i, 2) * 220;
    if (z > -24 && z < 32 && x > -25 && x < 270) continue; // keep sets & road clear
    const y = heightAt(x, z);
    const s = 0.8 + hash(i, 3) * 1.1;
    dummy.position.set(x, y + 1.9 * s, z);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunks.setMatrixAt(n, dummy.matrix);
    dummy.position.set(x, y + 4.3 * s, z);
    dummy.updateMatrix();
    crowns.setMatrixAt(n, dummy.matrix);
    col.setHSL(0.27 + (hash(i, 4) - 0.5) * 0.06, 0.45, 0.32 + hash(i, 5) * 0.14);
    crowns.setColorAt(n, col);
    n++;
  }
  trunks.count = crowns.count = n;
  trunks.instanceMatrix.needsUpdate = crowns.instanceMatrix.needsUpdate = true;
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  scene.add(trunks, crowns);

  // 320 colorful meadow wildflowers on the level plain
  const fCount = 320;
  const flowers = new T.InstancedMesh(new T.DodecahedronGeometry(0.18, 0), new T.MeshBasicMaterial({ color: 0xffffff }), fCount);
  const pal = [0xfef08a, 0xf472b6, 0x38bdf8, 0xfb923c, 0xffffff];
  for (let i = 0; i < fCount; i++) {
    const x = -25 + hash(i, 11) * 290;
    const z = -32 + hash(i, 12) * 68;
    dummy.position.set(x, heightAt(x, z) + 0.16, z);
    dummy.scale.setScalar(0.7 + hash(i, 13) * 0.8);
    dummy.updateMatrix();
    flowers.setMatrixAt(i, dummy.matrix);
    col.setHex(pal[i % pal.length]);
    flowers.setColorAt(i, col);
  }
  flowers.instanceMatrix.needsUpdate = flowers.instanceColor.needsUpdate = true;
  scene.add(flowers);
}
