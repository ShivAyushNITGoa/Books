// robot-arm — film runtime: perspective camera from choreography, world tick,
// overlay draw. Window API mirrors the channel contract (setT/releaseT/...).

import * as THREE from '../../engine/vendor/three.module.js';
import { stateAt, auditCamera, CAM } from './direction/choreography.js';
import { DURATION, FRAMES, FPS } from './direction/timing.js';
import { createWorld } from './world/world.js';
import { createOverlay } from './ui/overlay.js';

const W = 1440, H = 2560;

let renderer, camera, world, overlay, narration, scene;
let currentT = 0;
let ready = false;
let manualT = null;
let raf = 0;
let audio = null;

function applyCamera(cam) {
  camera.position.set(cam.pos[0], cam.pos[1], cam.pos[2]);
  camera.up.set(0, 1, 0);
  camera.lookAt(cam.target[0], cam.target[1], cam.target[2]);
  if (cam.roll) camera.rotateZ((cam.roll * Math.PI) / 180);
}

function clockT() {
  if (manualT !== null) return manualT;
  if (audio && audio.readyState >= 1) {
    if (audio.ended) return DURATION;
    return audio.currentTime; // playing OR paused: hold the transport position
  }
  return 0;
}

function render(t) {
  const s = stateAt(t);
  applyCamera(s.cam);
  world.setCameraRef(camera.position);
  world.update(t, s);
  renderer.render(scene, camera);
  overlay.draw(s);
  currentT = t;
  const hud = document.getElementById('hud');
  if (hud) {
    hud.textContent = `t=${t.toFixed(2)}s  scene=${s.scene + 1}/${31} ${s.sceneName}  ${s.chapter}`;
  }
  return s;
}

function loop() {
  // __pauseLoop lets tools capture frames without the render loop competing
  if (!window.__pauseLoop) render(Math.min(Math.max(0, clockT()), DURATION));
  raf = requestAnimationFrame(loop);
}

export async function boot() {
  audio = document.getElementById('vo');
  const glc = document.getElementById('glc');
  renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  camera = new THREE.PerspectiveCamera(CAM.fovY, CAM.aspect, 0.05, 80);

  narration = await (await fetch('narration.json')).json();
  world = await createWorld();
  scene = world.scene;
  overlay = createOverlay({ w: W, h: H, narration });

  // fit the film into the stage (video area above the player bar)
  function fit() {
    const stage = document.getElementById('stage');
    const film = document.getElementById('film');
    const scale = Math.min(stage.clientWidth / W, stage.clientHeight / H);
    film.style.transform = `scale(${scale})`;
  }
  window.addEventListener('resize', fit);
  fit();

  render(0);
  ready = true;
  raf = requestAnimationFrame(loop);

  // ---------- window API ----------
  window.setT = (t) => {
    manualT = Math.min(Math.max(0, t), DURATION);
    if (audio) {
      try { audio.pause(); } catch {}
      try { audio.currentTime = manualT; } catch {}
    }
    render(manualT);
    return manualT;
  };
  window.releaseT = () => { manualT = null; };
  window.getTime = () => clockT();
  window.auditCamera = (t) => auditCamera(t);
  window.worldStats = () => world.stats();
  window.filmDuration = DURATION;
  window.filmFrames = FRAMES;
  window.filmFps = FPS;
  window.__sceneVis = () => world.vis();
  window.__meshDump = () => {
    const out = [];
    world.root.traverse((o) => {
      if (o.isMesh) out.push({
        name: o.name || o.geometry?.type || 'mesh',
        visible: o.visible,
        tris: o.geometry?.index ? o.geometry.index.count / 3
          : o.geometry?.attributes?.position ? o.geometry.attributes.position.count / 3 : 0,
      });
    });
    return out;
  };
  window.__texInfo = () => {
    const out = [];
    renderer.info && null;
    world.root.traverse((o) => {
      if (o.isMesh && o.material && o.material.map) {
        const im = o.material.map.image;
        out.push({ tex: o.material.map.uuid.slice(0, 8), w: im?.width, h: im?.height });
      }
    });
    return out;
  };
  window.__fingerWorld = () => {
    world.root.updateMatrixWorld(true);
    const v = new THREE.Vector3();
    const g = world._internals.gripG;
    return ['fingerL', 'fingerR'].map((k) => {
      const f = world._internals[k];
      f.getWorldPosition(v);
      const chain = [];
      for (let o = f; o; o = o.parent) {
        chain.push(o === world.root ? 'root'
          : o === g ? 'gripG'
          : o === world._internals.wristG ? 'wristG'
          : o === world._internals.elbowG ? 'elbowG'
          : o === world._internals.pitchG ? 'pitchG'
          : o.type);
      }
      return { x: +v.x.toFixed(2), y: +v.y.toFixed(2), z: +v.z.toFixed(2),
        local: [+f.position.x.toFixed(2), +f.position.y.toFixed(2), +f.position.z.toFixed(2)],
        chain };
    });
  };
  window.__poseDump = () => {
    const i = world._internals;
    const r = (o) => [+o.rotation.x.toFixed(3), +o.rotation.y.toFixed(3), +o.rotation.z.toFixed(3)];
    const p = (o) => [+o.position.x.toFixed(3), +o.position.y.toFixed(3), +o.position.z.toFixed(3)];
    const s = i.st;
    return {
      yaw: r(i.yawG), pitch: r(i.pitchG), elbow: r(i.elbowG),
      wrist: r(i.wristG), grip: r(i.gripG),
      fingerL: r(i.fingerL), fingerR: r(i.fingerR),
      ctrlLid: r(i.ctrlLid), reach: p(i.reachBolt),
      cube: p(i.cube), ball: p(i.ball),
      st: [s.yaw, s.pitch, s.elbow, s.wristRoll, s.wristPitch, s.fingerOpen,
        s.noodle, s.lid, s.ballDrift, s.cubeState, s.boltHeld],
    };
  };
  window.__overlay = overlay;
  window.__filmReady = true;
  window.__filmError = null;
  return { renderer, camera, world, overlay, narration, audio };
}

export function isReady() { return ready; }
