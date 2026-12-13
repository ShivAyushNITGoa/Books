// Dedicated World Element: Twin Honeycomb Canyon Walls, Honey Stalactites, Pollen Motes & 12-Bee Living Swarm
import * as THREE from 'three';
import { createDetailedBee } from './bee.js';

export function buildCanyonAndSwarm(scene, { makeRealisticHoneycombCell, waxMat, liquidHoneyMat }) {
  const pollenGeo = new THREE.BufferGeometry();
  const pollenPos = new Float32Array(1200 * 3);
  for (let i = 0; i < 1200; i++) {
    pollenPos[i * 3] = (Math.random() - 0.5) * 44;
    pollenPos[i * 3 + 1] = -2 + Math.random() * 22;
    pollenPos[i * 3 + 2] = 32 - Math.random() * 238;
  }
  pollenGeo.setAttribute('position', new THREE.BufferAttribute(pollenPos, 3));
  const pollen = new THREE.Points(
    pollenGeo,
    new THREE.PointsMaterial({ color: 0xfef08a, size: 0.16, transparent: true, opacity: 0.72 })
  );
  scene.add(pollen);

  const archMat = new THREE.MeshStandardMaterial({ color: 0x7c4a1a, roughness: 0.62, metalness: 0.1 });
  const dropGeo = new THREE.ConeGeometry(0.24, 1.15, 8);
  dropGeo.rotateX(Math.PI);

  for (let z = -16; z >= -196; z -= 14) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(12.2, 0.42, 8, 6), archMat);
    arch.position.set(0, 1.2, z);
    arch.rotation.z = Math.PI / 6;
    scene.add(arch);

    for (let dx = -3; dx <= 3; dx += 3) {
      const drop = new THREE.Mesh(dropGeo, liquidHoneyMat);
      drop.position.set(dx, 10.6, z);
      scene.add(drop);
    }

    [-10.8, 10.8].forEach(sx => {
      const pillar = makeRealisticHoneycombCell(2.2, 3.8, waxMat, liquidHoneyMat, 1, 0.55);
      pillar.rotation.y = Math.PI / 2;
      pillar.position.set(sx, 0.5 + (Math.abs(z) % 3) * 1.1, z);
      scene.add(pillar);
    });
  }

  const swarm = [];
  for (let i = 0; i < 12; i++) {
    const wb = createDetailedBee({ glasses: false, hasCap: false });
    wb.scale.setScalar(0.36 + (i % 3) * 0.08);
    wb.userData.orbit = {
      cx: (i % 2 ? 1 : -1) * (4 + (i % 3) * 2),
      cy: 1.5 + (i % 4),
      cz: 8 - i * 16,
      r: 2.5 + (i % 3),
      spd: 0.8 + (i % 4) * 0.25,
      ph: i * 1.3
    };
    scene.add(wb);
    swarm.push(wb);
  }

  return { pollen, swarm };
}
