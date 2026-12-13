import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import * as T from '../../../engine/vendor/three.module.js';
import {stateAt, KEYS, DURATION, FPS, CHAPTERS, BEARING_WINDOWS, SHOTS} from '../direction/choreography.js';
import {setCamera, focusPoints, projectedEnvelope} from '../direction/camera.js';
import {heightAt, ZONES, SOLIDS, shoreX, SEA_LEVEL} from '../world/layout.js';
import {hookMissile, HOOK} from '../story/paths.js';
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
    // >= 0.35 narration s (about 8 video frames), never late for its first word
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

test('one continuous world: level base and city, sea to the east, foothills inland', () => {
  assert.equal(heightAt(0, 0), 0, 'base plain is level');
  assert.equal(heightAt(ZONES.lot.x, ZONES.lot.z), 0, 'city plain is level');
  for (const k of ['flag', 'ramp', 'loft', 'stand', 'hq', 'radar', 'workshop', 'lab', 'range', 'bunker', 'lot'])
    assert.ok(Math.abs(heightAt(ZONES[k].x, ZONES[k].z)) < 0.01, `${k} is grounded on the plain`);
  assert.ok(heightAt(ZONES.ship.x, ZONES.ship.z) < SEA_LEVEL - 3, 'the target ship floats on open sea');
  assert.ok(shoreX(0) > ZONES.range.x + 100, 'the range sits on the coastal plain');
  assert.ok(heightAt(-1500, 0) > 60, 'foothills rise inland');
  assert.ok(SOLIDS.length >= 10, 'audit volumes cover the closed buildings');
});

test('every narration beat has a shot, in order, covering the whole programme', () => {
  assert.equal(SHOTS[0].start, 0);
  assert.ok(Math.abs(SHOTS.at(-1).end - DURATION) < 1e-9);
  SHOTS.forEach((s, i) => {
    if (i) assert.ok(Math.abs(s.start - SHOTS[i - 1].end) < 1e-9, `${s.id} starts where ${SHOTS[i - 1].id} ends`);
    assert.ok(s.end > s.start && s.label.length > 2 && s.kind);
    for (const [t] of (s.rel || s.keys)) assert.ok(t >= s.start - 0.01 && t <= s.end + 0.01, `${s.id} key ${t} inside its beat`);
  });
  const at = t => stateAt(t).shot;
  // Spot-check that the picture is on the words being spoken.
  for (const [t, id] of [[2.5, 'loading'], [5, 'messenger'], [10.4, 'chase'], [14.5, 'bombers'], [17, 'bombs'], [20.5, 'skinner'],
    [23, 'laugh'], [26.5, 'whatif'], [33, 'slides'], [36, 'peck'], [41, 'employees'], [44.5, 'payroll'], [52, 'screen'], [58, 'pecking'],
    [61, 'signals'], [68.5, 'three'], [70.5, 'compartments'], [73, 'combined'], [76, 'engineer'], [80, 'feathers'], [81.8, 'banner'],
    [83.5, 'support'], [85.5, 'demo'], [87.5, 'track'], [90.5, 'general'], [93.5, 'hungry'], [98, 'cancel'], [99.2, '1944'],
    [103.5, 'see-pigeon'], [105.4, 'remember'], [108, 'ancestor'], [111, 'pay'], [113.5, 'seeds']]) assert.equal(at(t), id, `beat at ${t}s`);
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
    const clearance = y - heightAt(x, z);
    assert.ok(clearance > 0.7, `terrain ${s.t}`);
    for (const box of SOLIDS) {
      assert.ok(!(x > box.x1 && x < box.x2 && z > box.z1 && z < box.z2 && y < box.y2 && y > (box.y1 ?? -1e9)),
        `${box.name} ${s.t}`);
    }
    if (previous) {
      maxAngle = Math.max(maxAngle, c.quaternion.angleTo(previous.quaternion) * 180 / Math.PI);
      // Fast transfers may run quicker only high above the ground.
      const step = c.position.distanceTo(previous.position);
      maxStep = Math.max(maxStep, clearance > 30 ? step * 11 / 16 : step);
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
  // Fast transfer → settle: whip-free turns (< 108°/s at 24 fps).
  assert.ok(maxAngle < 4.5, `max angle ${maxAngle}`);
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
      // Close-ups drift slowly in metres but not in frame: scale by subject distance.
      const speed = c.position.distanceTo(previous) / 0.25;
      const distance = c.position.distanceTo(new T.Vector3(...s.focus));
      if (speed < Math.min(0.2, 0.03 * distance)) {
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

test('voice plays at original speed; picture follows it through the time map', async () => {
  const {SPEED, toVideoTime, toNarration, VIDEO_FRAMES, VIDEO_DURATION, KNOTS} = await import('../speed.js');
  assert.equal(SPEED, 1.0);  // never sped up
  assert.equal(VIDEO_FRAMES, Math.round(VIDEO_DURATION * 24));
  assert.equal(Math.round(toNarration(VIDEO_DURATION) * 1e4) / 1e4, Math.round(narration.duration * 1e4) / 1e4);
  assert.equal(toVideoTime(0), 0);
  for (let i = 1; i < KNOTS.length; i++) {  // monotonic, gentle (within the old 0.93-1.07 stretch)
    const dt = KNOTS[i][0] - KNOTS[i - 1][0], da = KNOTS[i][1] - KNOTS[i - 1][1];
    assert.ok(dt > 0 && da > 0 && da / dt > 0.9 && da / dt < 1.1, `knot ${i} rate ${da / dt}`);
  }
  for (const t of [0.3, 12.4, 33.3, 64.8, 99.5, 112.3]) assert.ok(Math.abs(toNarration(toVideoTime(t)) - t) < 1e-9);
  // Inside each take the picture (not the voice) absorbs the old stretch.
  const warp = JSON.parse(readFileSync(file('audio/timewarp.json'), 'utf8'));
  assert.equal(warp.takes.length, 9);
  for (const k of warp.takes) {
    assert.ok(Math.abs((k.authoredEnd - k.authoredStart) / (k.videoEnd - k.videoStart) - k.pictureRate) < 0.002, k.take);
    assert.ok(Math.abs(toNarration(k.videoStart) - k.authoredStart) < 0.02 && Math.abs(toNarration(k.videoEnd) - k.authoredEnd) < 0.02, k.take);
  }
  const film = readFileSync(file('film.js'), 'utf8');
  assert.match(film, /audio\.playbackRate = SPEED/);
  assert.match(film, /render\(toNarration\(audio\.currentTime\)\)/);
  assert.match(film, /seek\.max = String\(VIDEO_DURATION\)/);
  const render = readFileSync(file('tools/render.mjs'), 'utf8');
  assert.match(render, /capture\(toNarration\(v0\+f\/fps\)\)/);
  assert.match(render, /frames=Math\.round\(\(v1-v0\)\*fps\)/);
  const finish = readFileSync(file('tools/finish.py'), 'utf8');
  assert.doesNotMatch(finish, /atempo=/);
  assert.match(finish, /WARP\['videoDuration'\]/);
  const policy = JSON.parse(readFileSync(file('render-policy.json'), 'utf8'));
  assert.equal(policy.target.frames, VIDEO_FRAMES);
  assert.equal(policy.target.speed, 1.0);
  const overlay = readFileSync(file('ui/overlay.js'), 'utf8');
  assert.match(overlay, /isActive \? '#ffd97a'/);
  assert.match(overlay, /cue\.words\.map\(w => \[w\.start, w\.end\]\)/);
  assert.doesNotMatch(overlay, /createLinearGradient\(0, 950/);  // no caption background band
  assert.doesNotMatch(overlay, /strokeText|shadowBlur = [1-9]/);   // no outline or blurred halo behind captions
  assert.match(overlay, /let size = 80;/);                          // large caption type
});


test('the hook chase keeps the pigeon missile in frame all the way to the ship', () => {
  const c = new T.PerspectiveCamera(46, 9 / 16, .15, 13000);
  for (let t = 7.7; t < 11.5; t += 1 / 24) {
    const s = stateAt(t); setCamera(c, s);
    const p = new T.Vector3(...s.focus).project(c);  // the canopy and its pigeon pilot
    assert.ok(p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1, `missile out of frame at ${t.toFixed(2)}`);
  }
  assert.ok(HOOK.impact > 12 && HOOK.impact < 13.3, 'impact lands on "pretty good at it"');
});

test('foothills leave a skyline instead of enclosing the camera in a mountain bowl', () => {
  for(const [x,z] of [[1700,1700],[-1700,1700],[1700,-1700],[-1700,-1700]])
    assert.ok(heightAt(x,z)<180);
});

test('Full HD stays the default; native 2K (1440x2560) is wired through render and finish', () => {
  const render=readFileSync(file('tools/render.mjs'),'utf8');
  const finish=readFileSync(file('tools/finish.py'),'utf8');
  assert.match(render,/Number\(o.width\|\|1080\)/);assert.match(render,/width>2160/);
  assert.match(finish,/default=1080/);assert.match(finish,/'2k' if W==1440/);assert.match(finish,/f'\{W\}x\{Hh\}'/);
  assert.match(finish,/delivery'\/'mix.flac'|P\/'delivery\/mix.flac'/);
});


test('filtered camera keeps the horizon level throughout the full take', () => {
  const camera=new T.PerspectiveCamera(46,9/16,.15,13000);
  for(let t=0;t<DURATION;t+=1/24){
    setCamera(camera,stateAt(t));
    const right=new T.Vector3(1,0,0).applyQuaternion(camera.quaternion);
    assert.ok(Math.abs(right.y)<.0001,`unintended camera roll at ${t}: ${right.y}`);
  }
});


test('headquarters beats look into the open south front: electronics, stamp, then the 1944 calendar', () => {
  const camera=new T.PerspectiveCamera(46,9/16,.15,13000);
  const H=ZONES.hq;
  for(let t=96.2;t<=99.4;t+=1/24){
    setCamera(camera,stateAt(t));
    assert.ok(camera.position.z>H.z-H.d/2+1&&camera.position.x>H.x-H.w/2&&camera.position.x<H.x+H.w/2,`office camera outside the cutaway at ${t}`);
  }
  for(const [t,target] of [[96.8,[-97.5,1.5,-50.5]],[98.1,[-81.4,0.95,-47.4]],[99.2,[-81.1,3.5,-53.4]]]){
    setCamera(camera,stateAt(t));
    const p=new T.Vector3(...target).project(camera);
    assert.ok(Math.abs(p.x)<.8&&Math.abs(p.y)<.85&&p.z<1,`subject out of frame at ${t}`);
  }
});

test('opening guidance is causal: three birds, a gust error the pecks correct, booster gone before the glide', async () => {
  const {hookGuidance, hookPeckPhase, HOOK_GUSTS} = await import('../story/paths.js');
  const deg = r => r * 180 / Math.PI;
  const err = t => Math.hypot(...hookGuidance(t));
  assert.ok(deg(err(8.4)) > 5, 'cross-wind gust visibly pushes the ship image off the crosshair');
  assert.ok(deg(err(10.0)) < 1 && deg(err(11.6)) < 1, 'the birds peck it back onto the collision course');
  assert.equal(HOOK_GUSTS.length, 2);
  for (let t = 7.5; t < 12.6; t += 1 / 24) assert.ok(hookPeckPhase(t + 1 / 24) - hookPeckPhase(t) < 0.3, `peck phase never jumps at ${t}`);
  const src = readFileSync(file('world/missile.js'), 'utf8');
  assert.match(src, /BAYS = \[\{.*\}, \{.*\}, \{.*\}\]/, 'three compartments in the nose');
  assert.match(readFileSync(file('world/base.js'), 'utf8'), /HOOK_JETTISON = HOOK\.launch \+ 2\.0/);
});

test('SFX are picture-locked and sit under the voice; render stays gated until the user authorizes it', () => {
  const sfx = JSON.parse(readFileSync(file('audio/sfx.json'), 'utf8'));
  assert.ok(existsSync(file('delivery/mix.flac')) && existsSync(file('audio/sfx.flac')));
  assert.equal(sfx.voiceoverSha256.length, 64);
  assert.ok(sfx.effectsUnderSpeechDb < -20, `effects bus under speech: ${sfx.effectsUnderSpeechDb} dB`);
  for (const e of sfx.events) {
    if (e.levelReSpeechDb !== undefined) assert.ok(e.levelReSpeechDb <= -11.9, `${e.kind} too loud`);
    if (e.marginUnderVoiceDb != null) assert.ok(e.marginUnderVoiceDb >= 12, `${e.kind} masks the voice`);
  }
  assert.match(readFileSync(file('index.html'), 'utf8'), /src="delivery\/mix\.flac"/);
  const policy = JSON.parse(readFileSync(file('render-policy.json'), 'utf8'));
  assert.equal(policy.mode, 'preview-only');
  assert.deepEqual([policy.target.width, policy.target.height], [1440, 2560]);
});
