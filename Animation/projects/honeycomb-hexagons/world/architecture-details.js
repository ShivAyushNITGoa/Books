// Landmark Architectural & Garden Details: Rotating Ridge Windmill, Glass Apiary
// Conservatory, Walkway Garden Lanterns, and Tall Golden Sunflowers.
import * as THREE from 'three';
import { terrainHeight } from './terrain.js';
import { createWoodMaterial } from './materials.js';

export function buildArchitectureDetails(scene) {
  const woodMat = createWoodMaterial('#9c6644');
  const darkWood = createWoodMaterial('#5c4033');
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe, transparent: true, opacity: 0.32, roughness: 0.08, clearcoat: 1.0
  });
  const lanternGlow = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const petalMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 });
  const seedMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 });
  const stalkMat = new THREE.MeshLambertMaterial({ color: 0x4d7c0f });

  // 1. Classic Sunlit Ridge Windmill with Rotating 4-Blade Sails at (26, z = -12)
  const mill = new THREE.Group();
  mill.position.set(26, terrainHeight(26, -12), -12);
  mill.rotation.y = -0.55;
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 3.2, 11.5, 10), stoneMat);
  tower.position.y = 5.75;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(2.4, 2.8, 10), darkWood);
  cap.position.y = 12.8;
  mill.add(tower, cap);

  const hub = new THREE.Group();
  hub.position.set(0, 10.6, 2.35);
  hub.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.8, 10), darkWood));
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI) / 2;
    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 6.2, 0.16), darkWood);
    spar.position.y = 3.1;
    const sail = new THREE.Mesh(new THREE.BoxGeometry(1.15, 4.8, 0.06), stoneMat);
    sail.position.set(0.65, 3.4, 0.05);
    arm.add(spar, sail);
    hub.add(arm);
  }
  mill.add(hub);
  scene.add(mill);

  // 2. Glass-and-Timber Apiary Conservatory flanking the Pantry Hall at (-18, z = -52)
  const cons = new THREE.Group();
  cons.position.set(-18, terrainHeight(-18, -52), -52);
  cons.rotation.y = 0.25;
  const baseWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.4, 10.5), stoneMat);
  baseWall.position.y = 0.7;
  const glassWall = new THREE.Mesh(new THREE.BoxGeometry(7.0, 3.6, 10.3), glassMat);
  glassWall.position.y = 3.2;
  const glassRoof = new THREE.Mesh(new THREE.ConeGeometry(6.2, 2.6, 4), glassMat);
  glassRoof.position.y = 6.3;
  glassRoof.rotation.y = Math.PI / 4;
  cons.add(baseWall, glassWall, glassRoof);
  scene.add(cons);

  // 3. Warm Glowing Garden Lantern Posts lining the stepping-stone walkway
  for (let z = 18; z >= -176; z -= 24) {
    [-3.4, 3.4].forEach(lx => {
      const post = new THREE.Group();
      post.position.set(lx, terrainHeight(lx, z), z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 2.8, 8), darkWood);
      pole.position.y = 1.4;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), lanternGlow);
      bulb.position.y = 2.95;
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.26, 6), woodMat);
      hat.position.y = 3.22;
      post.add(pole, bulb, hat);
      scene.add(post);
    });
  }

  // 4. Tall Golden Sunflowers blooming beside the barn & apiary hives
  const sfCoords = [
    [-9.5, 11], [-10.2, 9.5], [-8.8, 12.2], [9.2, 10.5], [10.0, 9.2],
    [-8.5, -6], [8.8, -7], [-6.2, 16], [6.4, 15.5], [-13, 14]
  ];
  sfCoords.forEach(([x, z], idx) => {
    const sf = new THREE.Group();
    const h = 2.1 + (idx % 3) * 0.45;
    sf.position.set(x, terrainHeight(x, z), z);
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, h, 6), stalkMat);
    stalk.position.y = h / 2;
    const head = new THREE.Group();
    head.position.set(0, h, 0);
    head.rotation.x = 0.25;
    head.add(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 12), seedMat));
    const petals = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.14, 6, 12), petalMat);
    petals.rotation.x = Math.PI / 2;
    head.add(petals);
    sf.add(stalk, head);
    scene.add(sf);
  });

  return {
    update(time) {
      hub.rotation.z = -time * 0.45;
    }
  };
}
