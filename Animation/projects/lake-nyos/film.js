import * as T from '../../engine/vendor/three.module.js';
import {buildWorld} from './world.js';
import {stateAt, DURATION, FPS} from './direction/choreography.js';
import {SPEED} from './speed.js';
import {setCamera, focusPoints, projectedEnvelope} from './direction/camera.js';
import {heightAt, SECTION, BOTTLE} from './environment/geography.js';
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
  try { renderer.getContext().finish(); } catch (e) { /* no GL sync */ }
  ctx.drawImage(renderer.domElement, 0, 0, WIDTH, HEIGHT);
  drawOverlay(ctx, WIDTH, state, camera, narration, cc);
  window.frameInfo = telemetry(state, underwater);
  const videoTime = time / SPEED;
  document.querySelector('#seek').value = videoTime;
  document.querySelector('#clock').textContent =
    `${Math.floor(videoTime / 60)}:${String(Math.floor(videoTime % 60)).padStart(2, '0')}`;
}

function auditCamera() {
  const c = new T.PerspectiveCamera(46, WIDTH / HEIGHT, 0.15, 13000);
  let previous, maxAngle = 0, maxStep = 0, minimumTerrain = Infinity;
  const issues = [], settledBounds = [];
  const bearings = {section: [], valley: [], ending: []};
  for (let frame = 0; frame < Math.round(DURATION * FPS); frame++) {
    const state = stateAt(frame / FPS); setCamera(c, state);
    const p = c.position, clearance = p.y - heightAt(p.x, p.z);
    minimumTerrain = Math.min(minimumTerrain, clearance);
    if (clearance < 0.7) issues.push({time: state.t, problem: 'terrain', clearance});
    const d = Math.hypot(p.x, p.z * 1.06);
    if (d < 272 && p.y < 1.5) issues.push({time: state.t, problem: 'lake surface', y: p.y});
    if (p.x > -178 && p.x < 178 && p.z > 615 && p.z < 625
        && p.y > SECTION.base && p.y < SECTION.base + 74) issues.push({time: state.t, problem: 'section wall'});
    if (Math.hypot(p.x - BOTTLE.x, p.z - BOTTLE.z) < 10
        && p.y > BOTTLE.base && p.y < BOTTLE.base + 34) issues.push({time: state.t, problem: 'bottle'});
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
    if (state.t > 29.9 && state.t < 47) bearings.section.push(Math.atan2(p.x, p.z - 618));
    if (state.t > 71.5 && state.t < 79.4) bearings.valley.push(Math.atan2(p.x + 360, p.z + 360));
    if (state.t > 117) bearings.ending.push(Math.atan2(p.x, p.z));
  }
  const bearingRanges = Object.fromEntries(Object.entries(bearings)
    .map(([key, values]) => [key, values.length ? (Math.max(...values) - Math.min(...values)) * 180 / Math.PI : 0]));
  return {
    frames: Math.round(DURATION * FPS), issues, settledBounds,
    maximumOrientationStep: maxAngle, maximumPositionStep: maxStep,
    minimumTerrainClearance: minimumTerrain, bearingRanges,
    repeatedOrbits: Object.values(bearingRanges).some(range => range > 95),
  };
}

function playback() {
  const audio = document.querySelector('#vo'), button = document.querySelector('#play');
  audio.playbackRate = SPEED;
  const seek = document.querySelector('#seek');
  seek.max = String(DURATION / SPEED);
  button.onclick = async () => {
    if (playing) { audio.pause(); playing = false; button.textContent = 'Play'; return; }
    if (time > DURATION - 0.1) time = 0;
    audio.playbackRate = SPEED;
    audio.currentTime = time;
    await audio.play(); playing = true; button.textContent = 'Pause'; requestAnimationFrame(tick);
  };
  seek.oninput = event => {
    time = Number(event.target.value) * SPEED;
    audio.currentTime = time;
    render(time);
  };
  document.querySelector('#cc').onclick = () => { cc = !cc; render(time); };
  function tick() {
    if (!playing) return; render(audio.currentTime);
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
    world = buildWorld(scene);
    window.setT = render; window.setCaptions = enabled => { cc = enabled; render(time); };
    window.probeCloud = () => world.cloud.puffs.filter(p => p.m.visible).slice(0, 6)
      .map(p => ({pos: p.m.position.toArray().map(v => +v.toFixed(1)), op: +p.m.material.opacity.toFixed(2), sc: +p.m.scale.x.toFixed(1)}));
    window.auditCamera = auditCamera; window.worldStats = world.stats; window.filmDuration = DURATION;
    render(0); playback(); window.renderSafe = true;
  } catch (error) { window.renderError = error.stack; console.error(error); }
}
init();
