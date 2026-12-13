// Rich Grounded Campus Storytelling Props: Cobblestone Path, Glass Honey Jars,
// Beekeeper Workbenches, Brass Smoker, Fluffy 3D Clouds, Planters & Mr. Syn Pedestal.
import * as THREE from 'three';
import { terrainHeight, seedRandom } from './terrain.js';
import { createWoodMaterial, createLiquidHoneyMaterial } from './materials.js';

export function buildCampusProps(scene) {
  const woodMat = createWoodMaterial('#9c6644');
  const darkWood = createWoodMaterial('#5c4033');
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 });
  const honeyMat = createLiquidHoneyMaterial();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.8 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.3, metalness: 0.75 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, transparent: true, opacity: 0.38, roughness: 0.05, metalness: 0.05, clearcoat: 1.0
  });

  // 1. Continuous Sunlit Garden Stepping-Stone Walkway connecting all 6 zones (z = 24 to -186)
  const stoneGeo = new THREE.CylinderGeometry(1.6, 1.75, 0.22, 6);
  const pathCount = 52;
  const pathMesh = new THREE.InstancedMesh(stoneGeo, stoneMat, pathCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < pathCount; i++) {
    const z = 24 - i * 4.1;
    const x = Math.sin(i * 0.35) * 0.65;
    dummy.position.set(x, terrainHeight(x, z) + 0.08, z);
    dummy.rotation.y = (i % 6) * 0.5;
    dummy.updateMatrix();
    pathMesh.setMatrixAt(i, dummy.matrix);
  }
  pathMesh.instanceMatrix.needsUpdate = true;
  scene.add(pathMesh);

  // 2. Wooden Beekeeper's Workbenches with 3D Glass Honey Jars & Brass Smoker (Zone 1 & Zone 2)
  function addHoneyJar(parent, x, y, z) {
    const jar = new THREE.Group();
    jar.position.set(x, y, z);
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.52, 16), honeyMat);
    fill.position.y = 0.26;
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.62, 16), glassMat);
    glass.position.y = 0.31;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 16), goldMat);
    lid.position.y = 0.66;
    jar.add(fill, glass, lid);
    parent.add(jar);
  }

  [[-5.2, 2.2], [5.4, -31.5], [-5.4, -66.0]].forEach(([bx, bz]) => {
    const bench = new THREE.Group();
    bench.position.set(bx, terrainHeight(bx, bz), bz);
    bench.rotation.y = bx < 0 ? 0.25 : -0.25;
    const top = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 1.4), woodMat);
    top.position.y = 1.65;
    bench.add(top);
    [[-1.3, -0.5], [1.3, -0.5], [-1.3, 0.5], [1.3, 0.5]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.65, 0.16), darkWood);
      leg.position.set(lx, 0.82, lz);
      bench.add(leg);
    });
    // 3 Glass Honey Jars + Brass Bee Smoker on the workbench
    addHoneyJar(bench, -0.9, 1.74, 0.1);
    addHoneyJar(bench, -0.25, 1.74, -0.15);
    addHoneyJar(bench, 0.35, 1.74, 0.15);
    const smoker = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.65, 14), brassMat);
    smoker.position.set(1.05, 2.05, 0);
    const spout = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.38, 14), brassMat);
    spout.position.set(1.05, 2.55, 0);
    bench.add(smoker, spout);
    scene.add(bench);
  });

  // 3. Fluffy Stylized 3D Cumulus Clouds drifting across the sunlit sky
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, emissive: 0xfff7ed, emissiveIntensity: 0.15 });
  const clouds = new THREE.Group();
  const rng = seedRandom(5151);
  for (let i = 0; i < 18; i++) {
    const c = new THREE.Group();
    c.position.set((rng() - 0.5) * 260, 38 + rng() * 26, 40 - rng() * 260);
    for (let p = 0; p < 4; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(3.2 + rng() * 2.8, 12, 10), cloudMat);
      puff.position.set((p - 1.5) * 3.1, rng() * 1.4, (rng() - 0.5) * 2.2);
      puff.scale.set(1.2, 0.72, 1.0);
      c.add(puff);
    }
    clouds.add(c);
  }
  scene.add(clouds);

  // 4. Ceremonial Stone & Gold Pedestal grounding the Mr. Syn Logo in Zone 6 (z = -182)
  const ped = new THREE.Group();
  ped.position.set(0, terrainHeight(0, -182), -182);
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.8, 0.6, 6), stoneMat);
  base1.position.y = 0.3;
  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 4.4, 0.5, 6), goldMat);
  base2.position.y = 0.85;
  ped.add(base1, base2);
  scene.add(ped);

  return { clouds };
}
