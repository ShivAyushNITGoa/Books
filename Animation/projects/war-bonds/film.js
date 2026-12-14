/** war-bonds · vertical 9:16 · preview-only engine shell. */
import * as THREE from '../../engine/vendor/three.module.js';
import {buildWorld} from './world/world.js';
import {stateAt, DURATION, FPS, FRAMES} from './direction/choreography.js';
import {initOverlay} from './ui/overlay.js';

const canvas = document.getElementById('film');
const audio = document.getElementById('vo');
const params = new URLSearchParams(location.search);
const width = Math.max(240, Math.min(1440, parseInt(params.get('width') || '720', 10)));
const height = Math.round(width * 16 / 9);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: false});
} catch (err) {
  const msg = document.createElement('div');
  msg.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;'
    + 'background:#101a2e;color:#fff3d6;font:700 18px/1.5 "Trebuchet MS",sans-serif;text-align:center;padding:24px;z-index:20';
  msg.textContent = 'WebGL unavailable — enable hardware acceleration and reload.';
  (document.getElementById('frame') || document.body).appendChild(msg);
  throw err;
}
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.setSize(width, height, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#101a2e');

let world = null;
let overlay = null;
let ready = false;
let manualT = null;
let raf = 0;

function layout() {
  canvas.style.width = '100%';
  canvas.style.height = '100%';
}

function currentT() {
  if (manualT !== null) return manualT;
  if (audio && !audio.paused && audio.readyState >= 1) return audio.currentTime;
  if (audio && audio.ended) return DURATION;
  return 0;
}

function renderFrame(t) {
  const state = stateAt(t);
  world.update(state, world.camera);
  renderer.render(scene, world.camera);
  if (overlay) overlay.draw(state, {width, height});
}

function loop() {
  renderFrame(currentT());
  raf = requestAnimationFrame(loop);
}

function setT(t) {
  manualT = Math.max(0, Math.min(DURATION, t));
  if (audio) { try { audio.pause(); } catch {} }
  renderFrame(manualT);
  return manualT;
}

function releaseT() {
  manualT = null;
}

function auditCamera() {
  const issues = [];
  for (let t = 0; t <= DURATION; t += 1.7) {
    const s = stateAt(t);
    const vals = [...s.eye, s.zoom, s.roll];
    if (!vals.every(Number.isFinite)) issues.push(`non-finite rig at t=${t.toFixed(1)}`);
    if (Math.abs(s.eye[0]) > 4 || Math.abs(s.eye[1]) > 6) issues.push(`rig out of bounds at t=${t.toFixed(1)}`);
    if (!(s.zoom > 0.5 && s.zoom < 3)) issues.push(`zoom clamp at t=${t.toFixed(1)}`);
  }
  return {ok: issues.length === 0, issues, duration: DURATION, frames: FRAMES};
}

async function boot() {
  layout();
  let logoImage = null;
  try {
    const img = new Image();
    img.src = './assets/logo-circle.png';
    await img.decode();
    logoImage = img;
  } catch { /* fallback star */ }
  world = buildWorld({logoImage});
  scene.add(world.root);
  overlay = initOverlay(canvas, {audio, params});
  window.__overlay = overlay;
  ready = true;
  window.__filmReady = true;
  window.setT = setT;
  window.releaseT = releaseT;
  window.auditCamera = auditCamera;
  window.worldStats = () => ({...world.stats});
  window.filmDuration = () => ({duration: DURATION, fps: FPS, frames: FRAMES});
  if (audio) {
    audio.addEventListener('seeked', () => { if (manualT === null) renderFrame(currentT()); });
  }
  loop();
}

window.addEventListener('resize', layout);
boot();
