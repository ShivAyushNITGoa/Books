import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, writeFile, rm, symlink} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import * as THREE from '../engine/vendor/three.module.js';
import {roundedRoute} from '../engine/production/rounded-route.js';
import {originalsFirstTiming, retimeCuesFromOriginal, chapterRelativeCues} from '../engine/production/timing.js';
import {snapshotFiles, manifestDiff, assertManifest} from '../tools/production/provenance.mjs';

const routePoints = [[0,0,0],[0,2,0],[3,2,0],[3,2,4]];
test('rounded routes retain exact endpoints without mutating controls', () => {
  const original = JSON.stringify(routePoints), route = roundedRoute(THREE, routePoints);
  assert.deepEqual(route.getPoint(0).toArray(), routePoints[0]);
  assert.deepEqual(route.getPoint(1).toArray(), routePoints.at(-1));
  assert.equal(JSON.stringify(routePoints), original);
});
test('rounded routes stay inside coordinate bounds even with a large requested bend', () => {
  const route = roundedRoute(THREE, routePoints, {bend: 100});
  for (let i=0; i<=1000; i++) {
    const v = route.getPoint(i/1000);
    for (const [value,max] of [[v.x,3],[v.y,2],[v.z,4]]) assert.ok(value >= -1e-12 && value <= max+1e-12);
  }
});
test('straight and zero-bend routes are supported', () => {
  assert.equal(roundedRoute(THREE, [[0,0,0],[3,0,0]]).getLength(),3);
  assert.equal(roundedRoute(THREE, routePoints, {bend:0}).getLength(),9);
});
test('rounded routes reject malformed or degenerate controls and invalid trim', () => {
  for (const points of [[],[[0,0,0]],[[0,0,0],[0,0,0]],[[0,0,0],[NaN,1,2]],[[0,0],[1,1,1]]]) {
    assert.throws(() => roundedRoute(THREE, points));
  }
  for (const options of [{bend:-1},{bend:Infinity},{trimFraction:0},{trimFraction:.6}]) {
    assert.throws(() => roundedRoute(THREE, routePoints, options));
  }
});
test('originals-first timing reproduces Carrington final duration as a fixture, not a default', () => {
  const plan = originalsFirstTiming(339.625,1.2,24);
  assert.equal(plan.frames,6793);
  assert.ok(Math.abs(plan.framePaddingSeconds-.0208333333)<1e-8);
  assert.equal(plan.filter.split('atempo=').length-1,1);
});
test('timing supports another film and exact-frame duration', () => {
  const plan=originalsFirstTiming(12,1.25,25);
  assert.equal(plan.frames,240);assert.equal(plan.duration,9.6);assert.equal(plan.framePaddingSeconds,0);
  assert.equal(originalsFirstTiming(1e-14,1,24).frames,1);
  assert.throws(() => originalsFirstTiming(Number.MAX_VALUE,1,24), /Frame count/);
});
test('timing rejects unsupported or invalid inputs instead of silently stacking filters', () => {
  for (const args of [[0,1,24],[NaN,1,24],[10,0,24],[10,3,24],[10,.4,24],[10,1,23.5]]) {
    assert.throws(() => originalsFirstTiming(...args));
  }
});
test('original cue retiming preserves text, ordering and source input', () => {
  const cues=[{start:2,end:4,text:'Keep all words',id:'a'}];
  assert.deepEqual(retimeCuesFromOriginal(cues,2),[{start:1,end:2,text:'Keep all words',id:'a'}]);
  assert.equal(cues[0].start,2);
  assert.throws(() => retimeCuesFromOriginal([{start:4,end:2}],1));
});
test('chapter-relative effects use the current chapter timing and preserve duration/gain', () => {
  const chapters=[{id:'lab',start:10,end:20}];
  const cues=chapterRelativeCues(chapters,[{chapter:'lab',fraction:.5,duration:.2,gain:.01,kind:'paper'},
    {chapter:'lab',fraction:.1,duration:.3,gain:0,kind:'tap'}]);
  assert.deepEqual(cues.map(c=>c.start),[11,15]);assert.equal(cues[1].duration,.2);assert.equal(cues[1].gain,.01);
});
test('effects reject missing chapters, overruns, duplicate chapters and invalid gain', () => {
  const chapter={id:'lab',start:10,end:20},event={chapter:'lab',fraction:.5,duration:.2,gain:.01};
  for (const patch of [{chapter:'missing'},{fraction:1},{fraction:-.1},{duration:20},{gain:2},{gain:NaN}]) {
    assert.throws(() => chapterRelativeCues([chapter],[{...event,...patch}]));
  }
  assert.throws(() => chapterRelativeCues([chapter,chapter],[event]));
});
test('manifest diff identifies added, removed and changed inputs', () => {
  assert.deepEqual(manifestDiff({a:'1',b:'2'},{a:'3',c:'4'}),{added:['c'],removed:['b'],changed:['a']});
  assert.throws(()=>assertManifest({a:'1'},{a:'2'}),/Source drift/);
  assertManifest({a:'1'},{a:'1'});
});
test('snapshots are deterministic and detect byte changes', async () => {
  const dir=await mkdtemp(path.join(os.tmpdir(),'film-inputs-'));
  try {
    await writeFile(path.join(dir,'b.txt'),'two');await writeFile(path.join(dir,'a.txt'),'one');
    const before=await snapshotFiles(dir,['b.txt','a.txt']);
    assert.deepEqual(Object.keys(before),['a.txt','b.txt']);
    assert.deepEqual(before,await snapshotFiles(dir,['a.txt','b.txt']));
    await writeFile(path.join(dir,'b.txt'),'changed');
    assert.deepEqual(manifestDiff(before,await snapshotFiles(dir,['a.txt','b.txt'])).changed,['b.txt']);
    await assert.rejects(snapshotFiles(dir,['a.txt','a.txt']),/Duplicate/);
    await assert.rejects(snapshotFiles(dir,[]));
    await assert.rejects(snapshotFiles(dir,['../outside']));
    await assert.rejects(snapshotFiles(dir,[path.join(dir,'a.txt')]));
    await assert.rejects(snapshotFiles(dir,['missing.txt']));
  } finally {await rm(dir,{recursive:true,force:true});}
});
test('snapshot refuses symlink escapes', async () => {
  const dir=await mkdtemp(path.join(os.tmpdir(),'film-root-'));
  try {
    await writeFile(path.join(dir,'outside.txt'),'outside');
    const {mkdir}=await import('node:fs/promises');await mkdir(path.join(dir,'root'));
    await symlink(path.join(dir,'outside.txt'),path.join(dir,'root/link.txt'));
    await assert.rejects(snapshotFiles(path.join(dir,'root'),['link.txt']),/escapes root/);
  } finally {await rm(dir,{recursive:true,force:true});}
});
test('CLI snapshots once, verifies, and exits nonzero on drift or overwrite', async () => {
  const dir=await mkdtemp(path.join(os.tmpdir(),'film-cli-'));
  const cli=fileURLToPath(new URL('../tools/production/provenance.mjs',import.meta.url));
  const run=(...args)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});
  try {
    await writeFile(path.join(dir,'scene.js'),'original');
    const config=path.join(dir,'inputs.json'),out=path.join(dir,'snapshot.json');
    await writeFile(config,JSON.stringify({root:'.',files:['scene.js']}));
    assert.equal(run('snapshot',config,out).status,0);
    assert.equal(run('verify',config,out).status,0);
    assert.notEqual(run('snapshot',config,out).status,0);
    await writeFile(path.join(dir,'scene.js'),'edited');
    const drift=run('verify',config,out);assert.notEqual(drift.status,0);assert.match(drift.stderr,/Source drift/);
    assert.notEqual(run('snapshot',config,path.join(dir,'scene.js')).status,0);
    assert.notEqual(run('invalid').status,0);
  } finally {await rm(dir,{recursive:true,force:true});}
});
