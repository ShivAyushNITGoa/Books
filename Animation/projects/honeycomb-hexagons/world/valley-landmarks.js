// Valley Landmarks: Eastern Hillslope Farmhouse, Hexagonal Garden Gazebo,
// Dry-Stack Stone Meadow Walls, and Cedar Birdhouses.
import * as THREE from 'three';
import { terrainHeight } from './terrain.js';
import { createWoodMaterial } from './materials.js';

export function buildValleyLandmarks(scene) {
  const woodMat = createWoodMaterial('#9c6644');
  const darkWood = createWoodMaterial('#5c4033');
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.72 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.92 });
  const winMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });

  // 1. Sunlit Eastern Hillslope Farmhouse at (32, z = 22)
  const house = new THREE.Group();
  house.position.set(32, terrainHeight(32, 22), 22);
  house.rotation.y = -0.65;
  const body = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.4, 5.6), creamMat);
  body.position.y = 2.2;
  const hRoof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.8, 4), roofMat);
  hRoof.position.y = 5.8;
  hRoof.rotation.y = Math.PI / 4;
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.4, 0.9), stoneMat);
  chimney.position.set(1.8, 5.6, -0.8);
  const win1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.14), winMat);
  win1.position.set(-1.6, 2.4, 2.82);
  const win2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.14), winMat);
  win2.position.set(1.6, 2.4, 2.82);
  house.add(body, hRoof, chimney, win1, win2);
  scene.add(house);

  // 2. Hexagonal Wooden Observation Gazebo beside the Conservatory at (16, z = -44)
  const gaz = new THREE.Group();
  gaz.position.set(16, terrainHeight(16, -44), -44);
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.45, 6), woodMat);
  deck.position.y = 0.22;
  gaz.add(deck);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.6, 8), darkWood);
    col.position.set(Math.cos(a) * 3.1, 2.1, Math.sin(a) * 3.1);
    gaz.add(col);
  }
  const gRoof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.1, 6), roofMat);
  gRoof.position.y = 4.9;
  gaz.add(gRoof);
  scene.add(gaz);

  // 3. Dry-Stack Stone Meadow Walls bordering the orchard fields
  [[-15.5, -26], [15.5, -26], [-15.5, -82], [15.5, -82]].forEach(([wx, wz]) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.15, 22), stoneMat);
    wall.position.set(wx, terrainHeight(wx, wz) + 0.55, wz);
    scene.add(wall);
  });

  // 4. Cedar Birdhouses mounted on posts along the wildflower trail
  [[-5.8, 17], [6.4, -4], [-6.2, -28], [6.6, -60]].forEach(([bx, bz]) => {
    const bh = new THREE.Group();
    bh.position.set(bx, terrainHeight(bx, bz), bz);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.6, 6), darkWood);
    post.position.y = 1.3;
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 0.55), woodMat);
    box.position.y = 2.85;
    const bRoof = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.38, 4), roofMat);
    bRoof.position.y = 3.35;
    bRoof.rotation.y = Math.PI / 4;
    bh.add(post, box, bRoof);
    scene.add(bh);
  });
}
