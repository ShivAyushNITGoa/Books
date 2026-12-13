// Zone 5 (z = -142): Grand Realistic Honeycomb Cathedral + Proud Bee Architect
import * as THREE from 'three';
import { createDetailedBee } from '../bee.js';

export function buildZone5Cathedral(scene, { makeRealisticHoneycombCell, waxMat, liquidHoneyMat }) {
  const z5 = new THREE.Group();
  z5.position.set(0, 0, -142);

  const r5 = 0.92, dx5 = r5 * Math.sqrt(3), dy5 = r5 * 1.5;
  for (let row = -3; row <= 3; row++) {
    for (let col = -3; col <= 3; col++) {
      const fill = ((row + col + 10) % 4 === 0) ? 0.35 : 0.78;
      const c = makeRealisticHoneycombCell(r5, 1.1, waxMat, liquidHoneyMat, 1, fill);
      c.position.set(col * dx5 + (Math.abs(row) % 2 ? dx5 / 2 : 0), row * dy5, -2.5);
      z5.add(c);
    }
  }

  const bee5 = createDetailedBee({ glasses: true, hasCap: true });
  bee5.position.set(0, -1.6, 2.2);
  bee5.scale.setScalar(1.22);
  bee5.userData.cap.visible = true;
  bee5.userData.cap.position.set(0, 0.82, 0.95);
  z5.add(bee5);

  scene.add(z5);
  return { z5, bee5 };
}
