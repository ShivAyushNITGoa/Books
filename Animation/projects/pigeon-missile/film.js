import * as T from '../../engine/vendor/three.module.js';
import {buildWorld} from './world.js';
import {stateAt, DURATION, FPS, BEARING_WINDOWS} from './direction/choreography.js';
import {SPEED, toNarration, toVideoTime, VIDEO_DURATION} from './speed.js';
import {setCamera, focusPoints, projectedEnvelope} from './direction/camera.js';
import {heightAt, SOLIDS} from './world/layout.js';
import {drawOverlay} from './ui/overlay.js';
import {clamp} from './direction/math.js';
import {personBounds, overlap} from '../black-box-journey/camera-rig.js';

const canvas = document.querySelector('#film'), ctx = canvas.getContext('2d', {alpha: false});
const query = new URLSearchParams(location.search);
const WIDTH = Number(query.get('width') || 720), HEIGHT = WIDTH * 16 / 9;
canvas.width = WIDTH; canvas.height = HEIGHT;
const scene = new T.Scene(), camera = new T.PerspectiveCamera(46, WIDTH / HEIGHT, 0.15, 13000);
let renderer, world, narration, time = 0, cc = query.get('captions') !== 'off', playing = false;

function telemetry(state, underwater) {
  const bounds = projectedEnvelope(focusPoints(state), camera);
  const target = camera.position.clone().addScaledVector(camera.getWorldDirection(new T.Vector3()),
    camera.position.distanceTo(new T.Vector3(...state.aim)));
  return {
    time: state.t, chapter: state.chapter, kind: state.focusKind, settled: state.settled,
    camera: camera.position.toArray(), target: target.toArray(), authoredTarget: state.aim,
    rotation: camera.quaternion.toArray(), focus: state.focus, bounds,
    terrainClearance: camera.position.y - heightAt(camera.position.x, camera.position.z),
    underwater, continuousTake: true, orbitController: false,
    people: world.people.map(p => ({
      id: p.id,
      distanceToFocus: Math.hypot(p.x - state.focus[0], p.y - state.focus[1], p.z - state.focus[2]),
      silhouetteOverlap: overlap(bounds, personBounds({...p, bottom: p.y + 0.02, top: p.y + 2.65}, camera)),
    })),
    drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
  };
}
function render(t) {
  time = clamp(t, 0, DURATION);
  const state = stateAt(time); setCamera(camera, state);
  const underwater = world.update(state, camera);
  renderer.render(scene, camera);
  // drawImage synchronizes the WebGL canvas; an extra gl.finish() here stalls
  // every animation frame and makes the live camera noticeably judder.
  ctx.drawImage(renderer.domElement, 0, 0, WIDTH, HEIGHT);
  drawOverlay(ctx, WIDTH, state, camera, narration, cc);
  window.frameInfo = telemetry(state, underwater);
  const videoTime = toVideoTime(time);
  document.querySelector('#seek').value = videoTime;
  document.querySelector('#clock').textContent =
    `${Math.floor(videoTime / 60)}:${String(Math.floor(videoTime % 60)).padStart(2, '0')}`;
}

function auditCamera() {
  const c = new T.PerspectiveCamera(46, WIDTH / HEIGHT, 0.15, 13000);
  let previous, maxAngle = 0, maxStep = 0, minimumTerrain = Infinity;
  const issues = [], settledBounds = [];
  const bearings = BEARING_WINDOWS.map((w, i) => ({key: `w${i}`, budget: w[4], values: []}));
  for (let frame = 0; frame < Math.round(DURATION * FPS); frame++) {
    const state = stateAt(frame / FPS); setCamera(c, state);
    const p = c.position, clearance = p.y - heightAt(p.x, p.z);
    minimumTerrain = Math.min(minimumTerrain, clearance);
    if (clearance < 0.7) issues.push({time: state.t, problem: 'terrain', clearance});
    for (const box of SOLIDS) {
      if (p.x > box.x1 && p.x < box.x2 && p.z > box.z1 && p.z < box.z2 && p.y < box.y2 && p.y > (box.y1 ?? -1e9)) {
        issues.push({time: state.t, problem: box.name});
      }
    }
    if (previous) {
      maxAngle = Math.max(maxAngle, c.quaternion.angleTo(previous.quaternion) * 180 / Math.PI);
      maxStep = Math.max(maxStep, c.position.distanceTo(previous.position));
    }
    previous = c.clone();
    if (state.settled) {
      const b = projectedEnvelope(focusPoints(state), c);
      if (!b.inFront || b.min[0] < -0.94 || b.max[0] > 0.94 || b.min[1] < -0.59 || b.max[1] > 0.80) {
        settledBounds.push({time: state.t, kind: state.focusKind, bounds: b});
      }
    }
    BEARING_WINDOWS.forEach((w, i) => {
      if (state.t > w[0] && state.t < w[1]) bearings[i].values.push(Math.atan2(p.x - w[2], p.z - w[3]));
    });
  }
  const bearingRanges = Object.fromEntries(bearings.map(b => [b.key, b.values.length
    ? (Math.max(...b.values) - Math.min(...b.values)) * 180 / Math.PI : 0]));
  const repeatedOrbits = bearings.some((b, i) => bearingRanges[b.key] > b.budget);
  return {
    frames: Math.round(DURATION * FPS), issues, settledBounds,
    maximumOrientationStep: maxAngle, maximumPositionStep: maxStep,
    minimumTerrainClearance: minimumTerrain, bearingRanges,
    repeatedOrbits,
  };
}

function playback() {
  const audio = document.querySelector('#vo'), button = document.querySelector('#play');
  audio.playbackRate = SPEED;
  const seek = document.querySelector('#seek');
  seek.max = String(VIDEO_DURATION);
  button.onclick = async () => {
    if (playing) { audio.pause(); playing = false; button.textContent = 'Play'; return; }
    if (time > DURATION - 0.1) time = 0;
    audio.playbackRate = SPEED;
    audio.currentTime = toVideoTime(time);
    await audio.play(); playing = true; button.textContent = 'Pause'; requestAnimationFrame(tick);
  };
  seek.oninput = event => {
    time = toNarration(Number(event.target.value));
    audio.currentTime = Number(event.target.value);
    render(time);
  };
  document.querySelector('#cc').onclick = () => { cc = !cc; render(time); };
  const shots=document.querySelector('#shot');
  const nearest=[...shots.options].filter(o=>Number(o.value)<=time).at(-1);
  if(nearest)shots.value=nearest.value;
  shots.onchange=()=>{time=Number(shots.value);audio.currentTime=toVideoTime(time);render(time);};
  const quality=document.querySelector('#quality');quality.value=String(WIDTH);
  quality.onchange=()=>{
    const url=new URL(location.href);url.searchParams.set('width',quality.value);
    url.searchParams.set('t',String(time));location.assign(url);
  };
  function tick() {
    if (!playing) return; render(toNarration(audio.currentTime));
    if (audio.ended || time >= DURATION - 0.05) { playing = false; audio.pause(); button.textContent = 'Play'; }
    else requestAnimationFrame(tick);
  }
}

async function init() {
  try {
    await document.fonts.load('31px Caption'); narration = await (await fetch('narration.json')).json();
    renderer = new T.WebGLRenderer({antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
    renderer.setSize(WIDTH, HEIGHT, false); renderer.setPixelRatio(1);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    world = buildWorld(scene);
    window.__dbg = {scene, camera, renderer, world};
    window.setT = render; window.setCaptions = enabled => { cc = enabled; render(time); };
    window.auditCamera = auditCamera; window.worldStats = world.stats; window.filmDuration = DURATION;
    const initialTime=Number(query.get('t')||0);
    render(Number.isFinite(initialTime)?initialTime:0); playback();
    document.querySelector('#vo').currentTime=time;
    window.renderSafe = true;
  } catch (error) { window.renderError = error.stack; console.error(error); }
}
init();
