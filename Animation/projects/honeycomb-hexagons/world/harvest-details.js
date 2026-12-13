// Authentic Beekeeping & Valley Life Details: Stone Wishing Well, Wooden Harvest
// Crates, Farm Wheelbarrow, Pergola Vine Garlands, and 6 Soaring Meadow Birds.
import * as THREE from 'three';
import { terrainHeight } from './terrain.js';
import { createWoodMaterial, createBeeswaxMaterial } from './materials.js';

export function buildHarvestDetails(scene) {
  const woodMat = createWoodMaterial('#9c6644');
  const darkWood = createWoodMaterial('#5c4033');
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 });
  const waxMat = createBeeswaxMaterial();
  const leafMat = new THREE.MeshLambertMaterial({ color: 0x3f6212 });
  const birdMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });

  // 1. Stone Garden Well with Timber Roof at (8.5, z = 19)
  const well = new THREE.Group();
  well.position.set(8.5, terrainHeight(8.5, 19), 19);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 1.1, 12), stoneMat);
  rim.position.y = 0.55;
  well.add(rim);
  [-0.95, 0.95].forEach(px => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.2, 0.16), darkWood);
    post.position.set(px, 1.9, 0);
    well.add(post);
  });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.65, 1.2, 4), darkWood);
  roof.position.y = 3.45;
  roof.rotation.y = Math.PI / 4;
  well.add(roof);
  scene.add(well);

  // 2. Wooden Harvest Crates stacked with Golden Wax Frames along the meadow & lab
  [[-6.4, 8.5], [6.2, -14.0], [-6.8, -42.0], [6.5, -76.0]].forEach(([cx, cz]) => {
    const stack = new THREE.Group();
    stack.position.set(cx, terrainHeight(cx, cz), cz);
    stack.rotation.y = cx < 0 ? 0.3 : -0.3;
    const crate1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 1.1), woodMat);
    crate1.position.y = 0.45;
    const crate2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.75, 0.95), woodMat);
    crate2.position.set(0.1, 1.28, 0);
    crate2.rotation.y = 0.22;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.12), waxMat);
    frame.position.set(0.1, 1.68, 0);
    stack.add(crate1, crate2, frame);
    scene.add(stack);
  });

  // 3. Flowering Vine Garlands draped atop the sunlit pergola posts
  for (let z = -18; z >= -190; z -= 22) {
    [-11.5, 11.5].forEach(sx => {
      const vine = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.22, 6, 10, Math.PI), leafMat);
      vine.position.set(sx, 5.2, z);
      vine.rotation.z = Math.PI;
      scene.add(vine);
    });
  }

  // 4. Flock of 6 Soaring Meadow Birds circling high in the sunlit sky
  const birds = [];
  const wingGeo = new THREE.BoxGeometry(0.9, 0.06, 0.28);
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Group();
    const lw = new THREE.Mesh(wingGeo, birdMat); lw.position.x = -0.45;
    const rw = new THREE.Mesh(wingGeo, birdMat); rw.position.x = 0.45;
    const lp = new THREE.Group(); lp.add(lw);
    const rp = new THREE.Group(); rp.add(rw);
    b.add(lp, rp);
    b.userData = { lp, rp, r: 22 + i * 5, y: 24 + (i % 3) * 5, cz: -30 - i * 18, spd: 0.35 + i * 0.04, ph: i * 1.2 };
    scene.add(b);
    birds.push(b);
  }

  return {
    update(time) {
      birds.forEach(b => {
        const d = b.userData;
        const a = time * d.spd + d.ph;
        b.position.set(Math.cos(a) * d.r, d.y + Math.sin(a * 1.5) * 1.2, d.cz + Math.sin(a) * d.r);
        b.rotation.y = -a;
        const flap = Math.sin(time * 7 + d.ph) * 0.45;
        d.lp.rotation.z = flap;
        d.rp.rotation.z = -flap;
      });
    }
  };
}
