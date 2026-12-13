// Project Pigeon-style Film Bootstrap: ACESFilmicToneMapping, PCFSoftShadowMap,
// logarithmicDepthBuffer, pure-of-time render(t), window.setT, window.auditCamera.
import { T } from './world/kit.js';
import { buildSky } from './world/sky.js';
import { buildTerrain } from './world/terrain.js';
import { buildDressing } from './world/dressing.js';
import { buildAllSets } from './world/sets.js?rev=9';
import { stateAt, auditCamera } from './direction/choreography.js?rev=8';
import { DURATION } from './story/shots.js';
import { drawOverlay } from './ui/overlay.js?rev=2';

const params = new URLSearchParams(location.search);
const W = Number(params.get('w')) || 720;
const H = Number(params.get('h')) || 1280;
const IS_RENDER = params.get('render') === '1';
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
const recBtn = document.getElementById('rec2k');
seek.max = DURATION;

let playing = false, cc = true, curT = 0, lastNow = performance.now();
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function render(t) {
  const st = stateAt(t);
  sky.update(st.dusk);
  sets.update(st.t);
  if (st.fov && Math.abs(camera.fov - st.fov) > 0.05) {
    camera.fov = st.fov;
    camera.updateProjectionMatrix();
  }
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
  if (playing) {
    audio.pause(); playing = false; playBtn.textContent = '▶ Play';
  } else {
    if (curT >= DURATION - 0.05) { curT = 0; audio.currentTime = 0; }
    lastNow = performance.now();
    playing = true; playBtn.textContent = '⏸ Pause';
    audio.play().catch(() => {});
  }
};
seek.oninput = () => { curT = Number(seek.value); audio.currentTime = curT; render(curT); };
ccBtn.onclick = () => { cc = !cc; ccBtn.style.opacity = cc ? '1' : '0.45'; render(curT); };
audio.onended = () => { playing = false; playBtn.textContent = '▶ Replay'; };

// Built-in 1-click 2K (1440x2560) 3D WebGL + VO Audio Recorder
if (recBtn) {
  recBtn.onclick = async () => {
    recBtn.disabled = true; recBtn.textContent = '⏺ 2K...';
    canvas.width = 1440; canvas.height = 2560;
    renderer.setSize(1440, 2560, false);
    const vStream = canvas.captureStream(30);
    const aCtx = new AudioContext();
    const src = aCtx.createMediaElementSource(audio);
    const dest = aCtx.createMediaStreamDestination();
    src.connect(dest); src.connect(aCtx.destination);
    const combined = new MediaStream([...vStream.getVideoTracks(), ...dest.stream.getAudioTracks()]);
    const chunks = [];
    const mr = new MediaRecorder(combined, { mimeType: 'video/webm;codecs=vp9,opus', videoBitsPerSecond: 14_000_000 });
    mr.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    mr.onstop = () => {
      const url = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' }));
      const a = document.createElement('a'); a.href = url; a.download = 'honeycomb-hexagons-3d-2k.webm'; a.click();
      canvas.width = W; canvas.height = H; renderer.setSize(W, H, false);
      recBtn.disabled = false; recBtn.textContent = '⬇ 2K';
    };
    curT = 0; audio.currentTime = 0; lastNow = performance.now(); playing = true;
    mr.start(); audio.play().catch(() => {});
    audio.addEventListener('ended', () => { if (mr.state === 'recording') mr.stop(); }, { once: true });
  };
}

function tick(now) {
  const dt = Math.min(0.1, Math.max(0, (now - lastNow) / 1000));
  lastNow = now;
  if (playing) {
    if (!audio.paused && audio.readyState >= 2 && audio.currentTime > 0) curT = audio.currentTime;
    else curT = Math.min(DURATION, curT + dt);
    if (curT >= DURATION) { playing = false; playBtn.textContent = '▶ Replay'; }
  }
  render(curT);
  requestAnimationFrame(tick);
}
render(0);
if (!IS_RENDER) requestAnimationFrame(tick);
