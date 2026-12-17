import * as T from '../../engine/vendor/three.module.js';
import {buildWorld} from './world.js';
import {stateAt, DURATION, FPS, SHOTS} from './direction/choreography.js';
import {setCamera, auditCamera, project, FOV} from './direction/camera.js';
import {drawOverlay} from './ui/overlay.js';
import {ready as texturesReady} from './world/textures.js';
import {applyEnvironment} from './world/env.js';
import {clamp} from './direction/math.js';
import {SPEED} from './speed.js';

// The voice IS the clock (narration seconds); delivery runs it SPEED× faster (speed.js): the mix plays at
// playbackRate SPEED with pitch preserved, and the seek bar / clock show video time = narration time / SPEED.
const canvas = document.querySelector('#film'), ctx = canvas.getContext('2d', {alpha: false});
const query = new URLSearchParams(location.search);
const WIDTH = Number(query.get('width') || 720), HEIGHT = Math.round(WIDTH * 16 / 9);
canvas.width = WIDTH; canvas.height = HEIGHT;
const scene = new T.Scene(), camera = new T.PerspectiveCamera(FOV, WIDTH / HEIGHT, .0015, 60);   // real scale: macro shots sit 2 cm from the thread
let renderer, world, narration, time = 0, cc = query.get('captions') !== 'off', playing = false;

function telemetry(state) {
  const f = project(state.focus, camera);
  return {time: state.t, shot: state.shot, chapter: state.chapterName, kind: state.focusKind, settled: state.settled,
    camera: camera.position.toArray(), aim: state.aim, focus: state.focus, focusNdc: [f.x, f.y], focusInFront: f.inFront,
    continuousTake: true, orbitController: false, drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles};
}
function render(t) {
  time = clamp(t, 0, DURATION);
  const state = stateAt(time); setCamera(camera, state);
  world.update(state, camera); if (window.__dbg) window.__dbg.ui = state.ui;
  renderer.render(scene, camera);
  ctx.drawImage(renderer.domElement, 0, 0, WIDTH, HEIGHT);
  drawOverlay(ctx, WIDTH, state, narration, cc);
  window.frameInfo = telemetry(state);
  const videoTime = time / SPEED;
  document.querySelector('#seek').value = videoTime;
  document.querySelector('#clock').textContent = `${Math.floor(videoTime / 60)}:${String(Math.floor(videoTime % 60)).padStart(2, '0')}`;
}
function playback() {
  const audio = document.querySelector('#vo'), button = document.querySelector('#play'), seek = document.querySelector('#seek');
  audio.preservesPitch = true; audio.playbackRate = SPEED; seek.max = String(DURATION / SPEED);
  button.onclick = async () => {
    if (playing) { audio.pause(); playing = false; button.textContent = 'Play'; return; }
    if (time > DURATION - .1) time = 0;
    audio.currentTime = time; audio.playbackRate = SPEED; await audio.play(); playing = true; button.textContent = 'Pause'; requestAnimationFrame(tick);
  };
  seek.oninput = e => { time = Number(e.target.value) * SPEED; audio.currentTime = time; render(time); };
  document.querySelector('#cc').onclick = () => { cc = !cc; render(time); };
  const shots = document.querySelector('#shot');
  SHOTS.forEach((s, i) => { const o = document.createElement('option'); o.value = String(s.keys.find(k => k[3] !== 'via')[0]); o.textContent = `${i + 1}. ${s.label}`; shots.append(o); });
  shots.onchange = () => { time = Number(shots.value); audio.currentTime = time; render(time); };
  const quality = document.querySelector('#quality'); quality.value = String(WIDTH);
  quality.onchange = () => { const u = new URL(location.href); u.searchParams.set('width', quality.value); u.searchParams.set('t', String(time)); location.assign(u); };
  function tick() {
    if (!playing) return;
    render(audio.currentTime);
    if (audio.ended || time >= DURATION - .03) { playing = false; audio.pause(); button.textContent = 'Play'; }
    else requestAnimationFrame(tick);
  }
}
async function init() {
  try {
    await document.fonts.load('40px Caption');
    narration = await (await fetch('narration.json', {cache: 'no-store'})).json();
    renderer = new T.WebGLRenderer({antialias: true, alpha: false, preserveDrawingBuffer: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance'});
    renderer.setSize(WIDTH, HEIGHT, false); renderer.setPixelRatio(1);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.localClippingEnabled = true;   // cross-section cuts (fabric, plate, foot)
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    applyEnvironment(renderer, scene);
    world = buildWorld(scene); renderer.setTransparentSort(world.transparentSort);
    await texturesReady();
    window.__dbg = {scene, camera, renderer, world, stateAt};
    window.setT = render; window.setCaptions = on => { cc = on; render(time); };
    window.auditCamera = () => auditCamera(WIDTH / HEIGHT, SPEED);
    window.worldStats = world.stats; window.filmDuration = DURATION; window.filmFps = FPS; window.filmSpeed = SPEED;
    const t0 = Number(query.get('t') || 0);
    render(Number.isFinite(t0) ? t0 : 0); playback();
    document.querySelector('#vo').currentTime = time;
    window.renderSafe = true;
    document.querySelector('#status').hidden = true;
  } catch (error) {
    window.renderError = error.stack; console.error(error);
    const s = document.querySelector('#status'); s.hidden = false;
    s.textContent = 'The film could not start in this browser.\n\n' + String(error.message || error).slice(0, 300) + '\n\nTry reloading, or pick 360 × 640 quality.';
  }
}
init();
