// Zone 4 (z = -104): Warm Wax Physics Chamber — Hollow Rounded Wax Tubes Morphing into 120° Hollow Hexagons
import * as THREE from 'three';
import { createDetailedBee } from '../bee.js';

export function buildZone4WaxPhysics(scene, { makeRealisticHoneycombCell, warmWaxMat, liquidHoneyMat }) {
  const z4 = new THREE.Group();
  z4.position.set(0, 0, -104);

  const warmLight = new THREE.PointLight(0xfb923c, 0.5, 24);
  warmLight.position.set(0, 0, 4);
  z4.add(warmLight);

  const r4 = 1.15, dx4 = r4 * Math.sqrt(3), dy4 = r4 * 1.5;
  const z4Coords = [[0, 0], [-dx4, 0], [dx4, 0], [-dx4 / 2, dy4], [dx4 / 2, dy4], [-dx4 / 2, -dy4], [dx4 / 2, -dy4]];
  const z4RoundGroup = new THREE.Group();
  const z4HexGroup = new THREE.Group();
  z4Coords.forEach(([x, y]) => {
    const rc = makeRealisticHoneycombCell(r4, 1.15, warmWaxMat, liquidHoneyMat, 0.0, 0.45);
    rc.position.set(x, y, 0);
    z4RoundGroup.add(rc);
    const hc = makeRealisticHoneycombCell(r4, 1.15, warmWaxMat, liquidHoneyMat, 1.0, 0.65);
    hc.position.set(x, y, 0);
    z4HexGroup.add(hc);
  });
  z4.add(z4RoundGroup, z4HexGroup);

  const workerBee = createDetailedBee({ glasses: false, hasCap: false });
  workerBee.scale.setScalar(0.62);
  z4.add(workerBee);

  scene.add(z4);
  return { z4, z4RoundGroup, z4HexGroup, warmLight, workerBee };
}
