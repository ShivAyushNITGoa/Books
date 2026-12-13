import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import * as T from '../../../engine/vendor/three.module.js';
import {stateAt, KEYS, DURATION, FPS, CHAPTERS, BEARING_WINDOWS} from '../direction/choreography.js';
import {setCamera, focusPoints, projectedEnvelope} from '../direction/camera.js';
import {conformRect, conformDisc} from '../environment/props.js';
import {heightAt, SETS, SOLIDS} from '../environment/geography.js';
const file = name => new URL('../' + name, import.meta.url);
const narration = JSON.parse(readFileSync(file('narration.json'), 'utf8'));
const normalize = s => s.replace(/\s+/g, ' ').trim();

test('all supplied body words survive narration and captions in order', () => {
  const body = readFileSync(file('script.txt'), 'utf8').split('\n').slice(1).join('\n');
  assert.equal(normalize(narration.chapters.map(c => c.text).join(' ')), normalize(body));
  assert.equal(normalize(narration.captions.map(c => c.text).join(' ')), normalize(body));
  assert.equal(normalize(body).split(' ').length, 309);
});

test('full-duration 24 fps delivery with nine selected-voice takes', () => {
  assert.ok(Math.abs(DURATION - 115.08333333333333) < 1e-9);
  assert.equal(FPS, 24);
  assert.equal(narration.frames, Math.round(DURATION * FPS));
  assert.equal(CHAPTERS.length, 9);
  assert.equal(narration.chapters.length, 9);
  for (const c of narration.chapters) assert.ok(existsSync(file(c.source)));
});

test('caption timing is finite, ordered, non-overlapping and in the programme', () => {
  let end = 0;
  assert.ok(narration.captions.length >= 100);
  for (const c of narration.captions) {
    // Short captions: 2–3 words each, on screen long enough to read.
    const count = c.text.split(/\s+/).length;
    assert.ok(count >= 2 && count <= 3, `caption "${c.text}" has ${count} words`);
    // >= 0.35 narration s (about 8 frames of 1.15x video), never late for its first word
    assert.ok(c.end - c.start >= 0.35, `caption "${c.text}" flashes`);
    assert.equal(c.words?.length, count);
    let previous = -Infinity;
    for (const w of c.words) {
      assert.ok(w.start >= previous - 1e-6 && w.end > w.start);
      assert.ok(w.start >= c.start - 1e-6 && w.start < c.end, `word "${w.text}" outside its cue`);
      previous = w.end;
    }
    assert.ok(Number.isFinite(c.start) && Number.isFinite(c.end));
    assert.ok(c.start >= end - 0.001);
    assert.ok(c.end > c.start && c.end <= DURATION);
    end = c.end;
  }
});

test('airfield world: gentle plain, rim hills, flat runway, grounded sets', () => {
  const mid = heightAt(0, 0);
  assert.ok(Number.isFinite(mid) && mid > 0 && mid < 20, 'plain is low and gentle');
  assert.ok(heightAt(0, 1300) > 70, 'rim hills rise at the world edge');
  const rw1 = heightAt(SETS.runway.x - 250, SETS.runway.z);
  const rw2 = heightAt(SETS.runway.x + 250, SETS.runway.z);
  assert.ok(Math.abs(rw1 - rw2) < 6, 'runway grade stays gentle');
  for (const s of [SETS.lab, SETS.hangar, SETS.pad, SETS.lot, SETS.range]) {
    assert.ok(Number.isFinite(heightAt(s.x, s.z)));
  }
  assert.ok(SOLIDS.length >= 7, 'audit volumes cover every building');
});

test('authored rail has strictly increasing times, no implicit teleport keys', () => {
  assert.equal(KEYS[0][0], 0);
  assert.equal(KEYS.at(-1)[0], DURATION);
  KEYS.forEach((k, i) => {
    assert.equal(k.length, 7);
    assert.ok(k.every(Number.isFinite));
    if (i) assert.ok(k[0] > KEYS[i - 1][0]);
  });
  assert.throws(() => stateAt(NaN));
});

test('all 2762 delivery poses protect focus, ground and buildings', () => {
  const c = new T.PerspectiveCamera(46, 9 / 16, 0.15, 13000);
  let previous, maxAngle = 0, maxStep = 0, settled = 0;
  const ranges = BEARING_WINDOWS.map(() => []);
  for (let frame = 0; frame < narration.frames; frame++) {
    const s = stateAt(frame / FPS); setCamera(c, s);
    const [x, y, z] = c.position.toArray();
    assert.ok([x, y, z, ...c.quaternion.toArray()].every(Number.isFinite));
    assert.ok(y - heightAt(x, z) > 0.7, `terrain ${s.t}`);
    for (const box of SOLIDS) {
      assert.ok(!(x > box.x1 && x < box.x2 && z > box.z1 && z < box.z2 && y < box.y2),
        `${box.name} ${s.t}`);
    }
    if (previous) {
      maxAngle = Math.max(maxAngle, c.quaternion.angleTo(previous.quaternion) * 180 / Math.PI);
      maxStep = Math.max(maxStep, c.position.distanceTo(previous.position));
    }
    previous = c.clone();
    if (s.settled) {
      settled++;
      const b = projectedEnvelope(focusPoints(s), c);
      assert.ok(b.inFront && b.min[0] >= -0.94 && b.max[0] <= 0.94 && b.min[1] >= -0.59 && b.max[1] <= 0.8,
        `portrait crop ${s.t} ${JSON.stringify(b)}`);
    }
    BEARING_WINDOWS.forEach((w, i) => {
      if (s.t > w[0] && s.t < w[1]) ranges[i].push(Math.atan2(x - w[2], z - w[3]) * 180 / Math.PI);
    });
  }
  assert.ok(settled > 1400, `settled frames ${settled}`);
  assert.ok(maxAngle < 3.1, `max angle ${maxAngle}`);
  assert.ok(maxStep < 11, `max step ${maxStep}`);
  // One-way sweep per settled beat; never turntable or reverse.
  BEARING_WINDOWS.forEach((w, i) => {
    const a = ranges[i], budget = w[4];
    assert.ok(a.length > 20, `window ${i} collected samples`);
    const span = Math.max(...a) - Math.min(...a);
    assert.ok(span <= budget, `window ${i} sweep ${span.toFixed(1)}° exceeds ${budget}°`);
    let variation = 0;
    for (let j = 1; j < a.length; j++) variation += Math.abs(a[j] - a[j - 1]);
    const net = Math.abs(a.at(-1) - a[0]);
    assert.ok(variation <= net + 18, `window ${i} reverses: variation ${variation.toFixed(1)}° vs net ${net.toFixed(1)}°`);
  });
});

test('rendered camera motion is smooth: bounded acceleration through every scene', () => {
  const c = new T.PerspectiveCamera(46, 9 / 16, 0.15, 13000);
  const positions = [];
  for (let t = 0; t <= DURATION + 0.001; t += 0.1) {
    const s = stateAt(Math.min(t, DURATION)); setCamera(c, s); positions.push(c.position.clone());
  }
  let maxA = 0;
  for (let i = 1; i < positions.length - 1; i++) {
    const a = positions[i + 1].clone().add(positions[i - 1]).addScaledVector(positions[i], -2).length() / 0.01;
    if (a > maxA) maxA = a;
  }
  assert.ok(maxA < 1100, `peak acceleration ${maxA.toFixed(0)} m/s²`);
});

test('camera never parks: the rendered position keeps moving in every scene', () => {
  const c = new T.PerspectiveCamera(46, 9 / 16, 0.15, 13000);
  let previous = null, run = null;
  for (let t = 0; t <= DURATION + 0.001; t += 0.25) {
    const s = stateAt(Math.min(t, DURATION)); setCamera(c, s);
    if (previous) {
      const speed = c.position.distanceTo(previous) / 0.25;
      if (speed < 0.2) {
        run = run ? {start: run.start, end: t} : {start: t - 0.25, end: t};
        if (run.end - run.start >= 1.5) throw new Error(`camera parks at ${run.start.toFixed(2)}→${run.end.toFixed(2)}s`);
      } else run = null;
    }
    previous = c.position.clone();
  }
});

test('scene state carries time-of-day and story schedule', () => {
  assert.ok(stateAt(8).env.dusk < 0.05, 'the hook is clear daylight');
  assert.ok(stateAt(60).env.dusk < 0.05, 'the lab chapters stay day');
  assert.ok(stateAt(96).env.dusk > 0.4, 'cancellation slides into golden hour');
  assert.ok(stateAt(112).env.dusk > 0.95, 'the ending is golden hour');
  for (const t of [4, 18, 26, 36, 51, 60, 70, 78, 88, 98, 105, 112]) {
    const s = stateAt(t);
    assert.ok(s.viewLabel.length > 3);
    for (const v of Object.values(s.env)) assert.ok(v >= 0 && v <= 1);
  }
});

test('1.15x delivery speed is wired through player, renderer and finalizer', async () => {
  const {SPEED, toVideoTime, videoFrames} = await import('../speed.js');
  assert.equal(SPEED, 1.15);
  assert.equal(videoFrames(2762), 2402);
  assert.equal(Math.round(toVideoTime(115.08333333333333) * 100) / 100, 100.07);
  const film = readFileSync(file('film.js'), 'utf8');
  assert.match(film, /audio\.playbackRate = SPEED/);
  assert.match(film, /time \/ SPEED/);
  const render = readFileSync(file('tools/render.mjs'), 'utf8');
  assert.match(render, /f\s*\*\s*SPEED\s*\/\s*fps/);
  assert.match(render, /fps\/SPEED/);
  const finish = readFileSync(file('tools/finish.py'), 'utf8');
  assert.match(finish, /atempo=\{SPEED\}/);
  assert.match(finish, /n\['duration'\]\/SPEED/);
  const overlay = readFileSync(file('ui/overlay.js'), 'utf8');
  assert.match(overlay, /isActive \? '#ffd97a'/);
  assert.match(overlay, /cue\.words\.map\(w => \[w\.start, w\.end\]\)/);
  assert.doesNotMatch(overlay, /createLinearGradient\(0, 950/);  // no caption background band
});


test('surface meshes are placed at their authored world coordinates, not the origin', () => {
  for (const [geometry,x,z] of [
    [conformRect(-230,260,560,44),-230,260],
    [conformRect(515,515,84,64),515,515],
    [conformDisc(450,-50,30),450,-50],
  ]) {
    geometry.computeBoundingBox(); const center=new T.Vector3();geometry.boundingBox.getCenter(center);
    assert.ok(Math.abs(center.x-x)<.001 && Math.abs(center.z-z)<.001);
    const pos=geometry.attributes.position;
    for(let i=0;i<pos.count;i++)assert.ok(Math.abs(pos.getY(i)-heightAt(pos.getX(i),pos.getZ(i)))<.5);
    geometry.dispose();
  }
});

test('foothills leave a skyline instead of enclosing the camera in a mountain bowl', () => {
  for(const [x,z] of [[1700,1700],[-1700,1700],[1700,-1700],[-1700,-1700]])
    assert.ok(heightAt(x,z)<180);
});

test('native Full HD delivery is the renderer and finalizer default', () => {
  const render=readFileSync(file('tools/render.mjs'),'utf8');
  const finish=readFileSync(file('tools/finish.py'),'utf8');
  assert.match(render,/Number\(o.width\|\|1080\)/);
  assert.match(finish,/'1080x1920'/);assert.match(finish,/'width':1080,'height':1920/);
});


test('filtered camera keeps the horizon level throughout the full take', () => {
  const camera=new T.PerspectiveCamera(46,9/16,.15,13000);
  for(let t=0;t<DURATION;t+=1/24){
    setCamera(camera,stateAt(t));
    const right=new T.Vector3(1,0,0).applyQuaternion(camera.quaternion);
    assert.ok(Math.abs(right.y)<.0001,`unintended camera roll at ${t}: ${right.y}`);
  }
});


test('electronics sentence keeps a clear north-side eyeline instead of looking through the hangar', () => {
  const camera=new T.PerspectiveCamera(46,9/16,.15,13000);
  const target=new T.Vector3(159.8,7,-108);
  const hangar=new T.Box3(new T.Vector3(124,-100,-96),new T.Vector3(176,19,-64));
  for(let t=94.6;t<=100.46;t+=1/24){
    setCamera(camera,stateAt(t));
    assert.ok(camera.position.z<-118,`office camera on wrong side at ${t}`);
    const toTarget=target.clone().sub(camera.position);
    const ray=new T.Ray(camera.position.clone(),toTarget.clone().normalize());
    const hit=ray.intersectBox(hangar,new T.Vector3());
    assert.ok(!hit||hit.distanceTo(camera.position)>toTarget.length(),`hangar blocks electronics at ${t}`);
    const projected=target.clone().project(camera);
    assert.ok(Math.abs(projected.x)<.72&&Math.abs(projected.y)<.55,`electronics drifts out of frame at ${t}`);
  }
});
