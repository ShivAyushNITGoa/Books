// Clean 3D World Orchestrator — imports each dedicated world element module separately
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { cameraAt } from './direction.js';
import { createSkyDome, buildTerrain } from './world/terrain.js';
import { buildFlora } from './world/flora.js';
import { buildApiaryVillage } from './world/apiary.js';
import { animateBeeWings } from './world/bee.js';
import { buildHoneycombWorld } from './world/honeycomb.js';
import { createGoldenHourEnvMap } from './world/materials.js';
import { createAtmosphericSky } from './cinema/shaders.js';
import { createCinemaComposer } from './cinema/postprocessing.js';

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

  const camera = new THREE.PerspectiveCamera(48, 9 / 16, 0.1, 600);
  camera.position.set(0, 5, 24);

  const sky = createAtmosphericSky();
  scene.add(sky.mesh);

  const cinema = createCinemaComposer(renderer, scene, camera, canvas.clientWidth || 540, canvas.clientHeight || 960);

  scene.add(new THREE.HemisphereLight(0xfffbeb, 0x3f6212, 0.95));
  const key = new THREE.DirectionalLight(0xffebc2, 2.3);
  key.position.set(22, 34, 24);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 120;
  key.shadow.camera.left = -28;
  key.shadow.camera.right = 28;
  key.shadow.camera.top = 28;
  key.shadow.camera.bottom = -28;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x38bdf8, 0.85);
  rim.position.set(-16, 12, -14);
  scene.add(rim);

  // Subtle Volumetric Golden-Hour Sunbeam Light Shafts
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a, transparent: true, opacity: 0.065, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending
  });
  for (let i = 0; i < 6; i++) {
    const beam = new THREE.Mesh(new THREE.ConeGeometry(4.5, 32, 16, 1, true), beamMat);
    beam.position.set(-6 + i * 3.5, 11, 14 - i * 34);
    beam.rotation.z = -0.32;
    scene.add(beam);
  }

  // Assemble each dedicated world element module
  buildTerrain(scene);
  buildFlora(scene);
  buildApiaryVillage(scene);
  const refs = buildHoneycombWorld(scene);

  const dayFog = new THREE.Color(0xd8e8f8);
  const hiveFog = new THREE.Color(0x231409);

  return {
    resize(w, h) {
      renderer.setSize(w, h, false);
      cinema.resize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    update(partIdx, prog, time) {
      const cam = cameraAt(partIdx, prog);
      camera.position.set(cam.position[0], cam.position[1], cam.position[2]);
      camera.lookAt(cam.target[0], cam.target[1], cam.target[2]);
      // Dynamic cinematic lens FOV: wide 54° aerials, 40° telephoto close-ups, 48° cathedral reveals
      const targetFov = partIdx === 0 && prog < 0.25 ? 54 : (partIdx === 0 && prog > 0.45 && prog < 0.85 ? 40 : (partIdx === 3 && prog > 0.35 ? 39 : 48));
      camera.fov += (targetFov - camera.fov) * 0.08;
      camera.updateProjectionMatrix();
      sky.mesh.position.copy(camera.position);

      const indoorFactor = clamp((-camera.position.z - 8) / 26);
      sky.mat.uniforms.uIndoor.value = indoorFactor;
      scene.fog.color.copy(dayFog).lerp(hiveFog, indoorFactor);
      scene.fog.density = 0.0065 + indoorFactor * 0.0065;

      refs.pollen.rotation.z = Math.sin(time * 0.15) * 0.04;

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
