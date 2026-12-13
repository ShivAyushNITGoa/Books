// Unified Continuous Vast 3D World for Volume 1 · Chapter 1 (Before Anything)
// All 6 cosmic/planetary/terrestrial zones coexist in ONE persistent 3D coordinate space
// so the camera flies continuously from zone to zone without ever snapping or deleting the world.
import * as THREE from '../../vendor/three.module.js';
import { createModernEarth3D } from './shot-modern-earth.js';
import { createBigBangQuarks3D } from './shot-bigbang-quarks.js';
import { createCosmicDawn3D } from './shot-cosmic-dawn.js';
import { createSolarAccretion3D } from './shot-solar-accretion.js';
import { createTheiaMoon3D } from './shot-theia-moon.js';
import { createFirstOceansWorld3D } from './shot-first-oceans.js';
import { createSnowballEukaryotes3D } from './shot-snowball-eukaryotes.js';
import { createDarioCharacter3D } from '../objects/dario-character.js';

export const WORLD_ZONES = {
  1:  { pos: [0, 0, 0],     eye: [0.6, 1.3, 9.2],   aim: [0, 0, 0] },
  2:  { pos: [26, 2, -6],   eye: [26.8, 1.8, 3.2],  aim: [26, 2, -6] },
  4:  { pos: [0, 0, -78],   eye: [0.4, 0.8, -70.5], aim: [0, 0, -78] },
  5:  { pos: [-28, 4, -68], eye: [-26.5, 5.2, -58], aim: [-28, 4, -68] },
  6:  { pos: [-44, 2, -32], eye: [-41.0, 4.4, -21], aim: [-44, 2, -32] },
  7:  { pos: [-32, -1, 14], eye: [-29.0, 1.4, 23.2],aim: [-32, -1, 14] },
  8:  { pos: [24, -2, 22],  eye: [25.2, 0.2, 31.0], aim: [24, -2, 22] },
  10: { pos: [44, 1, 8],    eye: [45.0, 2.8, 16.8], aim: [44, 1, 8] }
};

export function createUnifiedChapter1World() {
  const root = new THREE.Group();

  const z1 = createModernEarth3D(false); z1.group.position.set(...WORLD_ZONES[1].pos);
  // Add Dario-style 3D cartoon human standing beside the open glowing refrigerator in Zone 1!
  const dario = createDarioCharacter3D({ shirtColor: 0x6366f1, scale: 0.72 });
  dario.group.position.set(-2.7, -0.85, 1.6);
  dario.group.rotation.y = -0.85;
  z1.group.add(dario.group);

  const z2 = createModernEarth3D(true);       z2.group.position.set(...WORLD_ZONES[2].pos);
  const z4 = createBigBangQuarks3D();         z4.group.position.set(...WORLD_ZONES[4].pos);
  const z5 = createCosmicDawn3D();            z5.group.position.set(...WORLD_ZONES[5].pos);
  const z6 = createSolarAccretion3D();        z6.group.position.set(...WORLD_ZONES[6].pos);
  const z7 = createTheiaMoon3D();             z7.group.position.set(...WORLD_ZONES[7].pos);
  const z8 = createFirstOceansWorld3D();      z8.group.position.set(...WORLD_ZONES[8].pos);
  const z10 = createSnowballEukaryotes3D();   z10.group.position.set(...WORLD_ZONES[10].pos);

  root.add(z1.group, z2.group, z4.group, z5.group, z6.group, z7.group, z8.group, z10.group);

  const zones = { 1: z1, 2: z2, 4: z4, 5: z5, 6: z6, 7: z7, 8: z8, 10: z10 };
  const curEye = new THREE.Vector3(...WORLD_ZONES[1].eye);
  const curAim = new THREE.Vector3(...WORLD_ZONES[1].aim);

  return {
    root,
    update(t, partId, prog, camera) {
      // Strictly hide distant zones during Part 4 (Planck Singularity void) for astrophysical accuracy
      const isVoid = (partId === 4 && prog < 0.25);
      Object.entries(zones).forEach(([id, ctrl]) => {
        const nid = Number(id);
        ctrl.group.visible = isVoid ? (nid === 4) : true;
        ctrl.update(t, nid === partId ? prog : 0.5);
      });
      dario.group.visible = (partId === 1 && prog >= 0.44 && prog < 0.76);
      dario.update(t);

      // Always-moving, C1-smooth Dario/Carrington camera flying continuously between zones
      const target = WORLD_ZONES[partId] || WORLD_ZONES[1];
      const desiredEye = new THREE.Vector3(
        target.eye[0] + Math.sin(t * 0.22) * 1.15,
        target.eye[1] + Math.cos(t * 0.17) * 0.45,
        target.eye[2] - Math.sin(prog * Math.PI) * 1.1
      );
      const desiredAim = new THREE.Vector3(...target.aim);
      curEye.lerp(desiredEye, 0.085);
      curAim.lerp(desiredAim, 0.095);
      camera.position.copy(curEye);
      camera.lookAt(curAim);
    }
  };
}
