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
 assert.equal(n.frames,6793);assert.equal(n.duration,6793/24);assert.equal(n.tempo.factor,1.2);assert.equal(n.duration*FPS,n.frames);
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
test('all retimed camera samples are finite and never stopped',()=>{
 const audit=cameraAudit();assert.deepEqual(audit.issues,[]);assert.ok(audit.minimum>.035);assert.equal(audit.samples,n.frames);
});
test('authored camera replaces the repeated pendulum offset template',()=>{
 const a=cameraAudit();assert.equal(a.periodicOffsetPatterns,false);assert.equal(a.authoredShots,17);
 const source=fs.readFileSync(path.join(P,'direction/camera.js'),'utf8');assert.ok(!source.includes('const tracks='));
});
test('camera stays outside the shared Earth and clear of its focus',()=>{
 for(let f=0;f<n.frames;f++){const c=cameraAt(f/FPS);assert.ok(Math.hypot(c.position[0],c.position[1]+20000,c.position[2])>20001.5);assert.ok(distance(c.position,c.target)>.35);}
});
test('camera keys are strictly ordered and no authored stationary holds exist',()=>{
 for(let i=1;i<keys.length;i++){assert.ok(keys[i].t>keys[i-1].t);assert.ok(distance(keys[i].position,keys[i-1].position)>.1);}
});
test('positional route and attention are continuous across every authored key',()=>{
 for(const k of keys.slice(1,-1)){
  const a=cameraAt(k.t-1e-8),b=cameraAt(k.t+1e-8);
  assert.ok(distance(a.position,b.position)<cameraSpeed(k.t)*.000000021+.0001);assert.ok(distance(a.target,b.target)<1);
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

// Revision-specific regression checks: actual shared contracts, not word checks.
import {PLACES,EARTH_RADIUS,PLANET_RADIUS,SPACE_SCALE,TELEGRAPH_ROUTE,GRID_PHASES,GNSS_SATELLITES,RECEIVER,dipolePoints,straightSignalClear,localToWorld} from '../world/spatial.js';
import {T,batch} from '../engine/geometry.js';
import {pylon} from '../world/infrastructure.js';
import {vehicle,streetLoop} from '../world/vehicles.js';
test('Boston and Portland are geographically separated, not two adjacent desks',()=>{
 assert.ok(distance(PLACES.boston,PLACES.portland)>290);assert.ok(PLACES.portland[2]<PLACES.boston[2]-250);
 assert.deepEqual(TELEGRAPH_ROUTE[0],[-2.4,5,-6.12]);assert.deepEqual(TELEGRAPH_ROUTE.at(-1),[92.6,5,-286.12]);
});
test('regional line really traverses the distance and has ordered rural stops',()=>{
 let total=0;for(let i=1;i<TELEGRAPH_ROUTE.length;i++){total+=distance(TELEGRAPH_ROUTE[i],TELEGRAPH_ROUTE[i-1]);assert.ok(TELEGRAPH_ROUTE[i][2]<TELEGRAPH_ROUTE[i-1][2]);}
 assert.ok(total>290&&total<380);
});
test('space Earth and terrestrial locations share one sphere, not floor-clipped planets',()=>{
 assert.equal(PLACES.space[1],-PLANET_RADIUS);assert.equal(EARTH_RADIUS*SPACE_SCALE,PLANET_RADIUS);
 for(const [name,p] of Object.entries(PLACES))if(name!=='space')assert.ok(Math.abs(Math.hypot(p[0],p[1]+PLANET_RADIUS-2,p[2])-PLANET_RADIUS)<1e-6);
});
test('local origin and tangent transforms agree at all ground locations',()=>{
 for(const name of Object.keys(PLACES)){
  assert.deepEqual(localToWorld(name,[0,0,0]),PLACES[name]);
  if(name!=='space')assert.ok(distance(localToWorld(name,[0,5,0]),PLACES[name])>4.99999);
 }
});
test('all dipole points stay outside the Earth and terminate on the surface shell',()=>{
 for(const strength of [0,.5,1])for(const L of [43.2,64.8,86.4])for(let i=0;i<10;i++){
  const pts=dipolePoints(L,(i+.25)/10*TAU,strength);
  for(const p of pts)assert.ok(Math.hypot(...p)>=EARTH_RADIUS*1.02499);
  for(const p of [pts[0],pts.at(-1)])assert.ok(Math.abs(Math.hypot(...p)-EARTH_RADIUS*1.025)<1e-8);
 }
});
test('solar-wind deformation compresses sunward side and extends antisolar tail',()=>{
 const day=dipolePoints(86.4,Math.PI,1),night=dipolePoints(86.4,0,1);
 assert.ok(Math.max(...night.map(p=>p[0]))>Math.abs(Math.min(...day.map(p=>p[0])))*2);
});
test('four distinct GNSS straight signal paths have clear LOS to one surface receiver',()=>{
 assert.equal(GNSS_SATELLITES.length,4);assert.ok(Math.hypot(...RECEIVER)>EARTH_RADIUS);
 for(const p of GNSS_SATELLITES)assert.ok(straightSignalClear(p,RECEIVER));
});
test('power crossarms and phase attachments are transverse to X-directed lines',()=>{
 const root=pylon(new T.Group(),0,-12,13),ports=root.userData.terminals;
 assert.equal(ports.length,3);assert.deepEqual(ports.map(p=>p[0]),[0,0,0]);
 assert.deepEqual(ports.map(p=>p[1]),[11,11,11]);assert.deepEqual(ports.map(p=>p[2]),GRID_PHASES.map(z=>-12+z));
});
test('vehicle tires touch ground; four distinct wheels have correct longitudinal axles',()=>{
 for(const bus of [false,true]){const v=vehicle(new T.Group(),{bus});assert.equal(v.wheels.length,4);
  for(const w of v.wheels){assert.equal(w.position.y,v.radius);assert.ok(Math.abs(w.position.z)<v.width/2+.01);}
  v.update(2);for(const w of v.wheels)assert.equal(w.rotation.z,-2/v.radius);
 }
});
test('traffic is a continuous closed loop, with opposite travel directions in opposite lanes',()=>{
 const p=streetLoop();assert.ok(p.getPointAt(0).distanceTo(p.getPointAt(1))<1e-8);
 assert.ok(p.getTangentAt(.2).x>0);assert.ok(p.getTangentAt(.7).x<0);
});
test('tempo conversion retains baseline duration with only one-frame-or-less tail padding',()=>{
 assert.equal(n.tempo.originalDuration,339.625);assert.equal(n.tempo.pitchPreserved,true);
 assert.ok(n.duration-n.tempo.originalDuration/1.2>=0&&n.duration-n.tempo.originalDuration/1.2<1/24);
});

test('static polyline batching preserves segment endpoints and remains idempotent',()=>{
 const root=new T.Group();for(let j=0;j<12;j++){
  const geo=new T.BufferGeometry().setFromPoints([new T.Vector3(0,j,0),new T.Vector3(2,j,0)]);
  root.add(new T.Line(geo,new T.LineBasicMaterial({color:0xaa7777,opacity:.35,transparent:true})));
 }
 batch(root);assert.equal(root.children.length,1);const a=Array.from(root.children[0].geometry.attributes.position.array);
 assert.equal(a.length,72);batch(root);assert.equal(root.children.length,1);assert.deepEqual(Array.from(root.children[0].geometry.attributes.position.array),a);
});

import {currentMarkers} from '../world/common.js';
test('instanced circuit markers preserve all original positions, count and radius',()=>{
 const path=new T.CatmullRomCurve3([new T.Vector3(-5,2,0),new T.Vector3(0,1,0),new T.Vector3(5,2,0)]),root=new T.Group();
 const update=currentMarkers(root,path,0x68dce3,15,.07),m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();
 assert.equal(update.mesh.count,15);assert.equal(root.children.length,1);
 for(const t of [0,1,31,100]){update(t);for(let i=0;i<15;i++){
  update.mesh.getMatrixAt(i,m);m.decompose(p,q,s);assert.ok(p.distanceTo(path.getPoint(((t*.18+i/15)%1+1)%1))<1e-6);
  assert.ok(Math.abs(s.x-.07)<1e-7);
 }}
});

import {SPACE_SCALE as SPACE_UNIT,GLOBE_EAST,GLOBE_UP,GLOBE_NORTH,globeVector,BOSTON_LAT,BOSTON_LON,GEOGRAPHIC_AXIS} from '../world/spatial.js';
test('globe texture has Boston up and geographic north in the ground north direction',()=>{
 const v=globeVector(BOSTON_LON,BOSTON_LAT),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
 assert.ok(Math.abs(dot(v,GLOBE_EAST))<1e-10);assert.ok(Math.abs(dot(v,GLOBE_UP)-1)<1e-10);assert.ok(Math.abs(dot(v,GLOBE_NORTH))<1e-10);
 assert.ok(GEOGRAPHIC_AXIS[1]>0&&GEOGRAPHIC_AXIS[2]<0);
});
test('orbital GNSS receiver and the ground phone are the same world-space location',()=>{
 const expected=localToWorld('gallery',[.1,1.26,1.05]),actual=RECEIVER.map((v,i)=>PLACES.space[i]+v*SPACE_UNIT);
 assert.ok(distance(actual,expected)<1e-8);
});

import {PHONE_SCALE,PHONE_POSITION} from '../world/spatial.js';
test('phone is device-sized with a tabletop cradle, not a person-height board',()=>{
 assert.ok(2.5*PHONE_SCALE>=.15&&2.5*PHONE_SCALE<=.22);assert.ok(1.2*PHONE_SCALE<=.11);
 assert.ok(Math.abs((PHONE_POSITION[1]-2.5*PHONE_SCALE/2)-1.16)<.005);
});

import {LAND_REGIONS,landAt,elevation,surfaceHeight,terrainVertexHeight,TERRAIN_QUALITY} from '../world/terrain.js';
import {HAUL,makeHeavyHaul} from '../world/heavy-haul.js';
import {hullGeometry,SHIP_SECTIONS} from '../world/ships.js';
import {TREE_SPECIES} from '../world/landscape.js';
import {normalize,sub,dot} from '../engine/math.js';
test('all terrestrial places belong to expanded irregular land, not small tiles',()=>{
 assert.equal(LAND_REGIONS.length,4);
 for(const r of LAND_REGIONS){assert.ok(r.coast.length>=80);assert.ok(r.bounds[2]-r.bounds[0]>2000);assert.ok(r.bounds[3]-r.bounds[1]>2000);}
 for(const [name,p] of Object.entries(PLACES))if(name!=='space')assert.ok(landAt(p[0],p[2]).distance>0,name);
});
test('landscape mesh and texture density increased with a shared support surface',()=>{
 assert.equal(TERRAIN_QUALITY.nearCell,5);assert.equal(TERRAIN_QUALITY.textureSize,4096);
 for(const [name,p] of Object.entries(PLACES))if(name!=='space'){assert.ok(Math.abs(elevation(p[0],p[2]))<1e-8);assert.ok(Math.abs(surfaceHeight(p[0],p[2])-p[1])<1e-8);}
 assert.ok(elevation(-1900,-1000)>90);assert.ok(elevation(-1100,1540)>80);
});
test('different terrain densities share identical coarse edge samples, preventing open seams',()=>{
 for(let z=-900;z<900;z+=5){const low=Math.floor(z/40)*40,u=(z-low)/40;assert.ok(Math.abs(terrainVertexHeight(-320,z)-(surfaceHeight(-320,low)*(1-u)+surfaceHeight(-320,low+40)*u))<1e-8);}
});
test('mixed woodland has seven distinct species rather than one repeated tree template',()=>{
 assert.equal(TREE_SPECIES.length,7);assert.equal(new Set(TREE_SPECIES).size,7);assert.ok(TREE_SPECIES.includes('tropical palm'));
});
test('low-loader kingpin and fifth wheel coincide and cargo rests on its saddles',()=>{
 assert.deepEqual(HAUL.kingpin,HAUL.fifthWheel);assert.equal(HAUL.deckTop,1.04);assert.equal(HAUL.loadBottom,1.16);
 assert.ok(HAUL.loadWidth<HAUL.deckWidth);assert.ok(HAUL.loadLength<HAUL.deckLength);
 const h=makeHeavyHaul(new T.Group());assert.equal(h.root.userData.haul.tractorType,'three-axle prime mover');assert.equal(h.root.userData.haul.trailerAxles,4);assert.equal(h.root.userData.haul.tractorAxles,3);
});
test('connected delivery rig translates as one assembly with rolling tires on the ground',()=>{
 const h=makeHeavyHaul(new T.Group());h.update(0);const x=h.root.position.x;const s=h.update(.8);assert.ok(h.root.position.x>x);assert.equal(s.connected,true);
 for(const w of h.wheels){assert.equal(w.root.position.y,w.radius);assert.ok(Math.abs(w.root.rotation.z+s.traveled/w.radius)<1e-9);}
});
test('merchant ship hull has full indexed station topology and finite normals',()=>{
 const g=hullGeometry(11,3);assert.equal(g.attributes.position.count,SHIP_SECTIONS.length*7);assert.ok(g.index.count>250);assert.ok(Array.from(g.attributes.normal.array).every(Number.isFinite));g.computeBoundingBox();assert.ok(g.boundingBox.max.x-g.boundingBox.min.x>11);assert.ok(g.boundingBox.max.z-g.boundingBox.min.z>2.9);
});
test('recap stays in Portland instead of making the rejected offshore out-and-back',()=>{
 const s=stages.find(s=>s.id==='then-now');for(let t=s.start-.7;t<s.start+2;t+=1/24)assert.ok(distance(cameraAt(t).position,PLACES.portland)<25);
});
test('frame-scale and orientation checks detect jumps that coordinate continuity alone misses',()=>{
 let maxAngle=0,maxScale=0;
 for(let f=1;f<n.frames;f++){
  const a=cameraAt((f-1)/FPS),b=cameraAt(f/FPS);const va=normalize(sub(a.target,a.position)),vb=normalize(sub(b.target,b.position));
  maxAngle=Math.max(maxAngle,Math.acos(Math.min(1,Math.max(-1,dot(va,vb))))*180/Math.PI);
  maxScale=Math.max(maxScale,Math.abs(Math.log(distance(a.position,a.target)/distance(b.position,b.target))));
 }
 assert.ok(maxAngle<9,`frame orientation ${maxAngle}`);assert.ok(maxScale<.20,`frame log-scale ${maxScale}`);
});

import {CITY_LOTS,CITY_STREETS,SERVICE_LOTS,footprint,clearOfStreets,overlaps,vehicleFootprint} from '../world/urban-layout.js';
import {SEAT,chair} from '../world/common.js';
import {citySurface} from '../world/infrastructure.js';
import {switchBay} from '../world/substation-detail.js';
import {EARTH_DETAIL} from '../world/astronomy.js';
test('all expanded-city building footprints stay outside every shared road reservation',()=>{
 assert.ok(CITY_LOTS.length>=55);assert.ok(CITY_STREETS.length>=8);
 for(const p of [...CITY_LOTS,...SERVICE_LOTS])assert.ok(clearOfStreets(footprint(p)),p.id);
 for(let i=0;i<CITY_LOTS.length;i++)for(const q of CITY_LOTS.slice(i+1))assert.ok(!overlaps(footprint(CITY_LOTS[i]),footprint(q),.5));
});
test('hospital and bank have actual setback instead of occupying the main traffic lanes',()=>{
 for(const id of ['hospital','bank']){const p=SERVICE_LOTS.find(p=>p.id===id);assert.ok(p.z+p.d/2<=-6.5);}
});
test('car and bus complete a densely sampled loop without hitting any city building',()=>{
 const path=streetLoop(),lots=[...CITY_LOTS,...SERVICE_LOTS];
 for(let j=0;j<1800;j++){const p=path.getPointAt(j/1800),dir=path.getTangentAt(j/1800),yaw=Math.atan2(-dir.z,dir.x);
  for(const [length,width] of [[3.6,1.65],[7.4,2.2]]){const rect=vehicleFootprint(p,yaw,length,width);for(const lot of lots)assert.ok(!overlaps(rect,footprint(lot),.15),lot.id);assert.ok(rect[1]>-4&&rect[3]<4,'vehicle within asphalt');}
 }
});
test('city edge street and building geometry uses sphere support, not floating flat plates',()=>{
 assert.equal(citySurface(0,0),0);assert.ok(citySurface(240,-160)<-2);assert.ok(citySurface(76,2)<0);
});
test('period chair seat supports the authored seated pelvis, with back behind actor',()=>{
 const c=chair(new T.Group(),0,0);assert.equal(c.userData.seat.top,SEAT.top);assert.ok(c.userData.seat.backZ<-.3);assert.ok(Math.abs(SEAT.torso-.49-SEAT.top)<1e-8);
 assert.ok(SEAT.hip>SEAT.top);assert.ok(SEAT.ankleZ>.30);
});
test('seated legs reach floor contacts without detached feet or stretching',()=>{
 for(const side of [-1,1]){const hip=[side*.145,SEAT.hip,0],ankle=[side*.155,.095,SEAT.ankleZ],ik=solveTwoBone(hip,ankle,.41,.42,[0,0,1]);assert.ok(distance(ik.end,ankle)<1e-6);assert.ok(distance(hip,ik.joint)>.4099);}
});
test('Earth has real 8K raster bytes and recorded public-domain coastline provenance',()=>{
 assert.deepEqual(EARTH_DETAIL.surface,[8192,4096]);assert.ok(EARTH_DETAIL.segments[0]>=192);
 const p=path.join(P,'assets/earth'),m=JSON.parse(fs.readFileSync(path.join(p,'provenance.json')));
 assert.deepEqual(m.atlas,[8192,4096]);assert.match(m.coastline,/1:50m/);
 for(const [name,record] of Object.entries(m.files))assert.equal(createHash('sha256').update(fs.readFileSync(path.join(p,name))).digest('hex'),record.sha256);
});
test('three switch-bay poles have distinct physical conductor terminals',()=>{
 const b=switchBay(new T.Group(),-7,-5),t=b.userData.terminals;assert.equal(t.length,3);assert.equal(new Set(t.map(p=>p[0])).size,3);assert.ok(t.every(p=>p[1]>3&&p[2]===-5));
});
test('main display removes persistent navigation/progress/data HUD but retains captions',()=>{
 const s=fs.readFileSync(path.join(P,'ui/overlay.js'),'utf8');assert.ok(!s.includes('SOLAR STORMS  /'));assert.ok(!s.includes('HISTORY → MECHANISM'));assert.ok(!s.includes('BOSTON → PORTLAND, MAINE'));assert.ok(s.includes('narration.captions.find'));
});

import {navigationUncertain} from '../world/technology.js';
test('phone GNSS uncertainty follows the current retimed orbital chapter, not old absolute seconds',()=>{
 const s=stages.find(s=>s.id==='orbit');assert.equal(navigationUncertain(s.start),false);assert.equal(navigationUncertain(208),true);assert.equal(navigationUncertain(210),true);assert.equal(navigationUncertain(s.end),false);
});

import {ROOMS,enclosedRoom} from '../world/architecture.js';
import {TELEGRAPH_PORTS,TRANSFORMER_PORTS,routedCable,connectBay} from '../world/electrical.js';
import {satellite} from '../world/technology.js';
import {stormInteraction} from '../world/storm-detail.js';
test('offices are complete enclosed envelopes with opaque roofs and real entrance apertures',()=>{
 for(const kind of ['period','gallery','control']){
  const r=enclosedRoom(new T.Group(),{kind});assert.equal(r.userData.envelope.completeWalls,true);assert.equal(r.userData.envelope.opaqueRoof,true);
  const d=ROOMS[kind];assert.ok(d.front>12&&d.height>7);assert.ok(d.doorWidth<d.width*.5);assert.ok(r.children.some(o=>o.name==='glazed-window'||o.isGroup));
 }
});
test('telegraph regional line terminates at the exterior wall feedthrough, not a sharp instrument bend',()=>{
 assert.deepEqual(TELEGRAPH_ROUTE[0],TELEGRAPH_PORTS.entry);assert.deepEqual(TELEGRAPH_ROUTE.at(-1),[95+TELEGRAPH_PORTS.entry[0],5,-280+TELEGRAPH_PORTS.entry[2]]);
 assert.ok(TELEGRAPH_PORTS.entry[2]<ROOMS.period.back);assert.ok(TELEGRAPH_PORTS.inside[2]>ROOMS.period.back);
});
test('filleted cable preserves exact lug endpoints without spline overshoot',()=>{
 const points=[[0,0,0],[2,0,0],[2,2,0],[2,2,3]],c=routedCable(new T.Group(),points);
 assert.ok(c.curve.getPoint(0).distanceTo(new T.Vector3(...points[0]))<1e-9);assert.ok(c.curve.getPoint(1).distanceTo(new T.Vector3(...points.at(-1)))<1e-9);
 for(const p of c.curve.getPoints(300)){assert.ok(p.x>=-1e-12&&p.x<=2+1e-12&&p.y>=-1e-12&&p.y<=2+1e-12&&p.z>=-1e-12&&p.z<=3+1e-12);}
});
test('grid switch inputs/outputs and transformer HV endpoints are physically distinct and shared',()=>{
 const targets=TRANSFORMER_PORTS.hv;
 for(let i=0;i<3;i++){const c=connectBay(new T.Group(),{source:[-12,11,-14.7+i*2.7],bay:[-1.25+i*1.25,3.12,-5],target:targets[i],phase:i});assert.deepEqual(c.target,targets[i]);assert.ok(distance(c.input,c.output)>.8);}
});
test('navigation spacecraft has articulated wings, hundreds of cells and supported antenna feeds',()=>{
 const s=satellite(new T.Group(),0,0,0);assert.equal(s.userData.satellite.arrayWings,6);assert.equal(s.userData.satellite.solarCells,300);assert.equal(s.userData.satellite.feedStruts,3);assert.equal(s.userData.satellite.thrusters,4);
});
test('diverted solar wind never travels through the opaque Earth',()=>{
 const s=stormInteraction(new T.Group(),24);assert.equal(s.traces.length,72);
 for(const {path} of s.traces)for(const p of path.getPoints(96))assert.ok(p.length()>24.5);
});
test('delivery spec requires native 2560x1440 and quality-based publication, not a bitrate-starved upscale',()=>{
 const p=JSON.parse(fs.readFileSync(path.join(P,'production.json')));assert.equal(p.width,2560);assert.equal(p.height,1440);assert.equal(p.width/p.height,16/9);assert.ok(p.deliveryCRF<=20);
 const source=fs.readFileSync(path.join(P,'tools/finalize.py'),'utf8');assert.ok(!source.includes("'-b:v','2500k'"));assert.ok(source.includes("browser['native']==native"));
});
test('new Foley cues follow chapter time, remain quiet and duck beneath the original voice',()=>{
 const f=JSON.parse(fs.readFileSync(path.join(P,'audio/foley.json')));assert.ok(f.events.length>100);assert.equal(f.tempoFactor,1.2);assert.equal(f.music,false);assert.equal(f.speechDucking.ratio,8);
 const kinds=new Set(f.events.map(e=>e.kind));for(const k of ['shore','rigging','paper','traffic','diesel','hum','alert','tap','key'])assert.ok(kinds.has(k));
 for(const e of f.events){assert.ok(e.start>=0&&e.start+e.duration<=DURATION+.001);assert.ok(e.gain<=.012);}
});

test('every camera frame enters enclosed rooms through doors, never opaque walls or roofs',()=>{
 const places=[['boston','period'],['portland','period'],['redhill','period'],['gallery','gallery'],['control','control']];
 for(const [place,kind] of places){
  const d=ROOMS[kind],origin=new T.Vector3(...PLACES[place]);
  const normal=new T.Vector3(origin.x,origin.y+PLANET_RADIUS-2,origin.z).normalize(),inverse=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),normal).invert();
  for(let f=0;f<n.frames;f++){
   const p=new T.Vector3(...cameraAt(f/24).position).sub(origin).applyQuaternion(inverse),insideXZ=Math.abs(p.x)<d.width/2+.3&&p.z>d.back-.4&&p.z<d.front+.4;
   if(!insideXZ)continue;
   const roof=Math.abs(p.y-(d.height+.12))<.18;
   const side=Math.abs(Math.abs(p.x)-d.width/2)<.20&&p.y>0&&p.y<d.height;
   const rear=Math.abs(p.z-(d.back-.24))<.20&&p.y>0&&p.y<d.height;
   const front=Math.abs(p.z-d.front)<.20&&p.y>0&&p.y<d.height&&(Math.abs(p.x)>d.doorWidth/2-.2||p.y>d.doorHeight-.2);
   assert.ok(!roof&&!side&&!rear&&!front,`${place} frame ${f} at ${p.toArray()} intersects ${roof?'roof':side?'side':rear?'rear':'front'}`);
  }
 }
});

import {RESEARCH_APPROACH} from '../world/geography.js';
test('regional bridge and its piers approach outside the research building, never through its floor',()=>{
 const route=new T.CatmullRomCurve3(RESEARCH_APPROACH.map(p=>new T.Vector3(...p))),origin=PLACES.gallery,d=ROOMS.gallery;
 for(const p of route.getPoints(1200)){
  const x=p.x-origin[0],z=p.z-origin[2];
  assert.ok(Math.abs(x)>d.width/2+4.0||z<d.back-4.0||z>d.front+4.0,`bridge corridor enters room at ${x},${z}`);
 }
});
