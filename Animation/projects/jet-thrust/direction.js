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
 intake:[[[3.5,7.2,13],[-3.8,3.3,0]],[[-10.8,7,9],[-5.4,3.1,.2]],[[-9.5,7.4,9],[-5.9,3.2,0]]],
 compressor:[[[4.8,3.5,7.6],[-1.4,3,.05]],[[-2.8,5.4,7.2],[-1.6,3.05,0]],[[2.2,3.8,4.8],[.4,3.02,.12]]],
 combustor:[[[4.8,4.1,5.8],[2.05,3,.15]],[[1.3,2.7,5.6],[2.15,3.05,.1]],[[5.4,6.4,6.2],[2,3.15,0]]],
 turbine:[[[9.2,4.4,8.2],[4.35,3,.1]],[[10,3.3,4.8],[4.1,3.05,0]],[[1.8,5.2,9.5],[4.5,3.1,0]]],
 newton:[[[7.5,3.2,11],[-.6,1.15,0]],[[-5,3.6,9.5],[-.8,1.05,0]],[[1.5,2.2,7.5],[-1.4,1,0]]],
 bypass:[[[9.8,6.8,11.5],[.9,3.55,.6]],[[4.6,5.2,7.8],[1.5,3.5,.5]],[[-3.2,6.2,10.8],[-1.6,3.5,.3]]],
 thrust:[[[10,3.6,-18],[0,3,0]],[[8,5,-12],[0,3.2,0]],[[11,4,-22],[0,3.4,0]]],
 sky:[[[8,5.2,-16],[0,4,0]],[[-7,6.2,-14],[0,4.2,0]],[[4,7.2,-21],[0,4.4,0]]]};
const BOXES={
 airport:[[-6.5,.3,-3],[2.5,6.5,6]],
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
 [[6,-.2,-39.25],[46,12,-38.75]],[[43,-.2,-47],[53,14,-41]],[[-.5,-.2,-45.5],[8.5,12,-40.5]],
 [[3.5,4.2,1.5],[9.6,5.6,3.0]],[[8.3,3.8,1.3],[10.5,6.0,3.4]]];
// Props (flow arrows) constrain eye placement but must never clamp the LOOK:
// the engine is a legitimate subject and rays past the arrows are real views.
const N_PROP=2;
// Segment vs AABB (slab test): does the view ray hit a solid before the subject?
function segAABB(p,q,[mn,mx]){
 let t0=0,t1=1;
 for(let i=0;i<3;i++){const d=q[i]-p[i];
  if(Math.abs(d)<1e-9){if(p[i]<mn[i]||p[i]>mx[i])return false;continue;}
  let a=(mn[i]-p[i])/d,b=(mx[i]-p[i])/d;if(a>b)[a,b]=[b,a];
  t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return false;}
 return t1>0&&t0<1;}
const occluded=(eye,aim)=>COLLIDERS.some(c=>segAABB(eye,aim,c));
const BACK_WALL=[[[-17,-.2,-9.3],[7.3,14,-8.7]],[[12.3,-.2,-9.3],[17,14,-8.7]]];
function routeAim(eye,target){
 const inH=eye[0]>-17.5&&eye[0]<17.5&&eye[2]>-10&&eye[2]<11&&eye[1]<14;
 if(!inH)return target;
 const hits=BACK_WALL.some(c=>segAABB(eye,target,c));
 if(!hits)return target;
 // Aim THROUGH the doorway: 12u past it along the door->target direction.
 const door=[9.8,3.4,-9.3];
 const dv7=[target[0]-door[0],target[1]-door[1],target[2]-door[2]];
 const l7=Math.hypot(...dv7)||1;
 const bentAim=[door[0]+dv7[0]/l7*12,door[1]+dv7[1]/l7*12,door[2]+dv7[2]/l7*12];
 // The bend itself can still pierce the wall when the eye sits far off the
 // door axis — then the dense look-clamp would park the aim ON the wall
 // (slab-fill frames). Fall back to aiming INTO the doorway: the opening
 // between the wall pieces is not a collider, so the view stays clean and
 // the eye crosses it next anyway.
 // Candidate ladder: each look picks the FIRST ray clean of every
 // structural solid (back-wall pieces, terminal base + roof band). The
 // door-axis points serve interior eyes; the raised east-edge point clears
 // the terminal roof for runway-bound looks; the doorway mouth is the last
 // resort — the opening is never a collider.
 const term=[COLLIDERS[7],COLLIDERS[8]];
 const cands=[bentAim,[9.8,3.4,-13],[9.8,3.6,-9.2],[9.9,6.4,-32],[11.5,6.6,-28]];
 for(const c of cands){
  if(!BACK_WALL.some(cc=>segAABB(eye,c,cc))&&!term.some(cc=>segAABB(eye,c,cc)))return c;}
 return cands.at(-1);}
function segHitT(p,q,[mn,mx]){let t0=0;
 for(let i=0;i<3;i++){const d=q[i]-p[i];
  if(Math.abs(d)<1e-9){if(p[i]<mn[i]||p[i]>mx[i])return null;continue;}
  let a=(mn[i]-p[i])/d,b=(mx[i]-p[i])/d;if(a>b)[a,b]=[b,a];
  t0=Math.max(t0,a);}
 return t0<=1?t0:null;}
// Egress framings and door waypoints: transfers between zones fly through
// the real openings of the connected world — never through a cut.
const EGRESS={
 'hangar>apron':{eye:[7.6,3.8,5.6],aim:[0,3,-30]},
 // Gate staging sits in the OPEN SLOT east of the terminal (x 11..12.3):
 // an approach to [9.8,-31] would cut through the terminal's east corner.
 'apron>hangar':{eye:[11.5,4.8,-31],aim:[9.9,4.3,-9]},
 'hangar>street':{eye:[15.5,3,1.5],aim:[18,3.2,-4]},
 'street>hangar':{eye:[30,3.2,-26],aim:[18,3.2,-6]},
 'hangar>sky':{eye:[7.6,3.8,5.6],aim:[9.9,4.3,-8.6]},
 'apron>sky':{eye:[-2,6,-38],aim:[-2,4,-60]}};
const WPS_ROOF={
 'hangar>apron':[[-6,16.5,-26],[-10,15,-48]]};
const WPS_DEEP={
 'hangar>apron':[[4.5,6.5,-1],[9.9,4.7,-13],[-6,8.5,-50]],
 'apron>hangar':[[0,6,-30],[9.8,5,-11],[6,5.4,-2]],
 'hangar>sky':[[0,10,-42],[-10,14,-72]]};
const WAYPOINTS={
 'hangar>apron':[[4.5,6.5,-1],[9.9,4.7,-13]],
 'apron>hangar':[[9.8,5,-11],[6,5.4,-2]],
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
  const pAO=[0,0,ZONES.apron[2]];
  // Path length at cruise speed sizes the transit window: the journey is
  // the picture, so the arrival lands on the first shot the camera can
  // honestly reach.
  // A high departure (combustor-level) climbs over the roof instead of
  // diving through the interior; low departures pick door-first vs deep by
  // predicted journey length.
  const prevEnd0=(prev.scene==='thrust'||prev.scene==='sky')
   ?(()=>{const q=planeAt(prev.end-.01,runs);const f0=FRAMINGS[prev.scene][prev.variant%FRAMINGS[prev.scene].length];
     return[q[0]+pAO[0]+f0[0][0]-f0[1][0],q[1]+pAO[1]+f0[0][1]-f0[1][1],q[2]+pAO[2]+f0[0][2]-f0[1][2]];})()
   :toWorld(FRAMINGS[prev.scene][prev.variant%FRAMINGS[prev.scene].length][0],prev.scene);
  const cand=(prevEnd0[1]>13&&WPS_ROOF[pair])?[WPS_ROOF[pair]]:[wlist];
  if(prevEnd0[1]<=13&&WPS_DEEP[pair])cand.push(WPS_DEEP[pair]);
  const dest=BOXES[s.scene].map(c=>toWorld(c,s.scene)).reduce((a,c)=>[a[0]+c[0]/8,a[1]+c[1]/8,a[2]+c[2]/8],[0,0,0]);
  // Predicted egress: the previous shot's framing anchor (track shots chase
  // the airliner, so their eyes ride the plane path).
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
  const deep=w2===WPS_DEEP[pair];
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
  transfers.push({firstIdx:i,arrivalIdx:k-1,T,pair,egress:EGRESS[pair],deep,arrivalStart:arrival.start,arrivalEnd:arrival.end,arrivalAt,W,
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
  // AIRBORNE: once the airliner lifts off, every shot chases the flying
  // plane — the runway pursuit simply continues through the climb.
  const airb=planeAt(Math.max(0,(shot.start+shot.end)/2),runs)[1]>2.5;
  const riding=track||airb;
  let[eye,aim]=FRAMINGS[shot.scene][shot.variant%FRAMINGS[shot.scene].length];
  // Airport arrivals AND departures face the apron door (east side): both
  // apron doors sit east of the gate, so a shot that arrives through — or
  // is about to leave through — the doorway takes the door-side framing,
  // keeping every apron↔hangar journey at cruise speed.
  if(shot.scene==='airport'&&transfers.some(x=>x.firstIdx===si+1)||shot.scene==='airport'&&tr&&si===tr.arrivalIdx&&transfers.some(x=>x.firstIdx===si+1))[eye,aim]=FRAMINGS.airport[0];
  const AO=[0,0,ZONES.apron[2]];
  const pmW=t2=>{const q=planeAt(t2,runs);return[q[0]+AO[0],q[1]+AO[1],q[2]+AO[2]];};
  const boxW=riding?(()=>{const p0=pmW(Math.max(0,shot.start-.05)),p1=pmW(Math.min(87.0158,shot.end+.05)),m=[[4.5,2.2,4.5],[4.5,2.2,4.5]];return[[Math.min(p0[0],p1[0])-m[0][0],Math.min(p0[1],p1[1])-m[0][1],Math.min(p0[2],p1[2])-m[0][2]],[Math.max(p0[0],p1[0])+m[1][0],Math.max(p0[1],p1[1])+m[1][1],Math.max(p0[2],p1[2])+m[1][2]]];})():BOXES[shot.scene].map(c=>toWorld(c,shot.scene));
  const k=Math.max(.55,Math.min(1.1,shot.end-shot.start));
  // Arrival shots keep one tight scale across their whole drift, so the
  // landing anchor and the drift end agree.
  const fitCap=(tr&&si===tr.arrivalIdx)?1.5:(shot.scene==='airport'?1.5:2.6);
  let start,end,move;
  if(riding){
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
   // Airborne tracking (climb-out and cruise) flies a dedicated AIR-CHASE
   // offset above-behind-west: interior framing offsets would put the eye
   // 15-20u off the plane and blow the fit. Above the plane the backdrop is
   // open ground and sky — never the terminal or street walls.
   const off2=shot.scene==='thrust'&&pm[1]<=2.5?[-13.6,.9,-6-12*du2]
    :pm[1]>2.5?[-11,4.5,-9]
    :[base[0][0]-base[1][0],base[0][1]-base[1][1],base[0][2]-base[1][2]];
   const anchorEye=pm.map((v,j2)=>v+off2[j2]);
   start=sameRun?{eye:[...prev.camera.end.eye],aim:pmW(Math.max(0,prev.end-.01))}:fit(anchorEye,pm,boxW,track&&si===0?1.6:(tr&&si===tr.arrivalIdx?1.5:1.6));
   const rel=start.eye.map((v,j2)=>v-start.aim[j2]);
   const pEnd=pmW(Math.min(87.0158,shot.end+.02));
   end=fit(pEnd.map((v,j2)=>v+rel[j2]),pEnd,boxW);
   move='track';
  }else if(transit.has(si)){
   // Transit hold: ON THE JOURNEY. The eye sits where the transfer path
   // actually is at this shot's time — never teleported ahead to the
   // destination zone's framing — so the world streams by continuously.
   const arrS=shots[tr.arrivalIdx];
   const destE=toWorld(FRAMINGS[arrS.scene][arrS.variant%FRAMINGS[arrS.scene].length][0],arrS.scene);
   const pathEyes=[prev.camera.end.eye,...tr.wps.map(w2=>w2.eye),destE];
   const midT=(shot.start+shot.end)/2;
   const f3=Math.max(0,Math.min(1,(midT-tr.T)/Math.max(.5,tr.arrivalAt-tr.T)));
   const seg=f3*(pathEyes.length-1),si3=Math.min(pathEyes.length-2,Math.floor(seg)),u3=seg-si3;
   const A3=pathEyes[si3],B3=pathEyes[si3+1];
   const pEye3=[A3[0]+(B3[0]-A3[0])*u3,A3[1]+(B3[1]-A3[1])*u3,A3[2]+(B3[2]-A3[2])*u3];
   const B4=pathEyes[Math.min(pathEyes.length-1,si3+2)];
   const dv4=[B4[0]-pEye3[0],B4[1]-pEye3[1],B4[2]-pEye3[2]];const l4=Math.hypot(...dv4)||1;
   const lead4=Math.min(12,Math.max(5,l4*.45));
   start={eye:pEye3,aim:routeAim(pEye3,[pEye3[0]+dv4[0]/l4*lead4,pEye3[1]+dv4[1]/l4*lead4,pEye3[2]+dv4[2]/l4*lead4])};
   const f4=Math.max(0,Math.min(1,((shot.end+shot.start)/2+.6-tr.T)/Math.max(.5,tr.arrivalAt-tr.T)));
   const seg2=f4*(pathEyes.length-1),si4=Math.min(pathEyes.length-2,Math.floor(seg2)),u4=seg2-si4;
   const A4=pathEyes[si4],B5=pathEyes[si4+1];
   end={eye:[A4[0]+(B5[0]-A4[0])*u4,A4[1]+(B5[1]-A4[1])*u4,A4[2]+(B5[2]-A4[2])*u4],aim:[...start.aim]};
   move='hold';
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
   }else if(tr&&si===tr.arrivalIdx&&!riding){
    if(tr.flyby){
     // The journey landed short as a FLYBY: the run lives from the flyby
     // point. Anchoring on the framing it never reached would teleport
     // every later key of this run back to the interior.
     start={eye:[...tr.flybyEye],aim:[...tr.flybyAim]};
    }else{
     // Transfer arrival: land on a tight fresh anchor.
     start=fit(toWorld(eye,shot.scene),aimW,boxW,1.4,true);
    }
    runs[shot.run].anchor={eye:[...start.eye],aim:[...start.aim]};
    const nextTr=transfers.find(x=>x.firstIdx===si+1);
    if(nextTr){
     const tgt=EGRESS[nextTr.pair].eye;
     const dt0=Math.max(.3,shot.end-shot.start);
     // A flyby arrival walks from the FLYBY eye (where the camera actually
     // is), never from the framing anchor it did not reach.
     const base0=tr.flyby?tr.flybyEye:start.eye;
     // A flythrough CONTINUES the flyby's own motion (capped 6u) instead of
     // jumping to the fixed egress staging point — staging is unreachable
     // from a cruise-end flyby without a whip.
     const tgt0=tr.flyby?tr.flybyEye.map((v,j2)=>v+(tr.flybyAim[j2]-v)/12*Math.min(6,7*dt0)):tgt;
     const dE=[tgt0[0]-base0[0],tgt0[1]-base0[1],tgt0[2]-base0[2]];
     const lE=Math.hypot(...dE)||1;
     const pull=Math.min(1,7*dt0/lE);
     const wEye=base0.map((v,j2)=>v+dE[j2]*pull);
     // The walk end is AUTHORED — no fit here: any fit reframes the eye and
     // cancels the walk. The look stays 12u BEYOND the walk end along the
     // walk direction, so the eye can never catch its own aim point (the
     // classic bearing-spin whip when the eye approaches what it looks at).
     const flyAim=tr.flyby?wEye.map((v,j2)=>v+dE[j2]/lE*12):start.aim;
     end={eye:[...wEye],aim:[...flyAim]};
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
     // Pre-exit: this shot walks the camera toward the CURRENT zone's exit
     // staging point (the doorway approach), so the post-boundary journey
     // starts short and the eye never walks into a wall.
     const tgt=EGRESS[nextTr.pair].eye;
     const dt0=Math.max(.3,shot.end-shot.start);
     const dE=[tgt[0]-start.eye[0],tgt[1]-start.eye[1],tgt[2]-start.eye[2]];
     const lE=Math.hypot(...dE)||1;
     const pull=Math.min(1,7*dt0/lE);
     const pEye=start.eye.map((v,j2)=>v+dE[j2]*pull);
     end=fit(pEye,start.aim,[start.aim.map(v=>v-.7),start.aim.map(v=>v+.7)],fitCap,true);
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
   // Accent raw block: only for moves that have no end yet (legacy accent
   // vocabulary when the run anchor is missing). preExit/arrival ends are
   // already computed — this block must never clobber them.
   if(!end){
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
  }
  // Interior drift ends stay off the walls: an eye pinned a hair from the
  // side wall grazes it with every view ray, and the dense look clamp then
  // swings the aim frame-to-frame. preExit walks are journeys — exempt.
  if(end&&move!=='preExit'&&start){const e2=end.eye;
   if(e2[0]>-17.5&&e2[0]<17.5&&e2[2]>-10&&e2[2]<11&&e2[1]<14){
    end={eye:[Math.max(-16.3,Math.min(16.3,e2[0])),e2[1],Math.max(-8.1,Math.min(10.4,e2[2]))],aim:[...end.aim]};}}
  shot.camera={start,end,move,swaySeed:(shot.run*13+si*7)%17};
 });
 // --- Phase C: exact waypoint timing from the ACTUAL camera eyes. The plan
 // predicted them; now the framings exist, so every leg is timed by its true
 // arc length and the arrival lands when the camera can honestly reach it.
 for(const tr2 of transfers){
  const prevShot=shots[tr2.firstIdx-1];
  const arrShot=shots[tr2.arrivalIdx];
  const pe=prevShot.camera.end.eye;
  // If the previous journey landed as a FLYBY, the camera is at the flyby
  // point — the corridor must depart from there, not from the stale anchor.
  const prevTrIn=transfers.find(x=>x.arrivalIdx===tr2.firstIdx-1);
  const peF=(prevTrIn&&prevTrIn.flyby)?prevTrIn.flybyEye:pe;
  // AUTHORITATIVE corridor: chosen from the actual departing eye (a
  // combustor-level departure climbs over the roof; low ones use the door).
  const st=(pe[1]>13&&WPS_ROOF[tr2.pair])?WPS_ROOF[tr2.pair]
          :(tr2.deep?WPS_DEEP[tr2.pair]:WAYPOINTS[tr2.pair]||[]);
  // When the departing camera is AIRBORNE (chase handoff), there is no door
  // to stage at: head straight for the destination (the flying plane).
  const peFAir=prevShot.scene!=='airport'&&planeAt(Math.max(0,prevShot.end-.01),runs)[1]>2.5;
  const w1=st.length?st[0]:(peFAir?dest:tr2.egress.eye);
  const dv=[w1[0]-peF[0],w1[1]-peF[1],w1[2]-peF[2]];
  const dl=Math.hypot(...dv)||1,lead=Math.min(6,dl*.3);
  const eg=[peF[0]+dv[0]/dl*lead,peF[1]+dv[1]/dl*lead,peF[2]+dv[2]/dl*lead];
  const leg0=Math.hypot(eg[0]-peF[0],eg[1]-peF[1],eg[2]-peF[2]);
  tr2.egressActual=eg;
  const arrEye=arrShot.camera.start.eye;

  // Leg clearance: an interpolated approach that passes within ~7u of the
  // attention point flips the view bearing. Bend any leg that comes close
  // around the attention point with an extra waypoint.
  const AOx2=[0,0,ZONES.apron[2]];
  // AIRBORNE: the destination attention is the flying airliner, not a
  // framing anchor in a zone — the chase continues through the climb.
  const arrAir=arrShot.scene!=='airport'&&planeAt(Math.max(0,arrShot.start+.5),runs)[1]>2.5;
  const arrChase=arrShot.scene==='thrust'||arrShot.scene==='sky'||arrAir;
  const dest=arrChase
   ?(()=>{const q=planeAt(arrShot.start+.8,runs);return[q[0]+AOx2[0],q[1]+AOx2[1],q[2]+AOx2[2]];})()
   :toWorld(FRAMINGS[arrShot.scene][arrShot.variant%FRAMINGS[arrShot.scene].length][1],arrShot.scene);
  // A flyby handoff means the camera is already OUT the door: skip leading
  // stations that are FARTHER from the destination than the camera is (they
  // would send it backtracking into the zone it just left).
  const dst2=p=>Math.hypot(dest[0]-p[0],dest[1]-p[1],dest[2]-p[2]);
  {const d0=dst2(peF);while(st.length&&dst2(st[0])>d0+2)st.shift();}
  const pts=[eg,...st,arrEye];
  const bent=[];
  for(let m3=0;m3<pts.length-1;m3++){
   const A=pts[m3],B=pts[m3+1];bent.push(A);
   // Doorway guarantee: a leg that crosses the hangar back wall (world
   // z=-9) must cross INSIDE the doorway (x 7.3..12.3); otherwise insert a
   // pass-through station at the crossing height.
   if((A[2]+9)*(B[2]+9)<0){const u=(-9-A[2])/(B[2]-A[2]);
    const xc=A[0]+(B[0]-A[0])*u;
    // Re-center any crossing that is more than ~1.2u off the door axis: an
    // off-center crossing grazes the jamb and the door frame fills the
    // screen for the whole pass-through.
    if(Math.abs(xc-9.8)>1.2){const yc=Math.max(3.5,Math.min(8,A[1]+(B[1]-A[1])*u));
     bent.push([9.8,yc,-9]);}}
   // Terminal pass-over: a leg crossing the terminal band (z -30.5..-25.5,
   // x -15..11) below its roof (y5.4) would fly THROUGH the building — lift
   // the crossing over the roof instead.
   if((A[2]+28)*(B[2]+28)<0){const u=(-28-A[2])/(B[2]-A[2]);
    const xc=A[0]+(B[0]-A[0])*u,yc2=A[1]+(B[1]-A[1])*u;
    if(xc>-15&&xc<11&&yc2<5.4)bent.push([xc,6.2,-28]);}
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
  // The FINAL APPROACH leg (last station -> arrival anchor) is real journey:
  // it must count in totalL or the starvation check and the arrival timing
  // both ignore it (the camera then sprints the last 25u).
  legs.push(Math.hypot(arrEye[0]-bent.at(-1)[0],arrEye[1]-bent.at(-1)[1],arrEye[2]-bent.at(-1)[2]));
  const cumL=[0];for(const L of legs)cumL.push(cumL.at(-1)+L);
  const totalL=cumL.at(-1)||1;
  // Deadline: when the NEXT transfer departs immediately after the arrival
  // shot, the journey may cruise THROUGH the arrival shot and hand off at
  // that transfer's egress key — the camera never sits at a doorstep.
  const nextTr1=transfers.find(x=>x.firstIdx===tr2.arrivalIdx+1);
  const trackArr=arrChase;
  const canExt=!!nextTr1&&!trackArr;
  const deadline=canExt?nextTr1.T-.35:arrShot.end-.3;
  const fullL=leg0+totalL;
  tr2.arrivalAt=Math.min(deadline,Math.max(arrShot.start,tr2.T+fullL/9));
  // Starved window: the journey cannot fit at cruise speed, so the arrival
  // is a deliberate FLYBY — it lands on the path end looking into the
  // arrival zone, never sprinting to the far framing anchor.
  let flyReach=0;
  if(!trackArr&&tr2.T+fullL/9>deadline&&st.length){
   tr2.flyby=true;
   tr2.flybyExt=canExt;
   // Land where CRUISE SPEED can actually reach: walk the bent path by
   // distance; the flyby eye sits at the reachable point, looking ahead.
   const extWin=canExt?nextTr1.T:deadline;
   const reachF=Math.min(fullL,(extWin-tr2.T)*9);
   flyReach=Math.max(0,reachF-leg0);
   let si5=0;while(si5<cumL.length-2&&cumL[si5+1]<flyReach)si5++;
   const u5=Math.max(0,Math.min(1,(flyReach-cumL[si5])/Math.max(1e-3,cumL[si5+1]-cumL[si5])));
   const A5=bent[si5],B6=si5+1<bent.length?bent[si5+1]:arrEye;
   const lastSt=[A5[0]+(B6[0]-A5[0])*u5,A5[1]+(B6[1]-A5[1])*u5,A5[2]+(B6[2]-A5[2])*u5];
   const dv5=[arrEye[0]-lastSt[0],arrEye[1]-lastSt[1],arrEye[2]-lastSt[2]];
   const l5=Math.hypot(...dv5)||1;
   const lead5=Math.min(10,Math.max(5,l5*.4));
   tr2.flybyEye=[...lastSt];
   // The flyby look points WELL ahead along the continued route (the next
   // transfer's exit staging when the arrival shot immediately departs),
   // so the eye can never catch its own aim point.
   // The flyby LOOKS AT THE ARRIVAL SUBJECT (the thing this journey came to
   // see), routed through real openings — never at a doorway or an egress
   // station (door-fill frames).
   const aheadTgt=dest;
   // routeAim bends the look through the doorway when the straight ray
   // would pierce the back wall (looking past the door, never at it).
   const routed=routeAim(lastSt,aheadTgt);
   const dv6=[routed[0]-lastSt[0],routed[1]-lastSt[1],routed[2]-lastSt[2]];
   const l6=Math.hypot(...dv6)||1;
   tr2.flybyAim=[lastSt[0]+dv6[0]/l6*12,lastSt[1]+dv6[1]/l6*12,lastSt[2]+dv6[2]/l6*12];
   // Waypoints beyond the reachable landing would send the camera to the
   // far destination and back to the flyby point — an out-and-back whip.
   // Trim them: the journey ends at the landing.
   tr2.wps=tr2.wps.filter((w2,m3)=>cumL[m3+1]<=flyReach);
   // The framing pass ran BEFORE this decision, so the arrival shot still
   // carries the interior anchor it never reached. Re-base the shot and the
   // whole run on the flyby: start, end and the run anchor all hold the
   // landing (later shots drift from where the camera actually is).
   arrShot.camera.start={eye:[...tr2.flybyEye],aim:[...tr2.flybyAim]};
   arrShot.camera.end={eye:[...tr2.flybyEye],aim:[...tr2.flybyAim]};
   runs[arrShot.run].anchor={eye:[...tr2.flybyEye],aim:[...tr2.flybyAim]};}
  // Chase transfers (thrust/sky arrivals): the runway pursuit. The journey
  // hands off to the first non-suppressed track shot — its own keys carry the
  // camera the rest of the way — so the window closes there, not at the
  // arrival, and the legs never collide with the resuming track keys.
  const chase=arrChase;
  let win=tr2.arrivalAt-tr2.T;
  if(chase){const ft=shots.findIndex((s2,idx2)=>idx2>tr2.firstIdx&&idx2<=tr2.arrivalIdx&&s2.camera.move==='track'&&!transit.has(idx2));
   if(ft>tr2.firstIdx)win=Math.max(1,shots[ft].start-tr2.T);}
  // The final approach leg gets its own cruise-speed slot before the
  // arrival key — a long final leg earns a long slot.
  const gap=Math.min(1.4,Math.max(.35,(legs.at(-1)||1)/9));
  // The chase eyes RIDE the airliner's own path (west-side offset, lead
  // growing with its progress) — the same offset the track branch uses, so
  // the pursuit hands off to the track camera seamlessly.
  const thrRun=runs.find(r2=>r2.scene==='thrust');
  const thrStart0=thrRun?thrRun.start:72.93;
  const thrLen0=Math.max(1e-3,(thrRun?thrRun.end:79.41)-thrStart0);
  // Chase offset: thrust keeps the west-side runway pursuit; a sky arrival
  // rides the ARRIVAL variant's own track offset so the handoff is seamless.
  const offCh=arrShot.scene==='sky'
   ?(t=>{const b2=FRAMINGS.sky[arrShot.variant%FRAMINGS.sky.length];
     // Fly ABOVE the climbing airliner looking slightly down: the backdrop
     // behind it is open ground, never the terminal or street walls.
     return[b2[0][0]-b2[1][0],5,b2[0][2]-b2[1][2]];})
   :(t=>{const du3=Math.max(0,Math.min(1,(t-thrStart0)/thrLen0));
     return[-13.6,.9,-6-12*du3];});
  if(chase){
   // CHASE = corridor APPROACH (first 45%: the real door path out of the
   // zone) + dense CATCH-UP RIDE (the rest): samples every ~.7s that blend
   // from the last approach station onto the plane-path chase line. The
   // dense sampling keeps the hermite from cutting corners into buildings;
   // the blend keeps the handoff continuous with the corridor.
   const ft=shots.findIndex((s2,idx2)=>idx2>tr2.firstIdx&&idx2<=tr2.arrivalIdx&&s2.camera.move==='track'&&!transit.has(idx2));
   const wEnd=ft>tr2.firstIdx?shots[ft].start:tr2.arrivalAt;
   win=wEnd-tr2.T;
   // The CORRIDOR (bent stations, built above with doorway + terminal
   // clearances) stays as the approach — discarding it sent the hermite
   // straight through the terminal. An AIRBORNE departing camera is already
   // out in the open: it skips the corridor and rides from the egress.
   const appT=peFAir?0:Math.min(win*.45,Math.max(.4,win*.45));
   const stations=tr2.wps.map(w2=>w2.eye);
   const appEyes=peFAir?[eg]:[eg,...stations];
   const appLegs=[];for(let m5=0;m5<appEyes.length-1;m5++){const a2=appEyes[m5],b3=appEyes[m5+1];appLegs.push(Math.hypot(b3[0]-a2[0],b3[1]-a2[1],b3[2]-a2[2]));}
   const appCum=[0];for(const L of appLegs)appCum.push(appCum.at(-1)+L);
   const appTotal=appCum.at(-1)||1;
   // Roof overflight: while the eye is above the hangar roof band, looking
   // down at the plane pierces the roof slab — the dense clamp would park
   // the aim ON the roof (dark ceiling frames). Look forward-south instead
   // until clear of the band.
   const stAim=eye2=>(eye2[1]>13.6&&eye2[2]>-12)?[eye2[0],8,eye2[2]-30]:routeAim(eye2,dest);
   tr2.wps=stations.map((eye2,m5)=>({t:tr2.T+appT*(appCum[Math.min(m5+1,appCum.length-1)]/appTotal),eye:[...eye2],aim:stAim(eye2),tag:1}));
   const lastEye=appEyes.at(-1);
   const tR=tr2.T+appT;
   const n=Math.max(4,Math.ceil((win-appT)/.7));
   for(let m4=1;m4<=n;m4++){
    const f0=m4/n,tt=tR+(win-appT)*f0;
    // planeAt is APRON-LOCAL: world = planeAt + [0,0,-18] (the track
    // branch's pmW does the same). A raw ride flies 18u north of the real
    // plane — straight through the terminal band.
    const q0=planeAt(tt,runs);
    const q=[q0[0],q0[1],q0[2]+AOx2[2]];
    let oc=offCh(tt);
    if(q[1]>2.5)oc=[oc[0],oc[1]+4.5,oc[2]];
    // Catch-up blend: cruise from the last approach station onto the chase
    // line, converging over the first 40% of the ride.
    const tgt=[q[0]+oc[0],q[1]+oc[1],q[2]+oc[2]];
    const cb=Math.min(1,f0/.4);
    const ey=[lastEye[0]+(tgt[0]-lastEye[0])*cb,lastEye[1]+(tgt[1]-lastEye[1])*cb,lastEye[2]+(tgt[2]-lastEye[2])*cb];
    // Trailing pursuit: aim AT the plane (a touch ahead mid-ride); the
    // final wp hands off 10u down-range so the track keys inherit a
    // forward look.
    const lead=m4===n?10:2;
    const am=routeAim(ey,[q[0],q[1],q[2]-lead]);
    tr2.wps.push({t:tt,eye:ey,aim:am,tag:1});}
   tr2.arrivalAt=Math.min(arrShot.end-.3,Math.max(arrShot.start,wEnd));
  }else{
  tr2.wps.forEach((w,m2)=>{const f0=tr2.flyby&&flyReach>0?cumL[m2+1]/flyReach:cumL[m2+1]/totalL;
   w.t=tr2.T+(tr2.flyby?(tr2.flybyExt?win:Math.max(.4,win-.35)):Math.max(.4,win-gap))*f0;});}
  if(!chase&&tr2.wps.length){
   // Dolly-in aims: every waypoint looks at the arrival subject (routed
   // through the doorway while the eye is still inside), so the subject
   // grows steadily in frame across the journey — a dolly, not an orbit.
   tr2.wps.forEach(w=>{w.aim=routeAim(w.eye,dest);});
  }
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
  if(tr&&i===tr.arrivalIdx&&!tr.flybyExt){
   const at=Math.max(tr.arrivalAt,s.start);
   const fromEnd=at>=s.end-.05;
   gkeys.push(tr.flyby
    ?{t:at,eye:[...tr.flybyEye],aim:[...tr.flybyAim]}
    :tr.wps.length&&(tr.flybyExt||shots[tr.arrivalIdx].camera.move==='track'||tr.wpsEveryRide)
    ?{t:at,eye:[...tr.wps.at(-1).eye],aim:[...tr.wps.at(-1).aim]}
    :{t:at,eye:[...(fromEnd?s.camera.end.eye:s.camera.start.eye)],
      aim:[...(fromEnd?s.camera.end.aim:s.camera.start.aim)]});
  }
  if(startsTransfer&&transfers.some(x=>x.firstIdx===i+1)){
   const tr3=transfers.find(x=>x.firstIdx===i+1);
   // The egress look must aim PAST the first station, never at it: the eye
   // flies INTO wps[0], so an aim parked there lets the eye catch its own
   // look at the station (bearing-spin whip). Look 12u beyond it along the
   // path direction instead.
   let eAim=s.camera.end.aim;
   if(tr3.wps.length){const w0=tr3.wps[0].eye,w1=tr3.wps[1]?tr3.wps[1].eye:w0;
    const dv8=[w1[0]-w0[0],w1[1]-w0[1],w1[2]-w0[2]];const l8=Math.hypot(...dv8);
    if(l8>1e-3)eAim=[w0[0]+dv8[0]/l8*12,w0[1]+dv8[1]/l8*12,w0[2]+dv8[2]/l8*12];}
   gkeys.push({t:s.end,tag:1,eye:[...(tr3.egressActual||tr3.egress.eye)],aim:[...eAim]});
  }
  else if(!tr||i===tr.arrivalIdx)
   gkeys.push({t:s.end,eye:[...s.camera.end.eye],aim:[...s.camera.end.aim]});
 });
 gkeys.sort((a,b)=>a.t-b.t);
 const ded=[gkeys[0]];
 for(const k of gkeys.slice(1)){if(k.t-ded.at(-1).t<.02){if(k.t>ded.at(-1).t)ded[ded.length-1]=k;}else ded.push(k);}
 // Look flow: the camera looks INTO the journey as it crosses the boundary,
 // flies looking ahead along the path, then lands its look on the arrival
 // subject. Two bounded-rate turn passes (~.42 rad/s) rewrite key aims:
 // entry (before the boundary, toward the path) and exit (before the
 // arrival, toward the subject). No boundary ever snaps the look.
 const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const bearingOf=k=>{const dx=k.eye[0]-k.aim[0],dy=k.eye[1]-k.aim[1],dz=k.eye[2]-k.aim[2];return[Math.atan2(dx,dz),Math.asin(Math.max(-1,Math.min(1,dy/(Math.hypot(dx,dy,dz)||1))))];};
 const aimAt=(k,yaw,pitch,r2)=>{const l=r2;return[k.eye[0]+Math.cos(pitch)*Math.sin(yaw)*l,k.eye[1]+Math.sin(pitch)*l,k.eye[2]+Math.cos(pitch)*Math.cos(yaw)*l];};
 const turnPass=(T,target,floor)=>{
  const ei=ded.findIndex(k=>Math.abs(k.t-T)<.03);
  if(ei<1)return floor;
  // Turn window: long enough that the bearing rate stays under ~.42 rad/s.
  const b0=bearingOf(ded[ei]);
  const v1=[target[0]-ded[ei].eye[0],target[1]-ded[ei].eye[1],target[2]-ded[ei].eye[2]];
  const r1=Math.hypot(...v1)||8;
  const b1=[Math.atan2(v1[0],v1[2]),Math.asin(Math.max(-1,Math.min(1,v1[1]/r1)))];
  const dy=Math.abs(wrapA(b1[0]-b0[0]))+Math.abs(b1[1]-b0[1]);
  if(dy<.25)return Math.max(floor,ded[ei].t);
  const need=Math.min(3.6,dy/.42);
  let j0=ei;
  while(j0>0&&T-ded[j0-1].t<need&&T-ded[j0-1].t>1e-3&&ded[j0-1].t>floor)j0--;
  const t0=ded[j0].t;
  for(let j=j0+1;j<=ei;j++){
   const k=ded[j];
   const f=Math.min(1,(k.t-t0)/Math.max(.2,T-t0));
   const v0=[k.aim[0]-k.eye[0],k.aim[1]-k.eye[1],k.aim[2]-k.eye[2]];
   const r=Math.hypot(...v0)||8;
   const ba=[Math.atan2(v0[0],v0[2]),Math.asin(Math.max(-1,Math.min(1,v0[1]/r)))];
   // Every turned look obeys the openings: the target bearing bends through
   // the doorway when the straight ray would pierce the back wall (an
   // unrouted turn aim parks the clamped look ON the wall — slab frames).
   const tgt2=routeAim(k.eye,target);
   const vb=[tgt2[0]-k.eye[0],tgt2[1]-k.eye[1],tgt2[2]-k.eye[2]];
   const rb=Math.hypot(...vb)||8;
   const bb=[Math.atan2(vb[0],vb[2]),Math.asin(Math.max(-1,Math.min(1,vb[1]/rb)))];
   const yaw=ba[0]+wrapA(bb[0]-ba[0])*f,pitch=ba[1]+(bb[1]-ba[1])*f;
   k.aim=aimAt(k,yaw,pitch,r);
  }
  return Math.max(floor,t0);
 };
 let floor2=-1;
 for(const tr2 of transfers){
  const entryTarget=tr2.wps.length?tr2.wps[0].aim:(tr2.egress?tr2.egress.aim:ded[0].aim);
  floor2=turnPass(tr2.T,entryTarget,floor2);
  const arrShot=shots[tr2.arrivalIdx];
  if(!(tr2.flyby&&tr2.flybyExt))floor2=turnPass(tr2.arrivalAt,arrShot.camera.start.aim,Math.max(floor2,tr2.T-.5));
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
   if(rate>.2&&guard<4000&&dt2>.03){
    const mid={t:(a.t+b.t)/2,tag:1,
     eye:[(a.eye[0]+b.eye[0])/2,(a.eye[1]+b.eye[1])/2,(a.eye[2]+b.eye[2])/2],
     aim:[(a.aim[0]+b.aim[0])/2,(a.aim[1]+b.aim[1])/2,(a.aim[2]+b.aim[2])/2]};
    out.push(mid);changed=true;guard++;
   }
  }
  out.push(src.at(-1));
  if(!changed)break;
 }
 // View-ray clamp on the DENSE chain: no rendered view may look through a
 // STRUCTURAL solid (walls, shell, terminal, street). Props are excluded —
 // the engine and its arrows are legitimate subjects. On the dense keys the
 // pull varies smoothly, so the look never snaps.
 for(const k of out){
  let bestT=1;
  for(const c of COLLIDERS.slice(0,COLLIDERS.length-N_PROP)){const t=segHitT(k.eye,k.aim,c);if(t!==null&&t<bestT)bestT=t;}
  if(bestT<1){const f=Math.max(.45,bestT*.94);
   k.aim=[k.eye[0]+(k.aim[0]-k.eye[0])*f,k.eye[1]+(k.aim[1]-k.eye[1])*f,k.eye[2]+(k.aim[2]-k.eye[2])*f];}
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
