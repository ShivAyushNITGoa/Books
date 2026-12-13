// Bright Sunlit Apiary Campus Pergola Arches, Golden Pollen Motes & 12-Bee Living Swarm
import * as THREE from 'three';
import { createDetailedBee } from './bee.js';

export function buildCanyonAndSwarm(scene, { makeRealisticHoneycombCell, waxMat, liquidHoneyMat }) {
  // Subtle sunlit pollen motes drifting across the bright meadow campus
  const pollenGeo = new THREE.BufferGeometry();
  const pollenPos = new Float32Array(700 * 3);
  for (let i = 0; i < 700; i++) {
    pollenPos[i * 3] = (Math.random() - 0.5) * 48;
    pollenPos[i * 3 + 1] = 0.2 + Math.random() * 14;
    pollenPos[i * 3 + 2] = 32 - Math.random() * 230;
  }
  pollenGeo.setAttribute('position', new THREE.BufferAttribute(pollenPos, 3));
  const pollen = new THREE.Points(
    pollenGeo,
    new THREE.PointsMaterial({ color: 0xfef08a, size: 0.14, transparent: true, opacity: 0.65 })
  );
  scene.add(pollen);

  // Open-air sunlit timber garden pergola posts flanking the meadow path (NO dark cave tunnel!)
  const cedarMat = new THREE.MeshStandardMaterial({ color: 0xb07d4f, roughness: 0.72 });
  for (let z = -18; z >= -190; z -= 22) {
    [-11.5, 11.5].forEach(sx => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.55, 10.5, 0.55), cedarMat);
      post.position.set(sx, 0.8, z);
      scene.add(post);
      // Decorative hollow honeycomb lantern accent atop each timber post
      const lantern = makeRealisticHoneycombCell(0.85, 0.55, waxMat, liquidHoneyMat, 1, 0.6);
      lantern.position.set(sx, 6.4, z);
      scene.add(lantern);
    });
  }

  // Living swarm of 12 background worker bees cruising in the sunlit air
  const swarm = [];
  for (let i = 0; i < 12; i++) {
    const wb = createDetailedBee({ glasses: false, hasCap: false });
    wb.scale.setScalar(0.36 + (i % 3) * 0.08);
    wb.userData.orbit = {
      cx: (i % 2 ? 1 : -1) * (4.5 + (i % 3) * 2.2),
      cy: 1.5 + (i % 4),
      cz: 8 - i * 16,
      r: 2.8 + (i % 3),
      spd: 0.8 + (i % 4) * 0.25,
      ph: i * 1.3
    };
    scene.add(wb);
    swarm.push(wb);
  }

  return { pollen, swarm };
}
