#!/usr/bin/env node
/** Read-only, dependency-free code-review diagnostics, not a production QA pass.
 * Run from any directory: node analysis/review-js.mjs
 * Uses bundled Three.js math/scene graphs; never launches a browser or encodes media.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as T from '../Animation/engine/vendor/three.module.js';
import {buildShots, cameraAt} from '../Animation/projects/beringia-crossing/direction/timeline.js';
import {buildAmericasSpread} from '../Animation/projects/beringia-crossing/world/americas-spread.js';
import {direWolf, mammoth, bison, horse} from '../Animation/projects/beringia-crossing/world/common.js';
import {drawWordCaptions} from '../Animation/projects/beringia-crossing/ui/word-captions.js';
import {solveTwoBone} from '../Animation/projects/carrington-event/engine/math.js';
import {validateStory} from '../Animation/story/engine/story.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const json = p => JSON.parse(read(p));
const results = {};

results.captionRanges = {};
for (const slug of ['aral-sea', 'beringia-crossing']) {
  const d = json(`Animation/projects/${slug}/delivery/captions-word-timed.json`);
  const mismatches = d.captions.filter(c =>
    d.words.slice(c.wordStart, c.wordEnd).map(w => w.text).join(' ') !== c.text);
  results.captionRanges[slug] = {captions: d.captions.length, sliceTextMismatches: mismatches.length};
}
const d = json('Animation/projects/beringia-crossing/delivery/captions-word-timed.json');
const c = d.captions[0], lastWord = d.words[c.wordStart + c.text.split(/\s+/).length - 1];
// Approximate metrics only; verifies token/highlight selection, not native font layout.
const ctx = {measureText: s => ({width: s.length * 14}), beginPath() {}, roundRect() {}, fill() {}, fillText() {}};
const caption = drawWordCaptions(ctx, d, (lastWord.start + lastWord.end) / 2);
results.captionLastWord = {expected: lastWord.text, t: (lastWord.start + lastWord.end) / 2,
  actualHighlight: caption.captionWord};

const n = json('Animation/projects/beringia-crossing/narration.json');
const scene = new T.Scene(), map = buildAmericasSpread(scene, n);
const continents = map.root.children.filter(o => o.geometry?.type === 'ShapeGeometry');
scene.updateMatrixWorld(true);
const mapShots = buildShots(n).filter(s => s.scene === 'americas-spread');
const offscreen = [];
for (const shot of mapShots) {
  const t = (shot.start + shot.end) / 2, state = cameraAt(shot, t);
  const camera = new T.PerspectiveCamera(state.fov, 16 / 9, .08, 650);
  camera.position.fromArray(state.position); camera.lookAt(...state.target); camera.updateMatrixWorld();
  const frustum = new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  if (continents.every(m => !frustum.intersectsBox(new T.Box3().setFromObject(m)))) offscreen.push({shot: shot.id, t});
}
results.mapFraming = {method: 'Actual authored camera and world-space continent AABBs at shot midpoints; no rasterization',
  sampledMapShots: mapShots.length, bothContinentBoxesOutside: offscreen.length, offscreen};
const firstMapShot = mapShots[0];
const rotations = [firstMapShot.start, firstMapShot.end].map(t => {
  const s = cameraAt(firstMapShot, t), camera = new T.PerspectiveCamera();
  camera.position.fromArray(s.position); camera.lookAt(...s.target); return camera.quaternion;
});
results.mapRotation = {firstShotDegrees: T.MathUtils.radToDeg(rotations[0].angleTo(rotations[1]))};
results.mapReveal = {firstMapTime: firstMapShot.start,
  stateAtFirstMap: map.update(firstMapShot.start, firstMapShot)};

const wolfSource = read('Animation/projects/beringia-crossing/world/beringia.js');
const expression = wolfSource.match(/w\.group\.position\.x=(.*?);/)[1];
// Execute the current source expression with the actual animal helper. Its update
// animates the detached body scale, but does not reset the group's x coordinate.
const updateWolf = new Function('t', 'w', `w.update(t);w.group.position.x=${expression};`);
const wolf = direWolf(new T.Group(), 10, 0);
updateWolf(40, wolf); const firstX = wolf.group.position.x;
updateWolf(200, wolf); updateWolf(40, wolf);
results.wolfSeeking = {firstX, returnedX: wolf.group.position.x, delta: wolf.group.position.x - firstX};

function renderedTransforms(group) {
  group.updateMatrixWorld(true); const matrices = [];
  group.traverse(o => {if (o.isMesh) matrices.push(...o.matrixWorld.elements);});
  return JSON.stringify(matrices);
}
results.animalBreathing = {};
for (const [name, factory] of Object.entries({direWolf, mammoth, bison, horse})) {
  const animal = factory(new T.Group(), 10, 0);
  animal.update(0); const before = renderedTransforms(animal.group);
  animal.update(1);
  results.animalBreathing[name] = {renderedMeshTransformsUnchanged: renderedTransforms(animal.group) === before};
}

const ik = solveTwoBone([0, 0, 0], [0, 0, 1], 1, 1, [0, 0, 1]);
results.ikCollinearPole = {requestedLengths: [1, 1], actualLengths: [Math.hypot(...ik.joint),
  Math.hypot(...ik.end.map((x, i) => x - ik.joint[i]))], solverReachError: ik.reachError};
const story = json('Animation/story/examples/railway/story.json');
story.scenes[0].actors[0].scale = 0;
try {validateStory(story); results.storyZeroScaleAccepted = true;} catch {results.storyZeroScaleAccepted = false;}
console.log(JSON.stringify(results, null, 2));
