// Project Pigeon-style Film Bootstrap: ACESFilmicToneMapping, PCFSoftShadowMap,
// logarithmicDepthBuffer, pure-of-time render(t), window.setT, window.auditCamera.
import { T } from './world/kit.js';
import { buildSky } from './world/sky.js';
import { buildTerrain } from './world/terrain.js';
import { buildDressing } from './world/dressing.js';
import { buildAllSets } from './world/sets.js?rev=6';
import { stateAt, auditCamera } from './direction/choreography.js?rev=6';
import { DURATION } from './story/shots.js';
import { drawOverlay } from './ui/overlay.js?rev=2';

const W = 720, H = 1280;
const canvas = document.getElementById('film');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d', { alpha: false });

const offscreen = document.createElement('canvas');
const renderer = new T.WebGLRenderer({ canvas: offscreen, antialias: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H, false);
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;

const scene = new T.Scene();
const camera = new T.PerspectiveCamera(46, W / H, 0.15, 2000);
const sky = buildSky(scene);
buildTerrain(scene);
buildDressing(scene);
const sets = buildAllSets(scene);

const audio = document.getElementById('vo');
const playBtn = document.getElementById('play');
const seek = document.getElementById('seek');
const clockLbl = document.getElementById('clock');
const ccBtn = document.getElementById('cc');
seek.max = DURATION;

let playing = false, cc = true;
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function render(t) {
  const st = stateAt(t);
  sky.update(st.dusk);
  sets.update(st.t);
  camera.position.set(...st.eye);
  camera.lookAt(...st.aim);
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0, W, H);
  drawOverlay(ctx, W, H, st.t, cc);
  seek.value = st.t;
  clockLbl.textContent = `${fmt(st.t)} / ${fmt(DURATION)}`;
}

window.setT = render;
window.auditCamera = auditCamera;
window.renderSafe = true;

playBtn.onclick = () => {
  if (playing) { audio.pause(); playing = false; playBtn.textContent = '▶ Play'; }
  else { audio.play().catch(() => {}); playing = true; playBtn.textContent = '⏸ Pause'; }
};
seek.oninput = () => { audio.currentTime = Number(seek.value); render(audio.currentTime); };
ccBtn.onclick = () => { cc = !cc; ccBtn.style.opacity = cc ? '1' : '0.45'; render(audio.currentTime); };
audio.onended = () => { playing = false; playBtn.textContent = '▶ Replay'; };

function tick() {
  render(audio.currentTime || 0);
  requestAnimationFrame(tick);
}
render(0);
requestAnimationFrame(tick);
