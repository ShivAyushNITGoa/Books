import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {scene,shotState} from './film.js';
import {shots} from './shot-plan.js';
import {cameraAt,projectPoint,treePoint,clipPolygon,clipLine,frontResponse} from './direction-math.js';
import {validateShapes,validateCanvasTimeline} from '../../engine/canvas/contract.js';
const manifest=JSON.parse(fs.readFileSync(new URL('./project.json',import.meta.url)));
test('all 28 timeline boundaries and designed camera endpoints agree',()=>{
 validateCanvasTimeline(scene,manifest);assert.equal(shots.length,28);assert.equal(manifest.durationFrames,Math.ceil(JSON.parse(fs.readFileSync(new URL('./audio-settings.json',import.meta.url))).durationSeconds*30));
 for(const s of shots){assert.equal(shotState(s,s.startFrame).u,0);assert.equal(shotState(s,s.endFrame-1).u,1);
  for(const [u,k] of [[0,s.camera.keys[0]],[1,s.camera.keys.at(-1)]]){
   const c=cameraAt(s.camera.keys,u);for(const f of ['cx','cy','zoom','rollDeg'])assert.equal(c[f],k[f]);
  }
 }
 assert.equal(manifest.voice,null);assert.equal(manifest.words,null);
});
test('camera uses pixel-aspect-correct rotation and plane-weighted displacement',()=>{
 const a={cx:.5,cy:.5,zoom:1,rollDeg:0};assert.deepEqual(projectPoint([270,480],a),[270,480]);
 const b={...a,cx:.6};assert.ok(Math.abs(projectPoint([270,480],b,1)[0]-216)<1e-9);
 assert.ok(Math.abs(projectPoint([270,480],b,.3)[0]-253.8)<1e-9);
 const r=projectPoint([280,480],{...a,rollDeg:90});assert.ok(Math.abs(r[0]-270)<1e-9&&Math.abs(r[1]-470)<1e-9);
});
test('tree pivot stays planted; front reaches trees in spatial order',()=>{
 for(const a of [-75,0,35,70])assert.deepEqual(treePoint(300,760,0,0,a),[300,760]);
 assert.equal(frontResponse(200,180),0);assert.equal(frontResponse(200,310),1);
 assert.ok(frontResponse(100,260)>frontResponse(200,260));
});
test('overscan clipping rejects zero lines and bounds polygons without round-off leakage',()=>{
 assert.equal(clipLine([20,20],[20,20]),null);assert.equal(clipLine([-20,-20],[-10,-10]),null);
 const line=clipLine([-20,40],[600,40],1);assert.ok(line.every(([x,y])=>x>=1&&x<=539&&y>=1&&y<=959));
 const p=clipPolygon([[-500,-500],[600,-100],[800,1200],[-100,1300]]);assert.ok(p.length>=3&&p.every(([x,y])=>x>=0&&x<=540&&y>=0&&y<=960));
});
test('every implemented frame satisfies native shape budgets and has a visible principal subject',()=>{
 let count=0,max=0;
 for(const s of scene.shots)for(let frame=s.startFrame;frame<s.endFrame;frame++){
  const a=validateShapes(s.frame(frame/30,{frame}));max=Math.max(max,a.length);count++;
  assert.ok(a.some(v=>v.subject&&(v.opacity??1)>.002),`${s.id}@${frame}`);
 }
 assert.equal(count,manifest.durationFrames);assert.ok(max<=500);console.log('Actual maximum shapes/frame:',max);
});
test('all shots seek deterministically after out-of-order traversal (geometry)',()=>{
 for(const s of scene.shots){const frame=Math.floor((s.startFrame+s.endFrame)/2),a=s.frame(frame/30,{frame});
  scene.shots.at(-1).frame((manifest.durationFrames-1)/30,{frame:manifest.durationFrames-1});scene.shots[0].frame(0,{frame:0});
  assert.deepEqual(a,s.frame(frame/30,{frame}));
 }
});
test('hypothetical label is present at every city frame, not only after the morph',()=>{
 for(const s of scene.shots.filter(s=>s.id.startsWith('12')))for(let frame=s.startFrame;frame<s.endFrame;frame++)assert.ok(s.frame(frame/30,{frame}).some(v=>v.type==='text'&&v.text==='HYPOTHETICAL'));
});
