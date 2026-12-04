import{T}from'./world/geometry.js';
import{ZONES,planeAt}from'./world/scenes.js';
export const clamp=x=>Math.max(0,Math.min(1,x));
// Quintic ease: velocity and acceleration settle at both ends.
export const smooth=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10);};
export function shotAt(shots,t){return shots.find(s=>t>=s.start&&t<s.end)||shots.at(-1);}
// Every scene family lives in one zone of the single connected world.
const ZONE_OF={airport:'apron',fan:'hangar',intake:'hangar',compressor:'hangar',combustor:'hangar',turbine:'hangar',newton:'street',bypass:'hangar',thrust:'apron',sky:'sky'};
// Framings in zone-local coordinates (sky zone origin is world origin).
const FRAMINGS={
 airport:[[[13,4.6,1.5],[-2,2.8,1.5]],[[-17,4.2,1.5],[-2,3,1.5]],[[-4,15,7],[-2,3.2,-2]],[[-10,7.6,-3],[-2,3.2,-2]]],
 fan:[[[8.4,4.4,10.5],[-2.2,3.2,.4]],[[-7.8,4.8,9.5],[-4.1,3.05,0]],[[3.2,5.6,8],[-3.5,3.05,.5]]],
 intake:[[[3.5,7.2,13],[-3.8,3.3,0]],[[-10.8,4.2,8.5],[-5.4,3.1,.2]],[[-8.8,3.2,6.8],[-5.9,3.2,0]]],
 compressor:[[[4.8,3.5,7.6],[-1.4,3,.05]],[[-2.8,5.4,7.2],[-1.6,3.05,0]],[[2.2,3.8,4.8],[.4,3.02,.12]]],
 combustor:[[[4.8,4.1,5.8],[2.05,3,.15]],[[1.3,2.7,5.6],[2.15,3.05,.1]],[[5.4,6.4,6.2],[2,3.15,0]]],
 turbine:[[[9.2,4.4,8.2],[4.35,3,.1]],[[10,3.3,4.8],[4.1,3.05,0]],[[1.8,5.2,9.5],[4.5,3.1,0]]],
 newton:[[[7.5,3.2,11],[-.6,1.15,0]],[[-5,3.6,9.5],[-.8,1.05,0]],[[1.5,2.2,7.5],[-1.4,1,0]]],
 bypass:[[[9.8,6.8,11.5],[.9,3.55,.6]],[[4.6,5.2,7.8],[1.5,3.5,.5]],[[-3.2,6.2,10.8],[-1.6,3.5,.3]]],
 thrust:[[[10,3.6,-18],[0,3,0]],[[8,5,-12],[0,3.2,0]],[[11,4,-22],[0,3.4,0]]],
 sky:[[[8,5.2,-16],[0,4,0]],[[-7,6.2,-14],[0,4.2,0]],[[4,7.2,-21],[0,4.4,0]]]};
const BOXES={
 airport:[[-9,.3,-6],[7,6.8,4.5]],
 fan:[[-6.5,1,-2],[3.8,8.2,3.5]],
 intake:[[-13.5,1.2,-3],[2.5,5.5,5.5]],
 compressor:[[-4.8,1.5,-1.6],[2.9,6.7,2.7]],
 combustor:[[-.2,1.5,-1.4],[5.0,6.6,2.8]],
 turbine:[[2.0,1.5,-1.6],[7.7,7.0,2.8]],
 newton:[[-6.6,.05,-1.3],[3.4,3.0,1.8]],
 bypass:[[-6,1,-2.6],[10.2,8.2,3.4]],
 thrust:[[-8,.3,-92],[5,8,4]],
 sky:[[-16,0,-142],[10,15,-74]]};
// Solid set dressing the camera must never sit behind or inside (world AABBs):
// hangar shell + shelving, apron terminal + tower, street far wall + blocks.
const COLLIDERS=[
 [[-17,-.2,-9.3],[7.3,14,-8.7]],[[12.3,-.2,-9.3],[17,14,-8.7]],[[7.3,9.2,-9.3],[12.3,14,-8.7]],
 [[-17.5,-.2,-10],[-16.9,14,9]],[[16.9,-.2,-10],[17.5,14,10]],
 [[-15.9,.9,-7.75],[-13.3,8.3,-7.05]],[[-17.8,13.65,-9.8],[17.8,14.15,10.8]],
 [[-15,-.2,-30.5],[11,5.2,-25.5]],[[-15.5,5.25,-30.7],[11.5,5.55,-24.7]],[[11.9,-.2,-28.1],[14.1,10.6,-25.9]],
 [[6,-.2,-39.25],[46,12,-38.75]],[[43,-.2,-47],[53,14,-41]],[[-.5,-.2,-45.5],[8.5,12,-40.5]]];
// Segment vs AABB (slab test): does the view ray hit a solid before the subject?
function segAABB(p,q,[mn,mx]){
 let t0=0,t1=1;
 for(let i=0;i<3;i++){const d=q[i]-p[i];
  if(Math.abs(d)<1e-9){if(p[i]<mn[i]||p[i]>mx[i])return false;continue;}
  let a=(mn[i]-p[i])/d,b=(mx[i]-p[i])/d;if(a>b)[a,b]=[b,a];
  t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return false;}
 return t1>0&&t0<1;}
const occluded=(eye,aim)=>COLLIDERS.some(c=>segAABB(eye,aim,c));
// Egress framings and door waypoints: transfers between zones fly through
// the real openings of the connected world — never through a cut.
const EGRESS={
 'hangar>apron':{eye:[7.6,3.8,5.6],aim:[0,3,-30]},
 'apron>hangar':{eye:[9.5,4.4,-78],aim:[-3,3.4,-6]},
 'hangar>street':{eye:[15.5,3,1.5],aim:[18,3.2,-4]},
 'street>hangar':{eye:[30,3.2,-26],aim:[18,3.2,-6]},
 'hangar>sky':{eye:[7.6,3.8,5.6],aim:[9.9,4.3,-8.6]},
 'apron>sky':{eye:[-2,6,-38],aim:[-2,4,-60]}};
const WPS_DEEP={
 'hangar>apron':[[9.9,4.7,-13],[8.5,4.4,-50]],
 'hangar>sky':[[0,10,-42],[-10,14,-72]]};
const WAYPOINTS={
 'hangar>apron':[[9.9,4.7,-13]],
 'apron>hangar':[[20,5.2,-14]],
 'hangar>street':[[15,3.1,-11],[24,3.3,-23]],
 'street>hangar':[[24,3.3,-23],[15,3.1,-11]],
 'hangar>sky':[[0,10,-42],[-10,14,-72]],
 'apron>sky':[[0,8,-40],[-9,13,-66]]};
const off=scene=>ZONES[ZONE_OF[scene]]||[0,0,0];
const toWorld=(p,scene)=>p.map((v,i)=>v+off(scene)[i]);
function corners([a,b]){const p=[];for(let i=0;i<8;i++)p.push(new T.Vector3(...a.map((v,k)=>i&(1<<k)?b[k]:v)));return p;}
// Fit the important complete subject, not every background extra.
function fit(origin,aim,focus,maxScale=2.6,occlude=false){const camera=new T.PerspectiveCamera(42,9/16,.3,260),target=new T.Vector3(...aim),vector=new T.Vector3(...origin).sub(target),points=corners(focus);let scale=1;
 // Portrait coverage: tolerances allow a cinematic crop of long subjects at
 // the frame edges, and the scale is capped so anchors stay inside the zone.
 const pos=s=>camera.position.copy(target).addScaledVector(vector,s).clone();
 const bmin0=focus.reduce((a,c)=>[Math.min(a[0],c[0]),Math.min(a[1],c[1]),Math.min(a[2],c[2])],[1e9,1e9,1e9]);
 const bmax0=focus.reduce((a,c)=>[Math.max(a[0],c[0]),Math.max(a[1],c[1]),Math.max(a[2],c[2])],[-1e9,-1e9,-1e9]);
 const inside0=q=>q[0]>bmin0[0]-1&&q[0]<bmax0[0]+1&&q[1]>bmin0[1]-1&&q[1]<bmax0[1]+1&&q[2]>bmin0[2]-1&&q[2]<bmax0[2]+1;
 for(let i=0;i<130&&scale<maxScale;i++){camera.position.copy(target).addScaledVector(vector,scale);camera.lookAt(target);camera.updateMatrixWorld();camera.updateProjectionMatrix();if(points.every(p=>{const v=p.clone().project(camera);return v.z<1&&Math.abs(v.x)<1.25&&v.y>-.6&&v.y<.95;})&&!inside0(camera.position.toArray())&&(!occlude||!occluded(camera.position.toArray(),aim)))return{eye:camera.position.toArray(),aim:[...aim]};scale*=1.035;}
 // Occlusion bidirectional rescue: when the forward scales are all blocked
 // by set solids, walk scales back toward the subject — the near side of a
 // wall is often the clean view.
 if(occlude){let s2=scale*.985;
  for(let i=0;i<130&&s2>.3;i++,s2*=.985){camera.position.copy(target).addScaledVector(vector,s2);camera.lookAt(target);camera.updateMatrixWorld();camera.updateProjectionMatrix();
   if(points.every(p=>{const v=p.clone().project(camera);return v.z<1&&Math.abs(v.x)<1.25&&v.y>-.6&&v.y<.95;})&&!inside0(camera.position.toArray())&&!occluded(camera.position.toArray(),aim))return{eye:camera.position.toArray(),aim:[...aim]};}}
 // Fallback: never let the eye sit inside (or a hair above) the subject —
 // push it out along the view direction to at least the box surface.
 const bmin=focus.reduce((a,c)=>[Math.min(a[0],c[0]),Math.min(a[1],c[1]),Math.min(a[2],c[2])],[1e9,1e9,1e9]);
 const bmax=focus.reduce((a,c)=>[Math.max(a[0],c[0]),Math.max(a[1],c[1]),Math.max(a[2],c[2])],[-1e9,-1e9,-1e9]);
 let p=pos(scale);
 const inside=q=>q[0]>bmin[0]-1&&q[0]<bmax[0]+1&&q[1]>bmin[1]-1&&q[1]<bmax[1]+1&&q[2]>bmin[2]-1&&q[2]<bmax[2]+1;
 while(inside(p.toArray())&&scale<maxScale){scale*=1.05;p=pos(scale);}
 return{eye:p.toArray(),aim:[...aim]};}
// Framing vocabulary: accent words override the default plan.
const ACCENTS={ignited:'punch',roar:'rise',powerful:'rise',launch:'rise',huge:'reveal',enormous:'reveal',tons:'reveal',squeeze:'push',rush:'push',pump:'push','fast-moving':'push',pulls:'push',sprayed:'push',backward:'truck',forward:'truck',spin:'arc',around:'arc',expand:'arc'};
function hermite3(a,b,ta,tb,dt,u){const u2=u*u,u3=u2*u,h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=3*u2-2*u3,h11=u3-u2;
 return[a[0]+(b[0]-a[0])*h01+dt*(ta[0]*h10+tb[0]*h11),
        a[1]+(b[1]-a[1])*h01+dt*(ta[1]*h10+tb[1]*h11),
        a[2]+(b[2]-a[2])*h01+dt*(ta[2]*h10+tb[2]*h11)];}
// Global C1 chain: tangent magnitudes clamped to BOTH neighboring segment
// speeds AND an absolute cap, so fast zone transfers stay fluid without
// whipping the slow inserts.
function chainTangents(keys,sel){
 const vel=(p,q)=>{const dt=Math.max(1e-4,Math.abs(q.t-p.t));const a=sel(p),b=sel(q);return[(b[0]-a[0])/dt,(b[1]-a[1])/dt,(b[2]-a[2])/dt];};
 const out=[];
 for(let i=0;i<keys.length;i++){
  if(i===0){out.push(vel(keys[0],keys[1]||keys[0]));continue;}
  if(i===keys.length-1){out.push(vel(keys[i-1],keys[i]));continue;}
  const vi=vel(keys[i-1],keys[i]),vo=vel(keys[i],keys[i+1]);
  const li=Math.hypot(...vi)||1,lo=Math.hypot(...vo)||1;
  let dx=vi[0]/li+vo[0]/lo,dy=vi[1]/li+vo[1]/lo,dz=vi[2]/li+vo[2]/lo;
  const l=Math.hypot(dx,dy,dz);
  if(l<.01){out.push(vo);continue;}
  const cap=(keys[i-1].tag||keys[i].tag||keys[i+1].tag)?6:9;
  const m=Math.min(Math.min(li,lo)*.62,cap);
  out.push([dx/l*m,dy/l*m,dz/l*m]);}
 return out;}
// Carrington optical parameter: allocate more time near the subject when a
// segment spans wildly different viewing distances.
function opticalParameter(u,near,far){const ratio=far/near;
 if(Math.max(ratio,1/ratio)<2.2)return u;
 return Math.expm1(Math.log(ratio)*u)/(ratio-1);}
export function compileDirection(shots){
 const runs=[];
 for(const shot of shots){let run=runs.at(-1);if(!run||run.scene!==shot.scene){run={id:runs.length,scene:shot.scene,start:shot.start,end:shot.end,shots:[]};runs.push(run);}run.end=shot.end;run.shots.push(shot);shot.run=run.id;}
 // --- Transfer plan (zones only): which shots become transit and where the
 // arrival lands. Transit shots hold their anchor framing and are skipped in
 // the key chain — the journey itself is their picture.
 const transfers=[];const transit=new Set();
 shots.forEach((s,i)=>{
  const prev=shots[i-1];
  if(!prev)return;
  const pair=ZONE_OF[prev.scene]+'>'+ZONE_OF[s.scene];
  if(ZONE_OF[prev.scene]===ZONE_OF[s.scene]||!EGRESS[pair])return;
  const stayFrom=s.start;let stayTo=s.end;
  for(let j=i;j<shots.length;j++){if(ZONE_OF[shots[j].scene]!==ZONE_OF[s.scene]){stayTo=shots[j].start;break;}stayTo=shots[j].end;}
  const lastRun=stayTo>=shots.at(-1).end-1e-3;
  const wlist=WAYPOINTS[pair]||[],T=prev.end;
  const AOx=[0,0,ZONES.apron[2]];
  // Path length at cruise speed sizes the transit window: the journey is
  // the picture, so the arrival lands on the first shot the camera can
  // honestly reach.
  const cand=[wlist];
  if(WPS_DEEP[pair])cand.push(WPS_DEEP[pair]);
  const dest=BOXES[s.scene].map(c=>toWorld(c,s.scene)).reduce((a,c)=>[a[0]+c[0]/8,a[1]+c[1]/8,a[2]+c[2]/8],[0,0,0]);
  // Predicted egress: the previous shot's framing anchor (track shots chase
  // the airliner, so their eyes ride the plane path).
  const pAO=[0,0,ZONES.apron[2]];
  const prevEnd=(prev.scene==='thrust'||prev.scene==='sky')
   ?(()=>{const q=planeAt(prev.end-.01,runs);const f0=FRAMINGS[prev.scene][prev.variant%FRAMINGS[prev.scene].length];
     return[q[0]+pAO[0]+f0[0][0]-f0[1][0],q[1]+pAO[1]+f0[0][1]-f0[1][1],q[2]+pAO[2]+f0[0][2]-f0[1][2]];})()
   :toWorld(FRAMINGS[prev.scene][prev.variant%FRAMINGS[prev.scene].length][0],prev.scene);
  const pl=ws=>{if(!ws.length)return Math.hypot(dest[0]-prevEnd[0],dest[1]-prevEnd[1],dest[2]-prevEnd[2]);
   let L=Math.hypot(prevEnd[0]-ws[0][0],prevEnd[1]-ws[0][1],prevEnd[2]-ws[0][2]);
   for(let m2=0;m2<ws.length;m2++){const a=ws[m2],b2=ws[m2+1]||dest;L+=Math.hypot(b2[0]-a[0],b2[1]-a[1],b2[2]-a[2]);}
   return L;};
  let best=1e9,w2=cand[0];
  for(const ws of cand){const L=pl(ws);if(L<best){best=L;w2=ws;}}
  const pathL=best;
  const budget=lastRun?(stayTo-stayFrom):Math.min(stayTo-stayFrom,Math.max(.9,pathL/9+.9));
  let k=i,cum=0;
  while(k<shots.length&&cum<budget){cum+=shots[k].end-shots[k].start;k++;}
  const arrival=shots[Math.min(k,shots.length)-1];
  // Transit shots: the journey itself is their picture.
  for(let m=i;m<k-1;m++)transit.add(m);
  const arrEye=toWorld(FRAMINGS[arrival.scene][arrival.variant%FRAMINGS[arrival.scene].length][0],arrival.scene);
  // Arc-length-proportional waypoint times: each leg gets time in proportion
  // to its length, so no leg is left to sprint.
  const legs=[Math.hypot(prevEnd[0]-w2[0][0],prevEnd[1]-w2[0][1],prevEnd[2]-w2[0][2])];
  for(let m2=0;m2<w2.length;m2++){const a=w2[m2],b2=w2[m2+1]||arrEye;legs.push(Math.hypot(b2[0]-a[0],b2[1]-a[1],b2[2]-a[2]));}
  const cumL=[0];for(const L of legs)cumL.push(cumL.at(-1)+L);
  const totalL=cumL.at(-1)||1;
  // For tracking zones (thrust/sky) the arrival attention is the airliner.
  const destAim=(arrival.scene==='thrust'||arrival.scene==='sky')
   ?(()=>{const q=planeAt(arrival.start+.8,runs);return[q[0]+AOx[0],q[1]+AOx[1],q[2]+AOx[2]];})()
   :toWorld(FRAMINGS[arrival.scene][arrival.variant%FRAMINGS[arrival.scene].length][1],arrival.scene);
  const arrivalAt=Math.min(arrival.end-.3,Math.max(arrival.start,T+pathL/9));
  const W=Math.max(.4,arrivalAt-T);
  transfers.push({firstIdx:i,arrivalIdx:k-1,T,pair,egress:EGRESS[pair],arrivalStart:arrival.start,arrivalEnd:arrival.end,arrivalAt,W,
   wps:w2.map((w,m2)=>{
    // Attention-first: waypoint aims hold on the destination subject, so the
    // look turns once early and the eye then flies around a steady aim —
    // the arm never collapses.
    return{t:T+(arrivalAt-T)*(cumL[m2+1]/totalL),eye:[...w],tag:1,
     aim:[destAim[0],destAim[1],destAim[2]]};})});
 });
 // --- Framing pass: run-anchored drift. Each run fits ONE anchor framing and
 // later shots drift continuously from it (moves relative to the current eye,
 // aim steady on the subject). Thrust/sky runs track the airliner's path.
 let flip=1;
 shots.forEach((shot,si)=>{
  const prev=shots[si-1],sameRun=prev&&prev.run===shot.run&&!transit.has(si)&&!transit.has(si-1);
  const tr=transfers.find(x=>si>=x.firstIdx&&si<=x.arrivalIdx);
  const track=shot.scene==='thrust'||shot.scene==='sky';
  let[eye,aim]=FRAMINGS[shot.scene][shot.variant%FRAMINGS[shot.scene].length];
  // Airport arrivals face their exit door: both apron doors sit east of the
  // gate, so an arrival that will leave through one lands on the east side.
  if(shot.scene==='airport'&&tr&&si===tr.arrivalIdx&&transfers.some(x=>x.firstIdx===si+1))[eye,aim]=FRAMINGS.airport[0];
  const AO=[0,0,ZONES.apron[2]];
  const pmW=t2=>{const q=planeAt(t2,runs);return[q[0]+AO[0],q[1]+AO[1],q[2]+AO[2]];};
  const boxW=track?(()=>{const p0=pmW(Math.max(0,shot.start-.05)),p1=pmW(Math.min(87.0158,shot.end+.05)),m=[[4.5,2.2,4.5],[4.5,2.2,4.5]];return[[Math.min(p0[0],p1[0])-m[0][0],Math.min(p0[1],p1[1])-m[0][1],Math.min(p0[2],p1[2])-m[0][2]],[Math.max(p0[0],p1[0])+m[1][0],Math.max(p0[1],p1[1])+m[1][1],Math.max(p0[2],p1[2])+m[1][2]]];})():BOXES[shot.scene].map(c=>toWorld(c,shot.scene));
  const k=Math.max(.55,Math.min(1.1,shot.end-shot.start));
  // Arrival shots keep one tight scale across their whole drift, so the
  // landing anchor and the drift end agree.
  const fitCap=(tr&&si===tr.arrivalIdx)?1.5:(shot.scene==='airport'?1.5:2.6);
  let start,end,move;
  if(track){
   const mid=(shot.start+shot.end)/2;
   const pm=pmW(mid);
   // Runway pursuit: the camera flies ahead of the airliner with a lead that
   // grows with its progress, so the takeoff opens near the hangar door and
   // every track eye stays reachable from the previous leg.
   const tr3=transfers.find(x=>x.arrivalIdx===si);
   const thr=tr3&&tr3.firstIdx>=0&&shots[tr3.firstIdx]&&shots[tr3.firstIdx].scene==='thrust'?tr3:null;
   const thrStart=thr?thr.T:(runs.find(r2=>r2.scene==='thrust')||{start:72.93}).start;
   const thrLen=Math.max(1e-3,(runs.find(r2=>r2.scene==='thrust')||{end:79.41,end2:0}).end-thrStart);
   const du2=Math.max(0,Math.min(1,(mid-thrStart)/thrLen));
   const base=FRAMINGS[shot.scene][shot.variant%FRAMINGS[shot.scene].length];
   const off2=shot.scene==='thrust'?[10,.6,-6-12*du2]:[base[0][0]-base[1][0],base[0][1]-base[1][1],base[0][2]-base[1][2]];
   const anchorEye=pm.map((v,j2)=>v+off2[j2]);
   start=sameRun?{eye:[...prev.camera.end.eye],aim:pmW(Math.max(0,prev.end-.01))}:fit(anchorEye,pm,boxW,track&&si===0?1.6:(tr&&si===tr.arrivalIdx?1.5:1.6));
   const rel=start.eye.map((v,j2)=>v-start.aim[j2]);
   const pEnd=pmW(Math.min(87.0158,shot.end+.02));
   end=fit(pEnd.map((v,j2)=>v+rel[j2]),pEnd,boxW);
   move='track';
  }else if(transit.has(si)){
   const aimW=toWorld(aim,shot.scene);
   start=fit(toWorld(eye,shot.scene),aimW,boxW);
   end={eye:[...start.eye],aim:[...start.aim]};move='hold';
  }else{
   const aimW=toWorld(aim,shot.scene);
   if(!sameRun&&!prev){
    start=fit(toWorld(eye,shot.scene),aimW,boxW);
    runs[shot.run].anchor={eye:[...start.eye],aim:[...start.aim]};
    move=ACCENTS[shot.trigger]||'push';
   }else if(!sameRun&&prev&&!(tr&&si===tr.arrivalIdx)){
    // New run (ordinary scene change): glide from the previous end toward
    // the run's framing anchor at cruise speed (partial glide — the run
    // closes the distance), so a fresh anchor can never teleport.
    const anchor=fit(toWorld(eye,shot.scene),aimW,boxW);
    runs[shot.run].anchor={eye:[...anchor.eye],aim:[...anchor.aim]};
    start={eye:[...prev.camera.end.eye],aim:[...prev.camera.end.aim]};
    const dt0=Math.max(.3,shot.end-shot.start);
    const dE=anchor.eye.map((v,j2)=>v-start.eye[j2]),dA=anchor.aim.map((v,j2)=>v-start.aim[j2]);
    const lE=Math.hypot(...dE)||1,lA=Math.hypot(...dA)||1;
    const pullE=Math.min(1,8.5*dt0/lE),pullA=Math.min(1,14*dt0/lA);
    const pEye=start.eye.map((v,j2)=>v+dE[j2]*pullE),pAim=start.aim.map((v,j2)=>v+dA[j2]*pullA);
    end=fit(pEye,pAim,boxW,fitCap);
    move=ACCENTS[shot.trigger]||'push';
   }else if(tr&&si===tr.arrivalIdx){
    // Transfer arrival: land on a tight fresh anchor.
    start=fit(toWorld(eye,shot.scene),aimW,boxW,1.4,true);
    runs[shot.run].anchor={eye:[...start.eye],aim:[...start.aim]};
    const nextTr=transfers.find(x=>x.firstIdx===si+1);
    if(nextTr){
     const tgt=nextTr.wps.length?nextTr.wps[0].eye:EGRESS[nextTr.pair].eye;
     const dt0=Math.max(.3,shot.end-shot.start);
     const dE=[tgt[0]-start.eye[0],tgt[1]-start.eye[1],tgt[2]-start.eye[2]];
     const lE=Math.hypot(...dE)||1;
     const pull=Math.min(1,7*dt0/lE);
     end=fit(start.eye.map((v,j2)=>v+dE[j2]*pull),start.aim,boxW,1.5,true);
     move='preExit';
    }else{
     const target2=new T.Vector3(...start.aim),raw2=new T.Vector3(...start.eye);
     const dir2=raw2.clone().sub(target2),dist2=dir2.length();
     raw2.addScaledVector(dir2.normalize(),-dist2*.16*k);
     end=fit(raw2.toArray(),start.aim,boxW,1.5);
     move='push';
    }
   }else{
    start={eye:[...prev.camera.end.eye],aim:[...prev.camera.end.aim]};
    const nextTr=transfers.find(x=>x.firstIdx===si+1);
    if(nextTr){
     // Pre-exit: this shot walks the camera toward the door corridor so the
     // post-boundary journey stays short and slow.
     const tgt=nextTr.wps.length?nextTr.wps[0].eye:EGRESS[nextTr.pair].eye;
     const dt0=Math.max(.3,shot.end-shot.start);
     const dE=[tgt[0]-start.eye[0],tgt[1]-start.eye[1],tgt[2]-start.eye[2]];
     const lE=Math.hypot(...dE)||1;
     const pull=Math.min(1,7*dt0/lE);
     const pEye=start.eye.map((v,j2)=>v+dE[j2]*pull);
     end=fit(pEye,start.aim,boxW,fitCap,true);
     move='preExit';
    }else{
     move=ACCENTS[shot.trigger]||['arc','rise','truck','pull'][(shot.run+si)%4];
    }
    const anc=runs[shot.run].anchor;
    if(anc&&move!=='preExit'){
     // Accent drifts swing around the run anchor (bounded), never walk.
     const target3=new T.Vector3(...anc.aim),base=new T.Vector3(...anc.eye);
     const dir3=base.clone().sub(target3),dist3=dir3.length();
     const fwd3=dir3.clone().normalize(),lat3=new T.Vector3(-fwd3.z,0,fwd3.x).normalize();
     const raw3=base.clone();
     if(move==='push')raw3.addScaledVector(fwd3,-dist3*.16*k);
     else if(move==='pull')raw3.addScaledVector(fwd3,dist3*.12*k);
     else if(move==='reveal'){raw3.addScaledVector(fwd3,dist3*.18*k);raw3.y+=dist3*.07*k;}
     else if(move==='rise')raw3.y+=dist3*.10*k;
     else if(move==='punch')raw3.addScaledVector(fwd3,-dist3*.22*k);
     else if(move==='truck'){raw3.addScaledVector(lat3,flip*dist3*.14*k);flip=-flip;}
     else if(move==='arc'){const th=flip*.16*k;flip=-flip;raw3.sub(target3).applyAxisAngle(new T.Vector3(0,1,0),th).add(target3);}
     end=fit(raw3.toArray(),anc.aim,boxW,fitCap);
    }
   }
   const target=new T.Vector3(...start.aim),raw=new T.Vector3(...start.eye);
   const dir=raw.clone().sub(target),dist=dir.length();
   const fwd=dir.clone().normalize(),lat=new T.Vector3(-fwd.z,0,fwd.x).normalize();
   if(move==='push')raw.addScaledVector(fwd,-dist*.16*k);
   else if(move==='pull')raw.addScaledVector(fwd,dist*.12*k);
   else if(move==='reveal'){raw.addScaledVector(fwd,dist*.18*k);raw.y+=dist*.07*k;}
   else if(move==='rise')raw.y+=dist*.10*k;
   else if(move==='punch')raw.addScaledVector(fwd,-dist*.22*k);
   else if(move==='truck'){raw.addScaledVector(lat,flip*dist*.14*k);flip=-flip;}
   else if(move==='arc'){const th=flip*.16*k;flip=-flip;raw.sub(target).applyAxisAngle(new T.Vector3(0,1,0),th).add(target);}
   end=fit(raw.toArray(),start.aim,boxW,fitCap);
  }
  shot.camera={start,end,move,swaySeed:(shot.run*13+si*7)%17};
 });
 // --- Phase C: exact waypoint timing from the ACTUAL camera eyes. The plan
 // predicted them; now the framings exist, so every leg is timed by its true
 // arc length and the arrival lands when the camera can honestly reach it.
 for(const tr2 of transfers){
  const prevShot=shots[tr2.firstIdx-1];
  const arrShot=shots[tr2.arrivalIdx];
  const pe=prevShot.camera.end.eye;
  const w1=tr2.wps.length?tr2.wps[0].eye:tr2.egress.eye;
  const dv=[w1[0]-pe[0],w1[1]-pe[1],w1[2]-pe[2]];
  const dl=Math.hypot(...dv)||1,lead=Math.min(6,dl*.3);
  const eg=[pe[0]+dv[0]/dl*lead,pe[1]+dv[1]/dl*lead,pe[2]+dv[2]/dl*lead];
  tr2.egressActual=eg;
  const arrEye=arrShot.camera.start.eye;
  // Leg clearance: an interpolated approach that passes within ~7u of the
  // attention point flips the view bearing. Bend any leg that comes close
  // around the attention point with an extra waypoint.
  const AOx2=[0,0,ZONES.apron[2]];
  const dest=(arrShot.scene==='thrust'||arrShot.scene==='sky')
   ?(()=>{const q=planeAt(arrShot.start+.8,runs);return[q[0]+AOx2[0],q[1]+AOx2[1],q[2]+AOx2[2]];})()
   :toWorld(FRAMINGS[arrShot.scene][arrShot.variant%FRAMINGS[arrShot.scene].length][1],arrShot.scene);
  const pts=[eg,...tr2.wps.map(w=>w.eye),arrEye];
  const bent=[];
  for(let m3=0;m3<pts.length-1;m3++){
   const A=pts[m3],B=pts[m3+1];bent.push(A);
   const dv=[B[0]-A[0],B[1]-A[1],B[2]-A[2]];const dl2=Math.hypot(...dv)||1;
   const wv=[dest[0]-A[0],dest[1]-A[1],dest[2]-A[2]];
   const u=Math.max(.15,Math.min(.85,(wv[0]*dv[0]+wv[1]*dv[1]+wv[2]*dv[2])/(dl2*dl2)));
   const c=[A[0]+dv[0]*u,A[1]+dv[1]*u,A[2]+dv[2]*u];
   const dw=Math.hypot(c[0]-dest[0],c[1]-dest[1],c[2]-dest[2]);
   if(dw<7){const s3=7.5/(dw||1e-3);
    bent.push([dest[0]+(c[0]-dest[0])*s3,dest[1]+(c[1]-dest[1])*s3,dest[2]+(c[2]-dest[2])*s3]);}
  }
  tr2.wps=bent.slice(1).map((eye,i2)=>({t:0,eye,aim:[...dest],tag:1}));
  const legs=[];
  for(let m2=0;m2<bent.length-1;m2++){const a=bent[m2],b2=bent[m2+1];
   legs.push(Math.hypot(b2[0]-a[0],b2[1]-a[1],b2[2]-a[2]));}
  const cumL=[0];for(const L of legs)cumL.push(cumL.at(-1)+L);
  const totalL=cumL.at(-1)||1;
  tr2.arrivalAt=Math.min(arrShot.end-.3,Math.max(arrShot.start,tr2.T+totalL/9));
  // Chase transfers (thrust/sky arrivals): the runway pursuit. The journey
  // hands off to the first non-suppressed track shot — its own keys carry the
  // camera the rest of the way — so the window closes there, not at the
  // arrival, and the legs never collide with the resuming track keys.
  const chase=arrShot.scene==='thrust'||arrShot.scene==='sky';
  let win=tr2.arrivalAt-tr2.T;
  if(chase){const ft=shots.findIndex((s2,idx2)=>idx2>tr2.firstIdx&&idx2<=tr2.arrivalIdx&&s2.camera.move==='track'&&!transit.has(idx2));
   if(ft>tr2.firstIdx)win=Math.max(1,shots[ft].start-tr2.T);}
  tr2.wps.forEach((w,m2)=>{const f0=cumL[m2+1]/totalL;
   w.t=tr2.T+win*f0;
   if(chase){const q=planeAt(w.t,runs);
    // The look point must stay down-range of the pursuit eye, or the eye
    // overtakes it and the view bearing flips: lead at least 8u past the eye.
    const lead=Math.max(18,(w.eye[2]-q[2])+8);
    w.aim=[q[0],q[1],q[2]-lead];}});
 }
 // --- ONE global continuous journey: boundaries weld by sharing keys; zone
 // changes get an egress key at the boundary and waypoint keys spread over a
 // transfer window spanning several shots. The arrival lands on its anchor
 // and then drifts.
 const gkeys=[];let first=true;
 shots.forEach((s,i)=>{
  const tr=transfers.find(x=>i>=x.firstIdx&&i<=x.arrivalIdx);
  const next=shots[i+1];
  const startsTransfer=next&&ZONE_OF[s.scene]!==ZONE_OF[next.scene]&&EGRESS[ZONE_OF[s.scene]+'>'+ZONE_OF[next.scene]];
  if(first){gkeys.push({t:s.start,eye:[...s.camera.start.eye],aim:[...s.camera.start.aim]});first=false;}
  else if(!tr&&s.start-gkeys.at(-1).t>.35)
   gkeys.push({t:s.start,eye:[...s.camera.start.eye],aim:[...s.camera.start.aim]});
  if(tr&&i===tr.firstIdx)tr.wps.forEach(w=>gkeys.push(w));
  if(tr&&i===tr.arrivalIdx){
   const at=Math.max(tr.arrivalAt,s.start);
   const fromEnd=at>=s.end-.05;
   gkeys.push({t:at,eye:[...(fromEnd?s.camera.end.eye:s.camera.start.eye)],
                     aim:[...(fromEnd?s.camera.end.aim:s.camera.start.aim)]});
  }
  if(startsTransfer&&transfers.some(x=>x.firstIdx===i+1)){
   const tr3=transfers.find(x=>x.firstIdx===i+1);
   gkeys.push({t:s.end,tag:1,eye:[...(tr3.egressActual||tr3.egress.eye)],
    aim:[...(tr3.wps.length?tr3.wps[0].eye:s.camera.end.aim)]});
  }
  else if(!tr||i===tr.arrivalIdx)
   gkeys.push({t:s.end,eye:[...s.camera.end.eye],aim:[...s.camera.end.aim]});
 });
 gkeys.sort((a,b)=>a.t-b.t);
 const ded=[gkeys[0]];
 for(const k of gkeys.slice(1)){if(k.t-ded.at(-1).t<.02){if(k.t>ded.at(-1).t)ded[ded.length-1]=k;}else ded.push(k);}
 // Pre-turn: the look begins turning toward the transfer destination across
 // the shots BEFORE the boundary, rewriting their aims at a bounded bearing
 // rate, so no boundary ever snaps the view direction.
 const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const bearingOf=k=>{const dx=k.eye[0]-k.aim[0],dy=k.eye[1]-k.aim[1],dz=k.eye[2]-k.aim[2];return[Math.atan2(dx,dz),Math.asin(Math.max(-1,Math.min(1,dy/(Math.hypot(dx,dy,dz)||1))))];};
 const aimAt=(k,yaw,pitch,r2)=>{const l=r2;return[k.eye[0]+Math.cos(pitch)*Math.sin(yaw)*l,k.eye[1]+Math.sin(pitch)*l,k.eye[2]+Math.cos(pitch)*Math.cos(yaw)*l];};
 let prevBoundary=-1;
 for(const tr2 of transfers){
  const T=tr2.T;
  const ei=ded.findIndex(k=>Math.abs(k.t-T)<.03);
  if(ei<1)continue;
  const destAim=tr2.wps.length?tr2.wps[0].aim:ded[ei].aim;
  // Turn window: long enough that the bearing rate stays under ~.42 rad/s.
  const b0=bearingOf(ded[ei]);
  const v1=[destAim[0]-ded[ei].eye[0],destAim[1]-ded[ei].eye[1],destAim[2]-ded[ei].eye[2]];
  const r1=Math.hypot(...v1)||8;
  const b1=[Math.atan2(v1[0],v1[2]),Math.asin(Math.max(-1,Math.min(1,v1[1]/r1)))];
  const dy=Math.abs(wrapA(b1[0]-b0[0]))+Math.abs(b1[1]-b0[1]);
  if(dy<.25)continue;
  const need=Math.min(3.6,dy/.42);
  let j0=ei;
  while(j0>0&&T-ded[j0-1].t<need&&T-ded[j0-1].t>1e-3&&ded[j0-1].t>prevBoundary)j0--;
  if(ei===j0){prevBoundary=tr2.arrivalAt;continue;}
  prevBoundary=Math.max(prevBoundary,ded[j0].t);
  const t0=ded[j0].t;
  for(let j=j0+1;j<=ei;j++){
   const k=ded[j];
   const f=Math.min(1,(k.t-t0)/Math.max(.2,T-t0));
   const v0=[k.aim[0]-k.eye[0],k.aim[1]-k.eye[1],k.aim[2]-k.eye[2]];
   const r=Math.hypot(...v0)||8;
   const ba=[Math.atan2(v0[0],v0[2]),Math.asin(Math.max(-1,Math.min(1,v0[1]/r)))];
   const vb=[destAim[0]-k.eye[0],destAim[1]-k.eye[1],destAim[2]-k.eye[2]];
   const rb=Math.hypot(...vb)||8;
   const bb=[Math.atan2(vb[0],vb[2]),Math.asin(Math.max(-1,Math.min(1,vb[1]/rb)))];
   const yaw=ba[0]+wrapA(bb[0]-ba[0])*f,pitch=ba[1]+(bb[1]-ba[1])*f;
   k.aim=aimAt(k,yaw,pitch,r);
  }
  prevBoundary=Math.max(prevBoundary,tr2.arrivalAt);
 }
 // Subdivide any segment that moves too fast: guarantees the whole journey
 // stays under cruise speed, so no transfer can whip the frame.
 const out=[];
 for(let i2=0;i2<ded.length-1;i2++){
  const a=ded[i2],b=ded[i2+1],dt2=Math.max(1e-4,b.t-a.t);
  const te2=Math.hypot(b.eye[0]-a.eye[0],b.eye[1]-a.eye[1],b.eye[2]-a.eye[2]);
  const ta2=Math.hypot(b.aim[0]-a.aim[0],b.aim[1]-a.aim[1],b.aim[2]-a.aim[2]);
  const n=Math.min(240,Math.ceil(Math.max(te2/(6.5*dt2),ta2/(6.5*dt2),1)));
  const ease=!!a.tag&&!b.tag;
  out.push(a);
  for(let j=1;j<n;j++){const q=j/n;
   const s2=ease?1-Math.pow(1-q,1.3):q;
   out.push({t:a.t+dt2*q,tag:1,
    eye:[a.eye[0]+(b.eye[0]-a.eye[0])*s2,a.eye[1]+(b.eye[1]-a.eye[1])*s2,a.eye[2]+(b.eye[2]-a.eye[2])*s2],
    aim:[a.aim[0]+(b.aim[0]-a.aim[0])*s2,a.aim[1]+(b.aim[1]-a.aim[1])*s2,a.aim[2]+(b.aim[2]-a.aim[2])*s2]});}
 }
 out.push(ded.at(-1));
 // Angular-rate relaxation: wherever the view bearing turns faster than
 // ~0.45 rad/s (the whip guardrail at 24 fps is .025 rad/frame), split the
 // segment and reflow. Two sweeps converge; this bounds the look-rate no
 // matter how far apart the zone anchors are.
 const bearing=k=>{const dx=k.eye[0]-k.aim[0],dy=k.eye[1]-k.aim[1],dz=k.eye[2]-k.aim[2];const l=Math.hypot(dx,dy,dz)||1;return[Math.atan2(dx,dz),Math.asin(dy/l),l];};
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 let guard=0;
 for(let sweep=0;sweep<6;sweep++){
  let changed=false;
  const src=out.slice();out.length=0;
  for(let i2=0;i2<src.length-1;i2++){
   const a=src[i2],b=src[i2+1];out.push(a);
   const dt2=Math.max(1e-4,b.t-a.t);
   const ba=bearing(a),bb=bearing(b);
   const rate=Math.max(Math.abs(wrap(bb[0]-ba[0])),Math.abs(bb[1]-ba[1]))/dt2;
   if(rate>.2&&guard<900&&dt2>.03){
    const mid={t:(a.t+b.t)/2,tag:1,
     eye:[(a.eye[0]+b.eye[0])/2,(a.eye[1]+b.eye[1])/2,(a.eye[2]+b.eye[2])/2],
     aim:[(a.aim[0]+b.aim[0])/2,(a.aim[1]+b.aim[1])/2,(a.aim[2]+b.aim[2])/2]};
    out.push(mid);changed=true;guard++;
   }
  }
  out.push(src.at(-1));
  if(!changed)break;
 }
 const te=chainTangents(out,k=>k.eye),ta=chainTangents(out,k=>k.aim);
 GLOBAL={keys:out,te,ta,runs};
 return runs;}
let GLOBAL=null;
export function globalKeys(){return GLOBAL;}
export function cameraPose(shot,t,_presets,runs){
 const G=GLOBAL,ks=G.keys;
 let i=0;while(i<ks.length-2&&t>=ks[i+1].t)i++;
 const a=ks[i],b=ks[i+1],dt=Math.max(1e-4,b.t-a.t),clock=clamp((t-a.t)/dt);
 const da=Math.hypot(a.eye[0]-a.aim[0],a.eye[1]-a.aim[1],a.eye[2]-a.aim[2]);
 const db=Math.hypot(b.eye[0]-b.aim[0],b.eye[1]-b.aim[1],b.eye[2]-b.aim[2]);
 const travel=Math.hypot(b.eye[0]-a.eye[0],b.eye[1]-a.eye[1],b.eye[2]-a.eye[2]);
 let eye,aim;
 // Any segment that actually TRAVELS (transfers) uses the spherical/log
 // branch: the eye keeps a bearing and distance from the flowing aim, so
 // the two paths can never cross and the look direction never flips.
 if(da>4&&db>4&&(travel>5||Math.max(da/db,db/da)>=2.2)&&Number.isFinite(Math.log(db/da))){
  aim=hermite3(a.aim,b.aim,G.ta[i],G.ta[i+1],dt,smooth(clock));
  const d0=new T.Vector3(...a.eye).sub(new T.Vector3(...a.aim)).normalize();
  const d1=new T.Vector3(...b.eye).sub(new T.Vector3(...b.aim)).normalize();
  const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
  const yaw0=Math.atan2(d0.x,d0.z),yaw1=Math.atan2(d1.x,d1.z);
  const yaw=yaw0+wrap(yaw1-yaw0)*smooth(clock);
  const pitch=Math.asin(d0.y)*(1-smooth(clock))+Math.asin(d1.y)*smooth(clock);
  const dir=new T.Vector3(Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw));
  const d=da*Math.exp(Math.log(db/da)*clock);
  eye=new T.Vector3(...aim).addScaledVector(dir,d).toArray();
 }else{
  // Transfer chain segments run near-linearly (tangents damped): short
  // dense keys keep the flight smooth without Hermite overshoot whipping
  // the view bearing between keys.
  const lin=!!(a.tag||b.tag),k2=lin?.25:1;
  const u2=lin?clock:smooth(clock);
  eye=hermite3(a.eye,b.eye,G.te[i].map(v=>v*k2),G.te[i+1].map(v=>v*k2),dt,u2);
  aim=hermite3(a.aim,b.aim,G.ta[i].map(v=>v*k2),G.ta[i+1].map(v=>v*k2),dt,u2);
 }
 const c=shot.camera;
 // Sway is a pure function of GLOBAL time: any per-shot seed would jump at
 // the seam between shots and read as a micro-cut.
 const sway=(Math.sin(t*.7)+Math.sin(t*1.13))*.022;
 eye=eye.map((v,j)=>v+(j===1?sway*.6:sway));
 // Look-at singularities: the aim never comes within 2 units of the eye,
 // so the view direction can never flip through zero.
 const ax=aim[0]-eye[0],ay=aim[1]-eye[1],az=aim[2]-eye[2];
 const ad=Math.hypot(ax,ay,az);
 if(ad<3){const s2=3/(ad||1e-3);aim=[eye[0]+ax*s2,eye[1]+ay*s2,eye[2]+az*s2];}
 // Level horizon guaranteed: up stays (0,1,0), no roll — all energy is
 // positional camera motion.
 return{eye,aim,u:clamp((t-shot.start)/(shot.end-shot.start)),run:shot.run,focus:runs[shot.run]?runs[shot.run].focus:null,roll:0,move:c.move};}
