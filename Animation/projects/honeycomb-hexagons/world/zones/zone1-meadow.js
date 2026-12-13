// Zone 1 (z = 0): Sunlit Meadow Langstroth Wooden Comb Frame + Realistic Hollow Honeycomb + Bee Architect
import * as THREE from 'three';
import { createDetailedBee } from '../bee.js';

export function buildZone1Meadow(scene, { makeRealisticHoneycombCell, waxMat, liquidHoneyMat, woodFrameMat }) {
  const z1 = new THREE.Group();
  const r1 = 1.05, dx1 = r1 * Math.sqrt(3), dy1 = r1 * 1.5;
  for (let row = -2; row <= 2; row++) {
    for (let col = -1; col <= 2; col++) {
      const fill = ((row + col + 6) % 3 === 0) ? 0.35 : 0.72;
      const cell = makeRealisticHoneycombCell(r1, 0.95, waxMat, liquidHoneyMat, 1, fill);
      cell.position.set(1.6 + col * dx1 + (Math.abs(row) % 2 ? dx1 / 2 : 0), row * dy1, -1.8);
      z1.add(cell);
    }
  }

  // Grounded Wooden Langstroth Comb Frame holding the honeycomb
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.42, 1.25), woodFrameMat);
  frameTop.position.set(2.8, 4.15, -1.8);
  const frameBot = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.36, 1.25), woodFrameMat);
  frameBot.position.set(2.8, -4.15, -1.8);
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 8.6, 1.25), woodFrameMat);
  frameL.position.set(-1.2, 0, -1.8);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 8.6, 1.25), woodFrameMat);
  frameR.position.set(6.8, 0, -1.8);
  z1.add(frameTop, frameBot, frameL, frameR);

  const bee1 = createDetailedBee({ glasses: true, hasCap: true });
  bee1.position.set(-1.35, -0.35, 1.4);
  bee1.rotation.y = 0.58;
  bee1.scale.setScalar(1.05);
  z1.add(bee1);

  scene.add(z1);
  return { z1, bee1 };
}
