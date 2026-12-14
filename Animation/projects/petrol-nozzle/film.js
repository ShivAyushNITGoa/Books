import * as T from '../../engine/vendor/three.module.js';
import {buildWorld} from './world.js';
import {stateAt, DURATION, FPS} from './direction/choreography.js';
import {setCamera, focusPoints, projectedEnvelope} from './direction/camera.js';
import {heightAt, insideSolid} from './world/layout.js';
import {drawOverlay} from './ui/overlay.js';
import {clamp} from './direction/math.js';

const canvas = document.querySelector('#film'), ctx = canvas.getContext('2d', {alpha: false});
const query = new URLSearchParams(location.search);
const WIDTH = Number(query.get('width') || 720), HEIGHT = WIDTH * 16 / 9;
canvas.width = WIDTH; canvas.height = HEIGHT;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(50, WIDTH / HEIGHT, 0.1, 3000);
let renderer, world, narration, time = 0, cc = query.get('captions') !== 'off', playing = false;

function telemetry(state) {
  const bounds = projectedEnvelope(focusPoints(state), camera);
  const dir = camera.getWorldDirection(new T.Vector3());
  const target = camera.position.clone().addScaledVector(dir, camera.position.distanceTo(new T.Vector3(...state.aim)));
  return {
    time: state.t, chapter: state.chapter, kind: state.focusKind, beat: state.beat,
    settled: state.settled, camera: camera.position.toArray(), target: target.toArray(),
    authoredTarget: state.aim, rotation: camera.quaternion.toArray(), focus: state.focus, bounds,
    terrainClearance: camera.position.y - heightAt(camera.position.x, camera.position.z),
    insideSolid: insideSolid(camera.position.toArray()),
    continuousTake: true, cuts: 0, orbitController: false,
    drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
  };
}

/* ── chapter color script: the LOOK follows the narration (pure function of t) ──
   ch1 question = cool mystery · ch2 nozzle = neutral steel focus ·
   ch3 flow = cyan energy · ch4 click = amber tension · ch5 answer = bright warmth.
   Boundaries are the narration.json chapter ends; crossfade ±0.7 s. */
const CHAPTER_GRADE = [
  {t: 0.00,  tint: [70, 95, 150],   a: 0.16, sat: 1.05, con: 1.03},
  {t: 7.51,  tint: [140, 160, 180], a: 0.05, sat: 1.14, con: 1.05},
  {t: 26.86, tint: [50, 175, 205],  a: 0.16, sat: 1.24, con: 1.06},
  {t: 45.07, tint: [255, 155, 60],  a: 0.15, sat: 1.18, con: 1.09},
  {t: 66.61, tint: [255, 238, 200], a: 0.13, sat: 1.22, con: 1.04},
];
function gradeAt(t) {
  const G = CHAPTER_GRADE;
  for (let i = 1; i < G.length; i++) {
    const B = G[i].t;
    if (t > B - 0.7 && t < B + 0.7) {
      const u = clamp((t - (B - 0.7)) / 1.4, 0, 1);
      const e = u * u * (3 - 2 * u);
      const a = G[i - 1], b = G[i];
      const mix = (x, y) => x + (y - x) * e;
      return {
        tint: [0, 1, 2].map(k => Math.round(mix(a.tint[k], b.tint[k]))),
        a: mix(a.a, b.a), sat: mix(a.sat, b.sat), con: mix(a.con, b.con),
      };
    }
  }
  let i = 0;
  while (i < G.length - 1 && t >= G[i + 1].t) i++;
  return G[i];
}

function render(t) {
  time = clamp(t, 0, DURATION);
  const state = stateAt(time);
  setCamera(camera, state);
  world.update(state, camera);
  renderer.render(scene, camera);
  // filmic grade on the 3D pass — chapter-driven saturation + contrast
  const gr = gradeAt(time);
  ctx.filter = `saturate(${gr.sat.toFixed(3)}) contrast(${gr.con.toFixed(3)})`;
  ctx.drawImage(renderer.domElement, 0, 0, WIDTH, HEIGHT);
  ctx.filter = 'none';
  // grade: gentle vignette + warm overlay lift (cheap, two fills)
  const vg = ctx.createRadialGradient(
    WIDTH / 2, HEIGHT / 2, Math.min(WIDTH, HEIGHT) * 0.45,
    WIDTH / 2, HEIGHT / 2, Math.max(WIDTH, HEIGHT) * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(8,12,20,0.26)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = 'rgba(255,172,84,0.06)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  // chapter tint — each narration chapter has its own identity
  ctx.globalCompositeOperation = 'soft-light';
  ctx.fillStyle = `rgba(${gr.tint[0]},${gr.tint[1]},${gr.tint[2]},${gr.a.toFixed(3)})`;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.globalCompositeOperation = 'source-over';
  drawOverlay(ctx, WIDTH, state, camera, narration, cc);
  // the CLICK gets a full-frame flash — the narration's loudest moment
  const fd1 = time - 64.19, fd2 = time - 24.49;
  let flash = 0;
  if (fd1 >= 0 && fd1 < 0.16) flash = 0.62 * (1 - fd1 / 0.16) ** 2;
  if (fd2 >= 0 && fd2 < 0.11) flash = Math.max(flash, 0.34 * (1 - fd2 / 0.11) ** 2);
  if (flash > 0) {
    ctx.fillStyle = `rgba(255,250,240,${flash.toFixed(3)})`;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }
  window.frameInfo = telemetry(state);
  document.querySelector('#seek').value = time;
  document.querySelector('#clock').textContent =
    `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, '0')}`;
}

/** Every delivery frame: finite poses, ground/wall clearance, framing, pacing. */
function auditCamera() {
  const c = new T.PerspectiveCamera(50, WIDTH / HEIGHT, 0.1, 3000);
  let previous, maxAngle = 0, maxStep = 0, minimumTerrain = Infinity;
  const issues = [], settledBounds = [];
  const bearings = {};
  for (let frame = 0; frame < Math.round(DURATION * FPS); frame++) {
    const state = stateAt(frame / FPS);
    setCamera(c, state);
    const p = c.position, pose = [...p.toArray(), ...c.quaternion.toArray()];
    if (!pose.every(Number.isFinite)) issues.push({time: state.t, problem: 'non-finite pose'});
    const clearance = p.y - heightAt(p.x, p.z);
    minimumTerrain = Math.min(minimumTerrain, clearance);
    if (clearance < 0.7) issues.push({time: state.t, problem: 'terrain', clearance});
    const solid = insideSolid(p.toArray());
    if (solid) issues.push({time: state.t, problem: 'solid', solid});
    if (previous) {
      maxAngle = Math.max(maxAngle, c.quaternion.angleTo(previous.quaternion) * 180 / Math.PI);
      maxStep = Math.max(maxStep, p.distanceTo(previous.position));
    }
    previous = c.clone();
    if (state.settled) {
      const b = projectedEnvelope(focusPoints(state), c);
      if (!b.inFront || b.min[0] < -0.94 || b.max[0] > 0.94 || b.min[1] < -0.59 || b.max[1] > 0.80) {
        settledBounds.push({time: state.t, kind: state.focusKind, bounds: b});
      }
    }
    // transfers may sweep around the subject; only settled shots must hold one bearing
    if (state.settled) {
      (bearings[state.focusKind] ??= []).push(Math.atan2(p.x - state.focus[0], p.z - state.focus[2]));
    }
  }
  const bearingRanges = Object.fromEntries(Object.entries(bearings).map(
    ([key, values]) => [key, (Math.max(...values) - Math.min(...values)) * 180 / Math.PI]));
  const repeatedOrbits = Object.values(bearingRanges).some(range => range > 90);
  return {
    frames: Math.round(DURATION * FPS), issues, settledBounds,
    maximumOrientationStep: maxAngle, maximumPositionStep: maxStep,
    minimumTerrainClearance: minimumTerrain, bearingRanges, repeatedOrbits,
    continuousTake: true, cuts: 0,
  };
}

function playback() {
  const audio = document.querySelector('#vo'), button = document.querySelector('#play');
  button.onclick = async () => {
    if (playing) { audio.pause(); playing = false; button.textContent = 'Play'; return; }
    if (time > DURATION - 0.1) time = 0;
    audio.currentTime = time;
    await audio.play();
    playing = true; button.textContent = 'Pause';
    requestAnimationFrame(tick);
  };
  document.querySelector('#seek').oninput = event => {
    time = Number(event.target.value);
    audio.currentTime = time;
    render(time);
  };
  document.querySelector('#cc').onclick = () => { cc = !cc; render(time); };
  function tick() {
    if (!playing) return;
    render(audio.currentTime);
    if (audio.ended || time >= DURATION - 0.05) {
      playing = false; audio.pause(); button.textContent = 'Play';
    } else requestAnimationFrame(tick);
  }
}

async function init() {
  try {
    await document.fonts.load('80px Caption');
    narration = await (await fetch('narration.json')).json();
    renderer = new T.WebGLRenderer({antialias: true, alpha: false, preserveDrawingBuffer: true});
    renderer.setSize(WIDTH, HEIGHT, false);
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    world = buildWorld(scene, renderer);
    window.setT = render;
    window.__scene = scene;
    window.__camera = camera;
    window.setCaptions = enabled => { cc = enabled; render(time); };
    window.auditCamera = auditCamera;
    window.worldStats = world.stats;
    window.filmDuration = DURATION;
    render(0);
    playback();
    window.renderSafe = true;
  } catch (error) {
    window.renderError = error.stack;
    console.error(error);
  }
}
init();
