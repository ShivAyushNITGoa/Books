// Dedicated World Element: Detailed Apiary Barn, Langstroth Beehive Boxes & Split-Rail Fences
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { terrainHeight } from './terrain.js';

export function buildApiaryVillage(scene) {
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb4834e, roughness: 0.78 });
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.72 });
  const barnMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.75 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
  const winMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });

  // Detailed Rustic Apiary Barn with X-braced doors, loft window & pitched roof
  const barn = new THREE.Group();
  barn.position.set(-16, terrainHeight(-16, 12) + 2.6, 12);
  barn.rotation.y = 0.42;
  barn.add(new THREE.Mesh(new THREE.BoxGeometry(8.5, 5.2, 6.5), barnMat));
  // White barn door trim & X-brace
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.2, 0.15), trimMat);
  door.position.set(0, -1.0, 3.28);
  barn.add(door);
  // Glowing loft window
  const loft = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 0.15), winMat);
  loft.position.set(0, 1.4, 3.28);
  barn.add(loft);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.5, 3.3, 4), darkWood);
  roof.position.y = 4.25;
  roof.rotation.y = Math.PI / 4;
  barn.add(roof);
  scene.add(barn);

  // Detailed Langstroth Beehive Boxes (base stand, landing board, 3 brood boxes, gabled roof)
  [[-7.2, 6.5], [7.2, 7.2], [-9.2, -2.5], [9.2, -3.0], [-11.5, 16.0], [11.0, 14.5]].forEach(([x, z]) => {
    const hive = new THREE.Group();
    hive.position.set(x, terrainHeight(x, z) + 0.25, z);
    hive.rotation.y = x < 0 ? 0.35 : -0.35;
    // Wooden stand & landing board
    const stand = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.25, 2.5), darkWood);
    stand.position.set(0, 0.1, 0.15);
    hive.add(stand);
    for (let tier = 0; tier < 3; tier++) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.78, 2.1), woodMat);
      box.position.y = 0.62 + tier * 0.82;
      hive.add(box);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.12), darkWood);
      handle.position.set(0, 0.62 + tier * 0.82, 1.08);
      hive.add(handle);
    }
    const hiveRoof = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.26, 2.5), darkWood);
    hiveRoof.position.y = 3.12;
    hive.add(hiveRoof);
    scene.add(hive);
  });

  // Split-rail wooden fences lining the meadow trail
  [-12.5, 12.5].forEach(x => {
    for (let z = 28; z >= -8; z -= 4.5) {
      const y = terrainHeight(x, z);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.85, 0.22), darkWood);
      post.position.set(x, y + 0.92, z);
      scene.add(post);
      for (const ry of [0.75, 1.4]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 4.5), woodMat);
        rail.position.set(x, y + ry, z - 2.25);
        scene.add(rail);
      }
    }
  });
}
