import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {cameraAt,cameraSpeed,cameraAudit,keys,stageAt,stages,DURATION,FPS} from '../direction/camera.js';
import {routeSample,gaitAt,actorState} from '../cast/motion.js';
import {solveTwoBone,distance,TAU,monotoneSpline} from '../engine/math.js';
const P=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const n=JSON.parse(fs.readFileSync(path.join(P,'narration.json')));
const takes=JSON.parse(fs.readFileSync(path.join(P,'audio/takes.json')));
const clean=s=>s.replace(/\s+/g,' ').trim();

test('complete approved narration, no omitted script paragraphs',()=>{
 const body=fs.readFileSync(path.join(P,'script.txt'),'utf8').split('\n\n').slice(1).join(' ');
 assert.equal(clean(takes.map(t=>t.text).join(' ')),clean(body));
 assert.equal(clean(n.segments.map(s=>s.text).join(' ')),clean(body));
 assert.equal(clean(n.captions.map(s=>s.text).join(' ')),clean(body));
});
test('five approved voice-04 takes and recorded hashes are reproducible',()=>{
 assert.equal(takes.length,5);assert.match(n.voice,/voice-04/);
 for(const c of n.chapters){const sha=createHash('sha256').update(fs.readFileSync(path.join(P,c.source))).digest('hex');assert.equal(sha,c.sha256);}
});
test('native landscape dimensions and complete integer-frame audio timeline',()=>{
 assert.equal(n.frames,8151);assert.equal(n.duration,339.625);assert.equal(n.duration*FPS,n.frames);
 assert.match(fs.readFileSync(path.join(P,'film.js'),'utf8'),/renderer.setSize\(W,H,false\)/);
 assert.match(fs.readFileSync(path.join(P,'film.js'),'utf8'),/H=W\*9\/16/);
});
test('seventeen contiguous scene chapters cover every delivery frame',()=>{
 assert.equal(stages.length,17);assert.equal(stages[0].start,0);assert.equal(stages.at(-1).end,DURATION);
 stages.forEach((s,i)=>{assert.ok(s.end>s.start);if(i)assert.equal(s.start,stages[i-1].end);});
 for(let f=0;f<n.frames;f++){const t=f/FPS,s=stageAt(t);assert.ok(t>=s.start&&t<s.end);}
});
test('68 ordered paragraph boundaries, non-overlapping captions within duration',()=>{
 assert.equal(n.segments.length,68);
 for(const c of n.captions){assert.ok(c.start>=0&&c.end>c.start&&c.end<=DURATION);assert.ok(c.text.split(' ').length<=13);}
 for(let i=1;i<n.captions.length;i++)assert.ok(n.captions[i].start>=n.captions[i-1].end);
});
test('all 8151 actual camera samples are finite and never stopped',()=>{
 const audit=cameraAudit();assert.deepEqual(audit.issues,[]);assert.ok(audit.minimum>.035);assert.equal(audit.samples,n.frames);
});
test('camera median speed is within requested two-to-three-times band',()=>{
 const a=cameraAudit();assert.ok(a.medianRatio>=2&&a.medianRatio<=3,JSON.stringify(a));
});
test('camera stays in front corridor and above objects/floor at every frame',()=>{
 for(let f=0;f<n.frames;f++){const c=cameraAt(f/FPS);assert.ok(c.position[2]>3);assert.ok(c.position[1]>1.5);assert.ok(distance(c.position,c.target)>4);}
});
test('camera keys are strictly ordered and no authored stationary holds exist',()=>{
 for(let i=1;i<keys.length;i++){assert.ok(keys[i].t>keys[i-1].t);assert.ok(distance(keys[i].position,keys[i-1].position)>.1);}
});
test('positional route and attention are continuous across every authored key',()=>{
 for(const k of keys.slice(1,-1)){
  const a=cameraAt(k.t-1e-5),b=cameraAt(k.t+1e-5);
  assert.ok(distance(a.position,b.position)<.01);assert.ok(distance(a.target,b.target)<.01);
 }
});
test('attention never overshoots its neighboring key bounds',()=>{
 for(let f=0;f<n.frames;f++){
  const t=f/FPS;let i=keys.findIndex((k,j)=>j<keys.length-1&&t<keys[j+1].t);if(i<0)i=keys.length-2;
  const p=cameraAt(t).target;for(let a=0;a<3;a++)assert.ok(p[a]>=Math.min(keys[i].target[a],keys[i+1].target[a])-1e-6&&p[a]<=Math.max(keys[i].target[a],keys[i+1].target[a])+1e-6);
 }
});
test('route sampler genuinely translates roots and monotonic measured distance',()=>{
 const r=[[0,-8,0],[10,8,0],[20,8,10]];let d=-1;
 for(let t=0;t<=20;t+=.02){const s=routeSample(r,t);assert.ok(s.distance>=d-1e-7);d=s.distance;}
 assert.equal(routeSample(r,20).distance,26);assert.ok(routeSample(r,5).speed>1);
});
test('stationary actors do not advance gait or fake walking',()=>{
 const d={route:[[0,1,2],[400,1,2]],facing:.4};
 for(let t=0;t<340;t+=.5){const s=actorState(d,t);assert.equal(s.walking,false);assert.equal(s.speed,0);assert.equal(s.distance,0);}
});
test('foot plants compensate actual root travel during stance',()=>{
 for(const side of [-1,1])for(let d=.1;d<10;d+=.01){const a=gaitAt(d,1,side),b=gaitAt(d+.001,1,side);if(!a.swing&&!b.swing)assert.ok(Math.abs((d+a.z)-(d+.001+b.z))<1e-9);}
});
test('feet stay above floor throughout both gait phases',()=>{
 for(const v of [.1,1,1.8,3])for(const side of [-1,1])for(let d=0;d<4;d+=.01){const f=gaitAt(d,v,side,v>1.4?.97:.78);assert.ok(f.y>=.0949);}
});
test('leg endpoints stay attached through fast and slow strides',()=>{
 for(const v of [.1,1,1.8,3])for(const side of [-1,1])for(let d=0;d<4;d+=.01){
  const f=gaitAt(d,v,side,v>1.4?.97:.78),bob=Math.sin(d/(v>1.4?.97:.78)*TAU*2)*.018*Math.min(1,v/.9);
  const hip=[side*.145,.86+bob-.03,0],ankle=[f.x,f.y,f.z],ik=solveTwoBone(hip,ankle,.41,.42,[0,0,1]);
  assert.ok(distance(ik.end,ankle)<.001);assert.ok(Math.abs(distance(ik.joint,hip)-.41)<1e-5);assert.ok(Math.abs(distance(ik.end,ik.joint)-.42)<1e-5);
 }
});
test('two-bone arms reach all authored task contacts without stretching',()=>{
 const poses=[[-.3,1.13,.48],[.19,1.195,.59],[-.52,1.58,.22],[.51,1.63,.18],[-.36,1.2,.43],[.38,1.05,.49],[-.42,.9,.12],[.37,1.76,.4],[-.3,1.12,.52],[.26,1.13,.54]];
 poses.forEach(p=>{const shoulder=[Math.sign(p[0])*.3,1.43,0];const ik=solveTwoBone(shoulder,p,.34,.35,[Math.sign(p[0]),0,.45]);assert.ok(ik.reachError<.01);});
});
test('historical correction avoids unsafe unaided-eye claim',()=>{
 const s=fs.readFileSync(path.join(P,'script.txt'),'utf8');assert.ok(s.includes('projected telescope image'));assert.ok(!s.includes('without his telescope'));assert.ok(s.includes('technology millions of kilometres away'));
});
test('modern effects remain conditional, not certain global destruction',()=>{
 const s=fs.readFileSync(path.join(P,'script.txt'),'utf8');for(const term of ['could threaten','could experience','potentially damaging','can take protective measures'])assert.ok(s.includes(term));
});
test('the Sun–Earth field stages and historical reconstructions stay distinct',()=>{
 assert.equal(stages.filter(s=>s.kind==='cosmos').length,3);
 assert.equal(stages.find(s=>s.id==='battery-free').kind,'telegraph');
 assert.equal(stages.find(s=>s.id==='quebec').kind,'city');
 assert.ok(stages.find(s=>s.id==='quebec').title.includes('1989'));
});
test('playback resources are local, no browser localhost API calls',()=>{
 const html=fs.readFileSync(path.join(P,'index.html'),'utf8');assert.match(html,/src="delivery\/voiceover.flac"/);
 for(const file of ['film.js','index.html'])assert.ok(!/https?:\/\/(localhost|127\.0\.0\.1)/.test(fs.readFileSync(path.join(P,file),'utf8')));
});
