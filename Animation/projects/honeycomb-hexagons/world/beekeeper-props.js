// Authentic Farmstead & Apiary Props: Wooden Farm Cart, Hillside Water Tower,
// Streamside Garden Benches, and Glowing Pollen Pedestals.
import * as THREE from 'three';
import { terrainHeight } from './terrain.js';
import { createWoodMaterial } from './materials.js';

export function buildBeekeeperProps(scene) {
  const woodMat = createWoodMaterial('#9c6644');
  const darkWood = createWoodMaterial('#5c4033');
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.7 });
  const goldGlow = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  // 1. Classic Wooden Farm Cart with Spoked Wheels beside the Apiary Barn at (-11.5, z = 4.5)
  const cart = new THREE.Group();
  cart.position.set(-11.5, terrainHeight(-11.5, 4.5), 4.5);
  cart.rotation.y = 0.55;
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 1.5), woodMat);
  bed.position.y = 0.95;
  cart.add(bed);
  [-0.72, 0.72].forEach(sz => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 0.1), woodMat);
    side.position.set(0, 1.32, sz);
    cart.add(side);
  });
  [[-0.85, -0.82], [0.85, -0.82], [-0.85, 0.82], [0.85, 0.82]].forEach(([wx, wz]) => {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 6, 14), darkWood);
    wheel.position.set(wx, 0.58, wz);
    cart.add(wheel);
  });
  scene.add(cart);

  // 2. Elevated Wooden Hillside Water Tower at (-24, z = -18)
  const tower = new THREE.Group();
  tower.position.set(-24, terrainHeight(-24, -18), -18);
  [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 9.5, 0.32), darkWood);
    leg.position.set(lx, 4.75, lz);
    tower.add(leg);
  });
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 4.2, 14), woodMat);
  tank.position.y = 11.4;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.9, 14), darkWood);
  roof.position.y = 14.4;
  tower.add(tank, roof);
  scene.add(tower);

  // 3. Streamside Wooden Garden Benches
  [[13.5, 22], [14.2, 6], [-8.5, -24], [8.5, -48]].forEach(([bx, bz]) => {
    const bench = new THREE.Group();
    bench.position.set(bx, terrainHeight(bx, bz), bz);
    bench.rotation.y = bx > 0 ? -0.4 : 0.4;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 0.7), woodMat);
    seat.position.y = 0.72;
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 0.1), woodMat);
    back.position.set(0, 1.15, -0.32);
    bench.add(seat, back);
    [-0.95, 0.95].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.6), ironMat);
      leg.position.set(lx, 0.36, 0);
      bench.add(leg);
    });
    scene.add(bench);
  });

  // 4. Glowing Golden Pollen Pedestals flanking Zone 4 & Zone 5
  [[-6.2, -98], [6.2, -98], [-6.8, -134], [6.8, -134]].forEach(([px, pz]) => {
    const ped = new THREE.Group();
    ped.position.set(px, terrainHeight(px, pz), pz);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 2.2, 6), darkWood);
    col.position.y = 1.1;
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 1), goldGlow);
    orb.position.y = 2.65;
    ped.add(col, orb);
    scene.add(ped);
  });
}
