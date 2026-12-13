// Zone 1 (z = 0): Logical Grounded Wooden Langstroth Beehive Box holding the Realistic Hollow
// Honeycomb Frame + Overhead Oak Tree Branch + Detailed Bee Architect.
import * as THREE from 'three';
import { createDetailedBee } from '../bee.js';
import { terrainHeight } from '../terrain.js';

export function buildZone1Meadow(scene, { makeRealisticHoneycombCell, waxMat, liquidHoneyMat, woodFrameMat }) {
  const z1 = new THREE.Group();
  const groundY = terrainHeight(2.8, -1.8);

  // Grounded Wooden Langstroth Beehive Base Box resting squarely on the meadow ground
  const hiveBox = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.2, 3.2), woodFrameMat);
  hiveBox.position.set(2.8, groundY + 1.6, -1.8);
  z1.add(hiveBox);

  // Sturdy wooden stand rails lifting the pulled-out honeycomb frame cleanly out of the hive box
  const frameY = groundY + 7.2;
  const r1 = 1.02, dx1 = r1 * Math.sqrt(3) + 0.03, dy1 = r1 * 1.5 + 0.03;
  for (let row = -2; row <= 2; row++) {
    for (let col = -1; col <= 2; col++) {
      const fill = ((row + col + 6) % 3 === 0) ? 0.35 : 0.72;
      const cell = makeRealisticHoneycombCell(r1, 0.92, waxMat, liquidHoneyMat, 1, fill);
      cell.position.set(1.6 + col * dx1 + (Math.abs(row) % 2 ? dx1 / 2 : 0), frameY + row * dy1, -1.8);
      z1.add(cell);
    }
  }

  // Wooden Langstroth Frame firmly seated onto the open hive box below
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.42, 1.3), woodFrameMat);
  frameTop.position.set(2.8, frameY + 4.1, -1.8);
  const frameBot = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.38, 1.3), woodFrameMat);
  frameBot.position.set(2.8, frameY - 4.1, -1.8);
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 8.6, 1.3), woodFrameMat);
  frameL.position.set(-1.3, frameY, -1.8);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 8.6, 1.3), woodFrameMat);
  frameR.position.set(6.9, frameY, -1.8);
  z1.add(frameTop, frameBot, frameL, frameR);

  // Detailed Bee Architect hovering logically beside the open comb frame
  const bee1 = createDetailedBee({ glasses: true, hasCap: true });
  bee1.position.set(-1.35, frameY - 0.35, 1.4);
  bee1.rotation.y = 0.58;
  bee1.scale.setScalar(0.95);
  z1.add(bee1);

  scene.add(z1);
  return { z1, bee1 };
}
