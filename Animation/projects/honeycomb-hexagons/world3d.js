// Clean 3D World Orchestrator — imports each dedicated world element module separately
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { stateAt } from './direction/choreography.js';
import { createSkyDome, buildTerrain } from './world/terrain.js';
import { buildFlora } from './world/flora.js';
import { buildApiaryVillage } from './world/apiary.js';
import { buildCampusProps } from './world/campus-props.js';
import { buildMeadowLife } from './world/meadow-life.js';
import { buildArchitectureDetails } from './world/architecture-details.js';
import { buildHarvestDetails } from './world/harvest-details.js';
import { buildPlazaAndOrchard } from './world/plaza-and-orchard.js';
import { buildBeekeeperProps } from './world/beekeeper-props.js';
import { buildValleyLandmarks } from './world/valley-landmarks.js';
import { buildGardenDetails } from './world/garden-details.js';
import { animateBeeWings } from './world/bee.js';
import { buildHoneycombWorld } from './world/honeycomb.js';
import { createGoldenHourEnvMap } from './world/materials.js';
import { createAtmosphericSky } from './cinema/shaders.js';
import { createCinemaComposer } from './cinema/postprocessing.js';
import { buildCinematicLighting } from './cinema/lighting.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeInOut = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

export function createVastHoneycombWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth || 540, canvas.clientHeight || 960, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.environment = createGoldenHourEnvMap(renderer);
  scene.fog = new THREE.FogExp2(0xd8e8f8, 0.0065);

  const camera = new THREE.PerspectiveCamera(48, 9 / 16, 0.25, 450);
  camera.position.set(0, 5, 24);

  const sky = createAtmosphericSky();
  scene.add(sky.mesh);

  const cinema = createCinemaComposer(renderer, scene, camera, canvas.clientWidth || 540, canvas.clientHeight || 960);
  buildCinematicLighting(scene);

  // Assemble each dedicated world element module
  buildTerrain(scene);
  buildFlora(scene);
  buildApiaryVillage(scene);
  const props = buildCampusProps(scene);
  const meadowLife = buildMeadowLife(scene);
  const archDetails = buildArchitectureDetails(scene);
  const harvestDetails = buildHarvestDetails(scene);
  buildPlazaAndOrchard(scene);
  buildBeekeeperProps(scene);
  buildValleyLandmarks(scene);
  buildGardenDetails(scene);
  const refs = buildHoneycombWorld(scene);

  const dayFog = new THREE.Color(0xcce4f7);
  const duskFog = new THREE.Color(0xf6d39c);

  return {
    resize(w, h) {
      renderer.setSize(w, h, false);
      cinema.resize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    update(partIdx, prog, videoTime) {
      // Pure-function-of-time camera choreography (pigeon-missile house grammar: subject-space + portrait lift + lens-led transfers)
      const cam = stateAt(videoTime);
      const time = videoTime;
      camera.position.set(cam.eye[0], cam.eye[1], cam.eye[2]);
      camera.lookAt(cam.aim[0], cam.aim[1], cam.aim[2]);
      camera.fov = cam.fov;
      camera.updateProjectionMatrix();
      sky.mesh.position.copy(camera.position);

      // Bright sunlit sky all the way through, warming smoothly to golden-hour dusk for the Mr. Syn ending (pigeon-missile sky curve)
      const dusk = clamp((videoTime - 66) / 14);
      sky.mat.uniforms.uIndoor.value = dusk * 0.22;
      scene.fog.color.copy(dayFog).lerp(duskFog, dusk);
      scene.fog.density = 0.0038;

      refs.pollen.rotation.z = Math.sin(time * 0.15) * 0.04;
      props.clouds.position.x = Math.sin(time * 0.04) * 8.0;
      meadowLife.update(time);
      archDetails.update(time);
      harvestDetails.update(time);

      refs.swarm.forEach(wb => {
        const o = wb.userData.orbit;
        const a = time * o.spd + o.ph;
        wb.position.set(o.cx + Math.cos(a) * o.r, o.cy + Math.sin(a * 1.4) * 0.8, o.cz + Math.sin(a) * o.r);
        wb.rotation.y = -a;
        animateBeeWings(wb, time);
      });

      animateBeeWings(refs.bee1, time);
      refs.bee1.position.y = -0.35 + Math.sin(time * 4.5) * 0.12;
      refs.bee1.rotation.y = 0.55 + Math.sin(time * 1.4) * 0.18;
      if (partIdx === 0 && prog > 0.58) {
        const p = easeOutBack(clamp((prog - 0.58) / 0.22));
        refs.bee1.userData.cap.visible = true;
        refs.bee1.userData.cap.position.y = 0.82 + (1 - p) * 2.2;
      } else if (partIdx === 0) {
        refs.bee1.userData.cap.visible = false;
      }

      refs.sq.rotation.y = time * 0.9;
      refs.tri.rotation.z = time * 0.8;
      refs.z2Hexes.forEach(h => {
        const startT = 0.16 + h.userData.i * 0.085;
        const p = partIdx === 1 ? easeOutBack(clamp((prog - startT) / 0.15)) : 1;
        const offX = (h.userData.i % 2 === 0 ? -1 : 1) * 4.5 * (1 - p);
        h.position.set(h.userData.tx + offX, h.userData.ty, 0);
      });
      refs.calc.visible = partIdx !== 1 || prog > 0.68;
      refs.calc.rotation.y = Math.sin(time * 2.5) * 0.25;

      const morph = partIdx === 3 ? easeInOut(clamp((prog - 0.40) / 0.42)) : (partIdx > 3 ? 1 : 0);
      refs.z4RoundGroup.scale.setScalar(1 - morph * 0.99);
      refs.z4RoundGroup.visible = morph < 0.95;
      refs.z4HexGroup.scale.setScalar(0.01 + morph * 0.99);
      refs.z4HexGroup.visible = morph > 0.05;
      refs.warmLight.intensity = 0.6 + morph * 3.8;
      refs.workerBee.position.set(Math.cos(time * 1.6) * 2.8, Math.sin(time * 1.6) * 2.2 - 1.5, 2.2);
      refs.workerBee.rotation.y = -time * 1.6;
      animateBeeWings(refs.workerBee, time);

      animateBeeWings(refs.bee5, time);
      refs.bee5.position.y = -1.6 + Math.sin(time * 4.2) * 0.12;
      refs.bee5.rotation.y = Math.sin(time * 1.2) * 0.28;

      refs.synOuter.rotation.z = time * 0.25;
      refs.synInner.rotation.z = 0;
      refs.synRing.rotation.z = -time * 0.4;

      cinema.render();
    }
  };
}
