// Zone 3 (z = -68): Towering Realistic Hollow Honeycomb Pantry Hall
import * as THREE from 'three';

export function buildZone3Pantry(scene, { makeRealisticHoneycombCell, waxMat, liquidHoneyMat }) {
  const z3 = new THREE.Group();
  z3.position.set(0, 0, -68);
  const r3 = 1.0, dx3 = r3 * Math.sqrt(3), dy3 = r3 * 1.5;
  for (let row = -2; row <= 2; row++) {
    for (let col = -2; col <= 2; col++) {
      const c = makeRealisticHoneycombCell(r3, 1.25, waxMat, liquidHoneyMat, 1, 0.72);
      c.position.set(col * dx3 + (Math.abs(row) % 2 ? dx3 / 2 : 0), 1.4 + row * dy3, -1.0);
      z3.add(c);
    }
  }
  scene.add(z3);
  return { z3 };
}
