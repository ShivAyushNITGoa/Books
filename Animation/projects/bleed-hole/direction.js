import{T}from'./world/geometry.js';
// Blood Falls camera direction: ONE continuous journey across one
// persistent world. Proven whip guards from the jet R11 campaign:
// cruise-speed arc-length timing, proportional final-leg slots, starved
// journeys cruise THROUGH (flyby with handoff at the next departure),
// authored pre-exit walks, bounded-rate turn passes, dense-chain
// subdivision + relaxation + view-ray clamp, tangent caps, global sway.
const COLLIDERS=[
 [[-15,-.6,-7.8],[2.75,5.9,-6.2]],          // cabin wall + fuselage skin left of hero window
 [[4.45,-.6,-7.8],[15,5.9,-6.2]],           // cabin wall + skin right of hero window
 [[2.75,3.65,-7.8],[4.45,5.9,-6.2]],        // wall above hero opening
 [[2.75,-.6,-7.8],[4.45,1.55,-6.2]],        // wall below hero opening
 [[-13.8,0,-6.1],[13.8,1.8,-3.9]],          // window-side seat block (-z)
 [[-13.8,0,-1.75],[13.8,1.8,1.75]],         // centre seat block
 [[-13.8,0,3.9],[13.8,1.8,6.1]],            // window-side seat block (+z)
 [[-15,4.1,-6.6],[15,5.7,-4.45]],           // overhead bins (-z)
 [[-15,4.3,-1.6],[15,5.7,1.6]],             // centre bins
 [[-15,4.1,4.45],[15,5.7,6.6]],             // overhead bins (+z)
 [[27.9,4.3,-44.9],[32.1,5.6,-43.2]],       // outer pane top band (sight lane open)
 [[27.9,.5,-44.9],[32.1,1.5,-43.2]],        // outer pane bottom band
 [[27.9,4.3,-41.4],[32.1,5.5,-40.4]],       // middle pane top band
 [[27.9,.5,-41.4],[32.1,1.5,-40.4]],        // middle pane bottom band
 [[28.1,4.3,-38.1],[31.9,4.9,-37.1]],       // inner pane top band
 [[28.1,.7,-38.1],[31.9,1.5,-37.1]],        // inner pane bottom band
 [[27.6,5.2,-43.4],[32.4,5.9,-38.6]],       // cutaway top rail
 [[-1,17.2,-71],[19.5,23,-65]],             // climbing model: fuselage
 [[-1.8,21.5,-68.6],[3.8,26.6,-67.4]],      // climbing model: fin
 [[4,17.3,-65],[12.6,20.4,-58.4]],          // climbing model: near wing + engine
 [[44,.2,-41.3],[48,7.8,-40.6]]             // myth cards
];
function segAABB(p,q,[mn,mx]){
 let t0=0,t1=1;
 for(let i=0;i<3;i++){const d=q[i]-p[i];
  if(Math.abs(d)<1e-9){if(p[i]<mn[i]||p[i]>mx[i])return false;continue;}
  let a=(mn[i]-p[i])/d,b=(mx[i]-p[i])/d;if(a>b)[a,b]=[b,a];
  t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return false;}
 return t1>0&&t0<1;}
function segHitT(p,q,[mn,mx]){let t0=0;
 for(let i=0;i<3;i++){const d=q[i]-p[i];
  if(Math.abs(d)<1e-9){if(p[i]<mn[i]||p[i]>mx[i])return null;continue;}
  let a=(mn[i]-p[i])/d,b=(mx[i]-p[i])/d;if(a>b)[a,b]=[b,a];
  t0=Math.max(t0,a);}
 return t0<=1?t0:null;}
const occluded=(eye,aim)=>COLLIDERS.some(c=>segAABB(eye,aim,c));
// Framing vocabulary: open terrain — every eye/aim is a world coordinate.
const FRAMINGS={
 exterior:[[[26,10.5,41],[1.5,1,2]],[[10,4.6,21],[3.6,2.5,7.6]],[[13,6,26],[3,2.2,6]],[[7,3.8,17],[3.6,2.5,7.6]]],
 closeup:[[[4.7,3.0,-3.2],[3.6,2.55,-6.5]],[[2.5,2.9,-3.1],[3.6,2.4,-6.5]],[[3.6,1.9,-3.0],[3.6,2.3,-6.5]],[[8.4,3.55,-3.5],[3.6,2.45,-6.55]]],
 cabin:[[[-2.4,3.75,2.5],[4.4,2.45,-5.5]],[[-1.5,3.7,2.8],[5,2.4,-5.6]],[[10.5,3.8,2.9],[3.6,2.4,-5.6]],[[-4,3.9,2.6],[3,2.6,-5.6]]],
 cutaway:[[[36.4,5.4,-33.6],[30,2.8,-41]],[[23.8,4.6,-34.4],[30,2.9,-41]],[[37.2,3.4,-38.4],[30,2.7,-41.2]],[[35.2,6.6,-31.8],[30,2.5,-41]]],
 hole:[[[30.1,1.42,-39.55],[30,1.1,-40.4]],[[30.62,1.28,-39.72],[30,1.1,-40.4]],[[29.4,1.3,-39.75],[30,1.1,-40.4]],[[30.15,.84,-39.62],[30,1.1,-40.4]]],
 sky:[[[10,23.6,-55.8],[10,20.6,-66.4]],[[20.4,22.6,-59.8],[12,20.2,-68.4]],[[1.4,24.2,-57.6],[8,19.6,-67.2]],[[14.6,21.2,-60.6],[10.6,19.8,-68.8]]],
 mist:[[[36.2,4.4,-38.4],[30,2.6,-42.6]],[[24.2,4.0,-38.8],[30,2.7,-42.6]],[[36.8,2.6,-43.0],[30,2.7,-42.4]]],
 myths:[[[48.4,5.6,-29.4],[46,4.3,-41]],[[43.6,4.8,-29.6],[46,4.0,-41]],[[48,3.4,-29.6],[46,3.8,-41]]]};
export const BOXES_EXPORT=()=>BOXES;
const BOXES={
 exterior:[[2.6,1.8,7.4],[4.6,3.4,7.9]],
 closeup:[[2.5,1.7,-6.9],[4.7,3.5,-6.2]],
 cabin:[[2.2,1.8,-6.6],[5.4,3.5,-6.2]],
 cutaway:[[28.4,1.0,-44.4],[31.6,5.0,-37.6]],
 hole:[[29.93,1.03,-40.47],[30.07,1.17,-40.33]],
 sky:[[6.8,18.4,-71.4],[13.2,22.6,-63.8]],
 mist:[[28.4,1.0,-44.4],[31.6,5.0,-40.4]],
 myths:[[44.2,.3,-41.2],[47.8,8.6,-40.8]]};
// Corridor stations between scene areas (open terrain; a missing pair
// flies the direct line — clearance bends handle any collider grazes).
const WAYPOINTS={
 'exterior>closeup':[[3.7,2.75,12.5,3.6,2.55,-6.5]],  // in through a +z window, across the aisle, eyes on the hero window
 'closeup>cabin':[[1.0,3.5,1.0]],  // ease back over the seats: the whole cabin opens up
 'cabin>cutaway':[[3.6,2.6,-5.2,3.6,2.55,-14],[4.4,2.85,-10.4],[16,3.6,-20.6],[24,4.2,-30.4]],  // dive THROUGH the hero window
 'closeup>cutaway':[[3.6,2.6,-5.2,3.6,2.55,-14],[4.4,2.85,-10.4],[16,3.6,-20.6],[24,4.2,-30.4]],
 'cutaway>closeup':[[22,4.6,-25,30,3,-41],[8.5,3.3,-14,30,3,-41],[3.7,2.65,-11.8,30,3,-41],[3.64,2.64,-9.4,3.6,2.55,-14],[3.62,2.63,-7.3,3.6,2.55,-14],[3.9,2.72,-5.0,3.6,2.55,-14]],  // back out of the cutaway and in through the hero window, eyes outward
 'cutaway>hole':[],
 'hole>cutaway#1':[[37.0,5.5,-40.6,30,1.7,-40.8]],  // orbit round the side, not over the nadir
 'hole>cutaway':[[33.6,3.0,-37.6,30,1.15,-40.4]],  // slide out sideways, eyes on the hole
 'hole>sky':[[34.5,3.6,-39.0,30,1.15,-40.4],[33,10.5,-44,14,22,-60]],  // exit sideways between panes
 'sky>hole':[[18,15,-52],[24,9.0,-50.4]],
 'cutaway>sky':[[26,10.5,-50.4],[18,17,-54]],
 'sky>cutaway':[[20,17,-51,30,3.2,-41],[36,11,-47,30,3.2,-41],[42,8,-38,31,3,-40]],  // swing round the east side: never look at the panes from behind
 'cutaway>mist':[],
 'mist>hole':[],
 'mist>cutaway':[],
 'mist>myths':[[40,5.2,-33.5]],
 'myths>cutaway':[[40.5,5.6,-31.2]]};
function corners([mn,mx]){return[[mn[0],mn[1],mn[2]],[mx[0],mn[1],mn[2]],[mn[0],mx[1],mn[2]],[mx[0],mx[1],mn[2]],[mn[0],mn[1],mx[2]],[mx[0],mn[1],mx[2]],[mn[0],mx[1],mx[2]],[mx[0],mx[1],mx[2]]].map(a=>new T.Vector3(...a));}
function fit(origin,aim,focus,maxScale=2.6,margin=1){const camera=new T.PerspectiveCamera(42,9/16,.3,1600),target=new T.Vector3(...aim),vector=new T.Vector3(...origin).sub(target),points=corners(focus);let scale=1;
 const bmin0=focus.reduce((a,c)=>[Math.min(a[0],c[0]),Math.min(a[1],c[1]),Math.min(a[2],c[2])],[1e9,1e9,1e9]);
 const bmax0=focus.reduce((a,c)=>[Math.max(a[0],c[0]),Math.max(a[1],c[1]),Math.max(a[2],c[2])],[-1e9,-1e9,-1e9]);
 const M0=margin,inside0=q=>q[0]>bmin0[0]-M0&&q[0]<bmax0[0]+M0&&q[1]>bmin0[1]-M0&&q[1]<bmax0[1]+M0&&q[2]>bmin0[2]-M0&&q[2]<bmax0[2]+M0;
 for(let i=0;i<130&&scale<maxScale;i++){camera.position.copy(target).addScaledVector(vector,scale);camera.lookAt(target);camera.updateMatrixWorld();camera.updateProjectionMatrix();if(points.every(p=>{const v=p.clone().project(camera);return v.z<1&&Math.abs(v.x)<1.25&&v.y>-.6&&v.y<.95;})&&!inside0(camera.position.toArray()))return{eye:camera.position.toArray(),aim:[...aim]};scale*=1.035;}
 const bmin=focus.reduce((a,c)=>[Math.min(a[0],c[0]),Math.min(a[1],c[1]),Math.min(a[2],c[2])],[1e9,1e9,1e9]);
 const bmax=focus.reduce((a,c)=>[Math.max(a[0],c[0]),Math.max(a[1],c[1]),Math.max(a[2],c[2])],[-1e9,-1e9,-1e9]);
 const pos=s=>camera.position.copy(target).addScaledVector(vector,s).clone();
 let p=pos(scale);
 const inside=q=>q[0]>bmin[0]-M0&&q[0]<bmax[0]+M0&&q[1]>bmin[1]-M0&&q[1]<bmax[1]+M0&&q[2]>bmin[2]-M0&&q[2]<bmax[2]+M0;
 while(inside(p.toArray())&&scale<maxScale){scale*=1.05;p=pos(scale);}
 return{eye:p.toArray(),aim:[...aim]};}
const ACCENTS={hole:'punch',mistake:'punch',aircraft:'pull',tiny:'punch',bleed:'punch',smallest:'punch',climbs:'rise',crack:'punch',important:'pull',outside:'pull',pressure:'pull',glass:'push',layers:'arc'};
const accent=w=>ACCENTS[String(w||'').toLowerCase().replace(/[^a-z-]/g,'')];
function hermite3(a,b,ta,tb,dt,u){const u2=u*u,u3=u2*u,h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=3*u2-2*u3,h11=u3-u2;
 return[a[0]+(b[0]-a[0])*h01+dt*(ta[0]*h10+tb[0]*h11),
        a[1]+(b[1]-a[1])*h01+dt*(ta[1]*h10+tb[1]*h11),
        a[2]+(b[2]-a[2])*h01+dt*(ta[2]*h10+tb[2]*h11)];}
function chainTangents(keys,sel){
 const vel=(p,q)=>{const dt=Math.max(1e-4,Math.abs(q.t-p.t));const a=sel(p),b=sel(q);return[(b[0]-a[0])/dt,(b[1]-a[1])/dt,(b[2]-a[2])/dt];};
 const out=[];
 for(let i=0;i<keys.length;i++){
  if(i===0){out.push(vel(keys[0],keys[1]||keys[0]));continue;}
  if(i===keys.length-1){out.push(vel(keys[i-1],keys[i]));continue;}
  const vi=vel(keys[i-1],keys[i]),vo=vel(keys[i],keys[i+1]);
  const li=Math.hypot(...vi)||1,lo=Math.hypot(...vo)||1;
  const dx=vi[0]/li+vo[0]/lo,dy=vi[1]/li+vo[1]/lo,dz=vi[2]/li+vo[2]/lo;
  const l=Math.hypot(dx,dy,dz);
  if(l<.01){out.push(vo);continue;}
  const cap=(keys[i-1].tag||keys[i].tag||keys[i+1].tag)?3:9;
  const m=Math.min(Math.min(li,lo)*.55,cap);
  out.push([dx/l*m,dy/l*m,dz/l*m]);}
 return out;}
function opticalParameter(u,near,far){const ratio=far/near;
 if(Math.max(ratio,1/ratio)<2.2)return u;
 return Math.expm1(Math.log(ratio)*u)/(ratio-1);}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=u=>u*u*(3-2*u);
export function compileDirection(shots){
 const runs=[];let runId=-1;
 for(const shot of shots){let run=runs.at(-1);if(!run||run.scene!==shot.scene){run={id:runs.length,scene:shot.scene,start:shot.start,end:shot.end,shots:[]};runs.push(run);}run.end=shot.end;run.shots.push(shot);shot.run=run.id;}
 // --- Transfer plan: one journey per scene-family boundary; the arrival
 // is the FIRST shot of the new run; starved journeys cruise through.
 const transfers=[];
 for(let ri=1;ri<runs.length;ri++){
  const prev=runs[ri-1],next=runs[ri];
  transfers.push({firstIdx:shots.indexOf(next.shots[0]),arrivalIdx:shots.indexOf(next.shots.at(-1)),
   T:prev.end,pair:prev.scene+'>'+next.scene,st:WAYPOINTS[prev.scene+'>'+next.scene+'#'+(transfers.filter(x=>x.pair===prev.scene+'>'+next.scene).length+1)]||WAYPOINTS[prev.scene+'>'+next.scene]||[],
   prevRunIdx:ri-1,arrivalRunIdx:ri,arrivalRun:next});}
 // --- Framing pass: run-anchored drift.
 let flip=1;
 runs.forEach((run,ri)=>{
  const tr=transfers.find(x=>x.arrivalRunIdx===ri);
  const depTr=transfers.find(x=>x.prevRunIdx===ri);
  run.shots.forEach((shot,si)=>{
   const prev=run.shots[si-1];
   let[eye,aim]=ANCHOR[shot.id]||FRAMINGS[run.scene][shot.variant%FRAMINGS[run.scene].length];
   const focus=BOXES[run.scene].map(c=>[...c]);
   const k=Math.max(.55,Math.min(1.1,shot.end-shot.start));
   let start,end,move=accent(shot.trigger)||'push';
   const isArrival=tr&&shot===tr.arrivalRun.shots.at(-1);
   if(si===0){
    if(tr&&tr.flyby&&isArrival){start={eye:[...tr.flybyEye],aim:[...tr.flybyAim]};}
    else{start=fit(eye,aim,focus,1.5,MARGIN[run.scene]??1);}
    run.anchor={eye:[...start.eye],aim:[...start.aim]};
    const target=new T.Vector3(...start.aim),raw=new T.Vector3(...start.eye);
    const dir=raw.clone().sub(target),dist=dir.length();
    raw.addScaledVector(dir.normalize(),-dist*.09*k);
    end=fit(raw.toArray(),start.aim,BOXES[run.scene].map(c=>[...c]),1.8,MARGIN[run.scene]??1);
    move=tr&&tr.flyby?'hold':(accent(shot.trigger)||'push');
   }else{
    start={eye:[...prev.camera.end.eye],aim:[...prev.camera.end.aim]};
    const target=new T.Vector3(...start.aim),raw=new T.Vector3(...start.eye);
    const dir=raw.clone().sub(target),dist=dir.length();
    const fwd=dir.clone().normalize(),lat=new T.Vector3(-fwd.z,0,fwd.x).normalize();
    if(move==='push')raw.addScaledVector(fwd,-dist*.2*k);
    else if(move==='pull')raw.addScaledVector(fwd,dist*.32*k);
    else if(move==='reveal'){raw.addScaledVector(fwd,dist*.15*k);raw.y+=dist*.06*k;}
    else if(move==='rise')raw.y+=dist*.09*k;
    else if(move==='punch')raw.addScaledVector(fwd,-dist*.42*k);
    else if(move==='truck'){raw.addScaledVector(lat,flip*dist*.13*k);flip=-flip;}
    else if(move==='arc'){const th=flip*.14*k;flip=-flip;raw.sub(target).applyAxisAngle(new T.Vector3(0,1,0),th).add(target);}
    else raw.addScaledVector(fwd,-dist*.10*k);
    end=move==='punch'?{eye:raw.toArray(),aim:[...start.aim]}:fit(raw.toArray(),start.aim,BOXES[run.scene].map(c=>[...c]),2.2,MARGIN[run.scene]??1);
   }
   // R02d narration focus: the shot's END frames what its words name
   {const F=FOCUS[shot.id];
    if(F&&!(si===run.shots.length-1&&depTr)){const a=F.a,dv=F.dir||[start.eye[0]-a[0],start.eye[1]-a[1],start.eye[2]-a[2]],l=Math.hypot(...dv)||1;
     end={eye:a.map((v,j)=>v+dv[j]/l*F.d),aim:[...a]};move=F.d<(Math.hypot(start.eye[0]-start.aim[0],start.eye[1]-start.aim[1],start.eye[2]-start.aim[2]))?'punch':'pull';}}
   if(si===run.shots.length-1&&depTr){
    // Pre-exit walk: begin the journey while this shot still plays.
    // The walk end is AUTHORED (no fit) and the look matches the corridor's
    // own egress look (past station 1), so the handoff key never flips.
    const tgt=depTr.st[0]||end.aim;
    const dt0=Math.max(.3,shot.end-shot.start);
    const dE=[tgt[0]-start.eye[0],tgt[1]-start.eye[1],tgt[2]-start.eye[2]];
    const lE=Math.hypot(...dE)||1;
    const pull=Math.min(1,7*dt0/lE);
    const wEye=start.eye.map((v,j2)=>v+dE[j2]*pull);
    let flyAim;
    {const dv0=[start.aim[0]-start.eye[0],start.aim[1]-start.eye[1],start.aim[2]-start.eye[2]];
     const l0=Math.hypot(...dv0)||1;
     flyAim=wEye.map((v,j2)=>v+dv0[j2]/l0*6);}
    end={eye:[...wEye],aim:[...(FOCUS[shot.id]?.walkAim||start.aim)]}; // the walk keeps its subject in frame
    move='preExit';
   }
   // Main-valley drift ends stay off the walls (dioramas live outside).
   {const e2=end.eye;
    if(e2[1]<14&&e2[2]>-70){end={eye:[Math.max(-52,Math.min(52,e2[0])),e2[1],Math.max(-70,Math.min(60,e2[2]))],aim:[...end.aim]};}}
   shot.camera={start,end,move,swaySeed:(run.id*13+si*7)%17};
  });
 });
 // --- Phase C: exact corridor timing from the ACTUAL camera eyes.
 for(const tr2 of transfers){
  const prevRun=runs[tr2.prevRunIdx];
  const arrShot=shots[tr2.arrivalIdx];
  const pe=prevRun.shots.at(-1).camera.end.eye;
  const prevTrIn=transfers.find(x=>x.arrivalRunIdx===tr2.prevRunIdx&&x.flyby);
  const peF=(prevTrIn&&prevTrIn.flyby)?prevTrIn.flybyEye:pe;
  const arrShot0=shots[tr2.firstIdx]; // R02d: land on the run's FIRST framing (fast arrivals)
  const arrEye=[...arrShot0.camera.start.eye];
  const dest=[...arrShot0.camera.start.aim];
  tr2.dest=dest;
  // Egress: lead the departure eye toward the first station.
  const w1=tr2.st[0]||arrEye;
  const dv=[w1[0]-peF[0],w1[1]-peF[1],w1[2]-peF[2]];
  const dl=Math.hypot(...dv)||1,lead=Math.min(2.4,dl*.2);
  const eg=[peF[0]+dv[0]/dl*lead,peF[1]+dv[1]/dl*lead,peF[2]+dv[2]/dl*lead];
  tr2.egressActual=eg;
  const leg0=Math.hypot(eg[0]-peF[0],eg[1]-peF[1],eg[2]-peF[2]);
  // Corridor: egress -> stations -> arrival anchor; any leg that pierces
  // a collider bends around it (east/west detour). Pairs without authored
  // stations get an auto approach point 14u before the arrival eye.
  if(!tr2.st.length){
   const dl0=Math.hypot(arrEye[0]-peF[0],arrEye[1]-peF[1],arrEye[2]-peF[2])||1;
   const f0l=Math.max(0,1-14/dl0);
   tr2.st=[[peF[0]+(arrEye[0]-peF[0])*f0l,peF[1]+(arrEye[1]-peF[1])*f0l,peF[2]+(arrEye[2]-peF[2])*f0l]];}
  const pts=[eg,...tr2.st,arrEye];
  const bent=[];
  for(let m3=0;m3<pts.length-1;m3++){
   const A=pts[m3],B=pts[m3+1];bent.push(A);
   if(COLLIDERS.some(c=>segAABB(A,B,c))){
    const mid=[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2];
    const side=mid[0]>=0?1:-1;
    bent.push([mid[0]+side*12,Math.min(26,mid[1]+4),Math.max(-70,mid[2]+8)]);}}
  bent.push(arrEye);
  const depShot=prevRun.shots.at(-1);
  const dv0=[depShot.camera.start.aim[0]-depShot.camera.start.eye[0],depShot.camera.start.aim[1]-depShot.camera.start.eye[1],depShot.camera.start.aim[2]-depShot.camera.start.eye[2]];
  const l0=Math.hypot(...dv0)||1;
  tr2.wps=bent.slice(1).map((eye,m9)=>({t:0,eye:[...eye],aim:m9===0?[eye[0]+dv0[0]/l0*14,eye[1]+dv0[1]/l0*14,eye[2]+dv0[2]/l0*14]:[...dest],tag:1}));
  const legs=[];
  for(let m2=0;m2<bent.length-1;m2++){const a=bent[m2],b2=bent[m2+1];
   legs.push(Math.hypot(b2[0]-a[0],b2[1]-a[1],b2[2]-a[2]));}
  const cumL=[0];for(const L of legs)cumL.push(cumL.at(-1)+L);
  const totalL=cumL.at(-1)||1;
  tr2.cumL=cumL;
  // Deadline: when the NEXT transfer departs immediately after this
  // arrival shot, cruise THROUGH and hand off at its egress key.
  const nextTr1=transfers.find(x=>x!==tr2&&x.T>=arrShot.end-.01);
  const tailEnd=shots.at(-1).end-.2;
  const deadline=nextTr1?nextTr1.T-.35:(tr2.arrivalRunIdx===runs.length-1?tailEnd:arrShot.end-.3);
  const fullL=leg0+totalL;
  tr2.fullL=fullL;
  const PV=PAIR[tr2.pair]||{},V=PV.v||CRUISE,MF=PV.min||MINFLY;tr2.cruise=V;
  tr2.arrivalAt=Math.min(deadline,Math.max(tr2.T,tr2.T+Math.max(MF,fullL/V)));
  tr2.flyReach=0;
  if(tr2.T+Math.max(MF,fullL/V)>deadline&&tr2.st.length){
   tr2.flyby=true;tr2.flybyExt=!!nextTr1;
   const extWin=nextTr1?nextTr1.T:deadline;
   const reachF=Math.min(fullL,(extWin-tr2.T)*CRUISE);
   tr2.flyReach=Math.max(0,reachF-leg0);
   let si5=0;while(si5<cumL.length-2&&cumL[si5+1]<tr2.flyReach)si5++;
   const u5=Math.max(0,Math.min(1,(tr2.flyReach-cumL[si5])/Math.max(1e-3,cumL[si5+1]-cumL[si5])));
   const A5=bent[si5],B6=si5+1<bent.length?bent[si5+1]:arrEye;
   const lastSt=[A5[0]+(B6[0]-A5[0])*u5,A5[1]+(B6[1]-A5[1])*u5,A5[2]+(B6[2]-A5[2])*u5];
   tr2.flybyEye=[...lastSt];
   tr2.flybyAim=[...dest];
   tr2.wps=tr2.wps.filter((w2,m3)=>cumL[m3+1]<=tr2.flyReach);
   // The framing pass ran BEFORE this decision: re-base the arrival shot
   // and its run on the flyby landing.
   arrShot.camera.start={eye:[...tr2.flybyEye],aim:[...tr2.flybyAim]};
   arrShot.camera.end={eye:[...tr2.flybyEye],aim:[...tr2.flybyAim]};}
  // Waypoint timing: cruise-speed proportional; flyby scales to its reach.
  const win=tr2.arrivalAt-tr2.T;
  const SH=(PAIR[tr2.pair]||{}).sharp;tr2.sharp=!!SH;
  const gap=SH?SHARP.gap:Math.min(.9,Math.max(.6,(legs.at(-1)||1)/CRUISE));
  tr2.wps.forEach((w,m2)=>{const fr=tr2.flyby&&tr2.flyReach>0?cumL[m2+1]/tr2.flyReach:cumL[m2+1]/totalL;
   {const r=tr2.sharp?SHARP.ease:.5,sr=r/(2*(1-r/2)),uf=fr<sr?Math.sqrt(2*r*(1-r/2)*fr):fr*(1-r/2)+r/2; // R02d: accelerate out of the hold, then cruise
    w.t=tr2.T+(tr2.flyby?(tr2.flybyExt?win:Math.max(.4,win-.35)):Math.max(.4,win-gap))*uf;}
   const st2=tr2.st&&tr2.st[m2];
   w.aim=st2&&st2.length>=6?[st2[3],st2[4],st2[5]]:(m2===0?w.aim:[...dest]);});
 }
 // --- ONE global continuous journey: welded keys.
 const gkeys=[];let first=true;
 shots.forEach((s,i)=>{
  const tr=transfers.find(x=>i>=x.firstIdx&&i<=x.arrivalIdx);
  const next=shots[i+1];
  const startsTransfer=next&&next.scene!==s.scene;
  // R02d fast direction: corridors land early, so every later shot of the
  // run gets its own keys (start, quick zoom, settle) on its narration word.
  const at=tr?Math.max(tr.arrivalAt,tr.T):-1;
  const arrHere=tr&&!tr.flybyExt&&at>=s.start-1e-6&&(at<s.end||i===tr.arrivalIdx);
  if(arrHere)tr.arrShotIdx=i;
  const landed=!tr||(!tr.flyby&&s.start>=at+.3);
  if(first){gkeys.push({t:s.start,eye:[...s.camera.start.eye],aim:[...s.camera.start.aim]});first=false;}
  else if(landed&&s.start-gkeys.at(-1).t>.25)
   gkeys.push({t:s.start,eye:[...s.camera.start.eye],aim:[...s.camera.start.aim]});
  if(tr&&i===tr.firstIdx)tr.wps.forEach(w=>gkeys.push(w));
  if(arrHere){
   const fromEnd=at>=s.end-.45; // too little shot left to move after landing: land on the END pose
   gkeys.push(tr.flyby
    ?{t:at,eye:[...tr.flybyEye],aim:[...tr.flybyAim]}
    :{t:at,eye:[...(fromEnd?s.camera.end.eye:shots[tr.firstIdx].camera.start.eye)],
      aim:[...(fromEnd?s.camera.end.aim:shots[tr.firstIdx].camera.start.aim)]});}
  // quick zoom: most of the shot's move lands in its first ~0.4 s, then it settles
  {const q=Math.min(.7,(s.end-s.start)*.5),tq=s.start+q;
   if(!startsTransfer&&s.end-s.start>.8&&(landed||(arrHere&&!tr.flyby&&tq>at+.25))&&s.camera.move!=='hold'){
    const f=QUICK,L=(a,b)=>a.map((v,j)=>v+(b[j]-v)*f);
    gkeys.push({t:tq,eye:L(s.camera.start.eye,s.camera.end.eye),aim:L(s.camera.start.aim,s.camera.end.aim)});}}
  if(startsTransfer&&transfers.some(x=>x.firstIdx===i+1)){
   const tr3=transfers.find(x=>x.firstIdx===i+1);
   // The egress look matches the corridor's own first look (no snap) —
   // UNLESS this shot is the arrival shot of an active corridor: then the
   // egress keeps the corridor's landing look and the NEXT corridor turns
   // (bounded-rate) after egress; two writers must never fight in one shot.
   let eAim;
   if(tr&&arrHere&&!tr.flybyExt&&!tr3.wps[0])
    eAim=tr.flyby?[...tr.flybyAim]:[...(tr.wps.at(-1)?.aim||s.camera.end.aim)];
   else eAim=tr3.wps[0]?[...tr3.wps[0].aim]:[...s.camera.end.aim];
   {const ea=s.camera.end,ex=tr3.egressActual||ea.eye,u1=ea.aim.map((v,j)=>v-ea.eye[j]),u2=eAim.map((v,j)=>v-ex[j]);
    const ang=Math.acos(clamp((u1[0]*u2[0]+u1[1]*u2[1]+u1[2]*u2[2])/((Math.hypot(...u1)*Math.hypot(...u2))||1),-1,1));
    const hd=tr3.sharp?Math.max(SHARP.hold,Math.min(.3,ang/SHARP.div)):Math.min(s.end-s.start-.1,Math.max(.32,ang/1.4)); // hold the subject, then one crisp turn sized to its angle
    if(!arrHere)gkeys.push({t:s.end-hd,tag:1,eye:[...s.camera.end.eye],aim:[...s.camera.end.aim]});}
   gkeys.push({t:s.end,tag:1,eye:[...(tr3.egressActual||tr3.wps[0]?.eye||s.camera.end.eye)],aim:[...eAim]});
  }
  else if(landed||arrHere)
   gkeys.push({t:s.end,eye:[...s.camera.end.eye],aim:[...s.camera.end.aim]});
 });
 gkeys.sort((a,b)=>a.t-b.t);
 const ded=[gkeys[0]];
 for(const k of gkeys.slice(1)){if(k.t-ded.at(-1).t<.02){if(k.t>ded.at(-1).t)ded[ded.length-1]=k;}else ded.push(k);}
 // Bounded-rate turn passes (~.42 rad/s): entry + exit looks.
 const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const bearingOf=k=>{const dx=k.eye[0]-k.aim[0],dy=k.eye[1]-k.aim[1],dz=k.eye[2]-k.aim[2];return[Math.atan2(dx,dz),Math.asin(Math.max(-1,Math.min(1,dy/(Math.hypot(dx,dy,dz)||1))))];};
 const aimAt=(k,yaw,pitch,r2)=>{const l=r2;return[k.eye[0]+Math.cos(pitch)*Math.sin(yaw)*l,k.eye[1]+Math.sin(pitch)*l,k.eye[2]+Math.cos(pitch)*Math.cos(yaw)*l];};
 const turnPass=(T,target,floor,cap=3.6,rate=TURN_RATE)=>{
  const ei=ded.findIndex(k=>Math.abs(k.t-T)<.03);
  if(ei<1)return floor;
  const b0=bearingOf(ded[ei]);
  const v1=[target[0]-ded[ei].eye[0],target[1]-ded[ei].eye[1],target[2]-ded[ei].eye[2]];
  const r1=Math.hypot(...v1)||8;
  const b1=[Math.atan2(v1[0],v1[2]),Math.asin(Math.max(-1,Math.min(1,v1[1]/r1)))];
  const dy=Math.abs(wrapA(b1[0]-b0[0]))+Math.abs(b1[1]-b0[1]);
  if(dy<.25)return Math.max(floor,ded[ei].t);
  const need=Math.min(cap,dy/rate);
  let j0=ei;
  while(j0>0&&T-ded[j0-1].t<need&&T-ded[j0-1].t>1e-3&&ded[j0-1].t>floor)j0--;
  const t0=ded[j0].t;
  for(let j=j0+1;j<=ei;j++){
   const k=ded[j];
   if(k.tag)continue;
   const f=Math.min(1,(k.t-t0)/Math.max(.2,T-t0));
   const v0=[k.aim[0]-k.eye[0],k.aim[1]-k.eye[1],k.aim[2]-k.eye[2]];
   const r=Math.hypot(...v0)||8;
   const ba=[Math.atan2(v0[0],v0[2]),Math.asin(Math.max(-1,Math.min(1,v0[1]/r)))];
   const vb=[target[0]-k.eye[0],target[1]-k.eye[1],target[2]-k.eye[2]];
   const rb=Math.hypot(...vb)||8;
   const bb=[Math.atan2(vb[0],vb[2]),Math.asin(Math.max(-1,Math.min(1,vb[1]/rb)))];
   const yaw=ba[0]+wrapA(bb[0]-ba[0])*f,pitch=ba[1]+(bb[1]-ba[1])*f;
   k.aim=aimAt(k,yaw,pitch,r);
  }
  return Math.max(floor,t0);
 };
 let floor2=-1;
 for(const tr2 of transfers){
  const entryTarget=tr2.wps.length?tr2.wps[0].aim:tr2.dest;
  floor2=turnPass(tr2.T,entryTarget,floor2,tr2.sharp?.25:.6,tr2.sharp?SHARP.turn:TURN_RATE);
  const arrShot=shots[tr2.firstIdx];
  if(!(tr2.flyby&&tr2.flybyExt))floor2=turnPass(tr2.arrivalAt,arrShot.camera.start.aim,Math.max(floor2,tr2.T-.5));
 }
 // Subdivision: the whole journey stays under cruise speed.
 const out=[];
 for(let i2=0;i2<ded.length-1;i2++){
  const a=ded[i2],b=ded[i2+1],dt2=Math.max(1e-4,b.t-a.t);
  const te2=Math.hypot(b.eye[0]-a.eye[0],b.eye[1]-a.eye[1],b.eye[2]-a.eye[2]);
  const ta2=Math.hypot(b.aim[0]-a.aim[0],b.aim[1]-a.aim[1],b.aim[2]-a.aim[2]);
  const ease=!!a.tag&&!b.tag,easeIn=!a.tag&&!!b.tag&&dt2>.6; // walks leave a held pose from rest
  const n=Math.min(240,Math.ceil(Math.max(te2/(6.5*dt2),ta2/(6.5*dt2),easeIn?dt2/.06:1,1)));
  out.push(a);
  for(let j=1;j<n;j++){const q=j/n;
   const s2=ease?1-Math.pow(1-q,1.3):easeIn?Math.pow(q,1.6):q;
   out.push({t:a.t+dt2*q,tag:1,
    eye:[a.eye[0]+(b.eye[0]-a.eye[0])*s2,a.eye[1]+(b.eye[1]-a.eye[1])*s2,a.eye[2]+(b.eye[2]-a.eye[2])*s2],
    aim:[a.aim[0]+(b.aim[0]-a.aim[0])*s2,a.aim[1]+(b.aim[1]-a.aim[1])*s2,a.aim[2]+(b.aim[2]-a.aim[2])*s2]});}
 }
 out.push(ded.at(-1));
 // Angular-rate relaxation: split any segment turning faster than ~.2 rad/s.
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
 // View-ray clamp on the dense chain: no rendered view pierces a solid.
 for(const k of out){
  let bestT=1;
  for(const c of COLLIDERS){const t=segHitT(k.eye,k.aim,c);if(t!==null&&t<bestT)bestT=t;}
  if(bestT<1){const ray=[k.aim[0]-k.eye[0],k.aim[1]-k.eye[1],k.aim[2]-k.eye[2]];
   const len=Math.hypot(...ray)||1;
   const f=Math.max(.45,bestT*.94,Math.min(1,6/len));
   k.aim=[k.eye[0]+ray[0]*f,k.eye[1]+ray[1]*f,k.eye[2]+ray[2]*f];}
 }
 const te=chainTangents(out,k=>k.eye),ta=chainTangents(out,k=>k.aim);
 GLOBAL={keys:out,te,ta,runs,transfers,fullLs:transfers.map(tr=>tr.fullL)};
 {const events=[];
  const sharpEv=[];for(const tr of transfers)if(tr.sharp){sharpEv.push(tr.T);sharpEv.push(tr.arrivalAt);}
  for(const tr of transfers){events.push(tr.T);if(!tr.flybyExt)events.push(tr.arrivalAt);
}
  for(const sh of shots)if(accent(sh.trigger)==='punch')events.push(sh.start);
  const holds=runs.map((r,ri)=>{const tin=transfers.find(x=>x.arrivalRunIdx===ri),tout=transfers.find(x=>x.prevRunIdx===ri);
   const last=r.shots.at(-1),hd=Math.min(.5,(last.end-last.start)*.4);
   const a=tin?(tin.flybyExt?tin.T+.8:Math.max(tin.arrivalAt,tin.T)):r.start,d=tout?last.end-.75:r.end;
   const P=[...(HOLD_SUBJECT[r.shots[0].scene]||(tin&&tin.dest?tin.dest:r.anchor.aim))];let dd=d;
   // release the lock before the raw path has turned far from the subject (no snap-back)
   for(let t=a+.2;t<d;t+=1/24){const q=rawPose(t),u=[0,1,2].map(k=>q.aim[k]-q.eye[k]),v=[0,1,2].map(k=>P[k]-q.eye[k]);
    const c=(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/(Math.hypot(...u)*Math.hypot(...v)||1);if(c<Math.cos(.45)){dd=Math.max(a+.3,t-.5);break;}}
   const lead=tout&&LEADS[tout.pair];if(lead)return{a,d:tout.T-lead.pre,p:P,ro:lead.ro};
   return{a,d:dd,p:P};}).filter(H=>H.d-H.a>.3);
  // transfer leads: from late in the departing run the view finds the destination subject
  for(const tr of transfers){const lead=LEADS[tr.pair];if(lead)holds.push({a:tr.T-lead.pre+lead.ro*.5,d:tr.arrivalAt,p:[...tr.dest],ri:lead.ro,ro:.8});}
  if(!HOLDS_ON)holds.length=0;
  GLOBAL.holds=holds;GLOBAL.events=events;GLOBAL.sharpEv=sharpEv;GLOBAL.table=buildSmoothTable(shots.at(-1).end,events,holds,sharpEv);}
 return runs;}
let GLOBAL=null;
export function globalKeys(){return GLOBAL?{keys:GLOBAL.keys,transfers:GLOBAL.transfers,runs:GLOBAL.runs,holds:GLOBAL.holds}:null;}
export function shotAt(shots,t){let i=0;while(i<shots.length-1&&t>=shots[i+1].start)i++;return shots[i];}
// R02c smoothness pass: the authored chain is sampled at 60 Hz and filtered
// with a zero-phase Gaussian whose width varies over time. Holds and
// mid-flight get a wide kernel (soft, floating moves); near EVENTS -
// journey departures, arrivals and punch words - the kernel narrows so the
// move there is crisp and a hold never starts turning before its shot ends.
// Eye and AIM POINT are filtered (aim points sit on the subject, so the
// subject stays pinned in frame). Near the fuselage skin the eye keeps a
// tight line so window fly-throughs never cut a corner.
// R02d fast direction: quick corridors, quick zooms, light smoothing.
const CRUISE=18,MINFLY=1.2,TURN_RATE=.7,QUICK=.62,HOLDS_ON=false;
const MARGIN={hole:.12};
const PAIR={'exterior>closeup':{v:10,min:1.5},'sky>cutaway':{v:13},
 // R02f: SOME location changes are sharp - a whip turn and a snap flight
 'cabin>cutaway':{v:34,min:.7,sharp:1},'hole>sky':{v:34,min:.7,sharp:1},'mist>myths':{v:30,min:.55,sharp:1},'cutaway>closeup':{v:34,min:.9,sharp:1}};
const SHARP={turn:4.5,ease:.12,hold:.1,div:7,sig:.035,reach:.5,gap:.35}; // slower where the path threads a window or swings round the stack
const ANCHOR={'059-closeup':[[4.7,2.95,-2.6],[3.6,2.5,-6.55]]}; // land just inside the hero window, already facing it
const MD=[.1,.16,1],WD=[.22,.14,1],HD=[.12,.24,1],HH=[3.6,1.91,-6.69],HC=[30,1.1,-40.4]; // hero-window bleed hole, cutaway bleed hole
const FOCUS={
 '002-exterior':{a:[3.6,2.5,7.6],d:7},'003-exterior':{a:[3.6,2.3,7.62],d:4},
 '005-closeup':{a:HH,d:1.25,dir:HD},'006-closeup':{a:[3.6,2.5,-6.55],d:3.3,dir:WD},'007-closeup':{a:HH,d:1.5,dir:HD},'008-closeup':{a:[3.6,2.5,-6.55],d:4.6,dir:WD},
 '012-cabin':{a:[3.6,2.5,-6.55],d:4.2},
 '016-cutaway':{a:[30,3,-41],d:10.5},'017-cutaway':{a:[30,3,-41],d:8.5},'018-cutaway':{a:[30,3,-41],d:7.5},
 '019-cutaway':{a:[30,3,-41],d:10,dir:[1,.28,.42]},'020-cutaway':{a:[30,3,-41],d:8.6,dir:[1,.22,.3]},
 '021-cutaway':{a:[30,3,-44.4],d:7.6,dir:[.8,.3,.7]},'022-cutaway':{a:[30,3,-44.4],d:6.6,dir:[.8,.3,.7]},
 '023-cutaway':{a:[30,3,-41],d:11.5},'024-cutaway':{a:[30,3,-41],d:10.5},'025-cutaway':{a:[30,3,-37.4],d:5.2,dir:[.5,.3,1]},
 '027-hole':{a:HC,d:.95},'028-hole':{a:HC,d:.62},'029-hole':{a:HC,d:.56},'030-hole':{a:HC,d:.7},'031-hole':{a:HC,d:1.0},'032-hole':{a:[30,1.6,-40.4],d:2.6,dir:[.8,.3,.6]},
 '036-sky':{a:[10,20.6,-66.4],d:10},'037-sky':{a:[10,20.6,-66.4],d:13},'038-sky':{a:[10,20.6,-66.4],d:22},'039-sky':{a:[30,3.2,-41],d:31}, // the dive turn starts a shot early
 '042-cutaway':{a:HC,d:1.7},'043-cutaway':{a:[30,2.4,-39.4],d:7.2,dir:[1,.25,.45]},'044-cutaway':{a:[30,2.6,-39.4],d:8.4,dir:[1,.25,.45]},
 '045-cutaway':{a:[30,3,-41],d:10.5},'046-cutaway':{a:[30,3,-42.6],d:10,dir:[.4,.25,1]},
 '049-mist':{a:[30,2.6,-42.4],d:8,dir:MD},'050-mist':{a:[30,2.6,-42.4],d:6.8,dir:MD},'051-mist':{a:[30,2.4,-42.4],d:6.2,dir:MD},'052-mist':{a:[30,2.7,-42.4],d:7.4,dir:MD},
 '054-myths':{a:[46,4.2,-40.9],d:15},'055-myths':{a:[46,6.6,-40.9],d:10},'056-myths':{a:[46,4.0,-40.9],d:10},'057-myths':{walkAim:[46,1.6,-40.9]},'040-sky':{walkAim:[30,3.2,-41]},
 '064-closeup':{a:[3.6,2.5,-6.55],d:3,dir:WD},'065-closeup':{a:HH,d:1.05,dir:HD},'066-closeup':{a:HH,d:.8,dir:HD},'067-closeup':{a:[3.6,2.5,-6.55],d:4.2,dir:WD}};
const HOLD_SUBJECT={cabin:[3.9,2.55,-6.55]}; // R02c: cabin view keeps the hero window in frame
const LEADS={'sky>cutaway':{pre:2.3,ro:1.1}}; // R02c: keep the subject in frame through the dive
const SMOOTH={hz:60,eye:.36,aim:.45,min:.18,reach:2.2,tight:.05};
function buildSmoothTable(end,events,holds,sharpEv=[]){
 const h=1/SMOOTH.hz,N=Math.ceil(end/h)+1,E=new Float64Array(N*3),A=new Float64Array(N*3);
 const ramp=.8,rOut=.7,sm=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
 for(let i=0;i<N;i++){const t=Math.min(end,i*h),p=rawPose(t);E.set(p.eye,i*3);
  // subject lock: inside a run's hold window the view turns onto its subject
  const rd=[p.aim[0]-p.eye[0],p.aim[1]-p.eye[1],p.aim[2]-p.eye[2]],rl=Math.hypot(...rd)||1;let W=0,d=[0,0,0],L=0;
  for(const H of holds){const ri=H.ri??ramp,ro=H.ro??rOut;if(t>H.a-ri&&t<H.d+ro){const ww=Math.min(sm((t-H.a+ri)/ri),sm((H.d+ro-t)/ro));if(ww<=0)continue;
   const sd=[H.p[0]-p.eye[0],H.p[1]-p.eye[1],H.p[2]-p.eye[2]],sl=Math.hypot(...sd)||1;W+=ww;L+=ww*sl;for(let k=0;k<3;k++)d[k]+=ww*sd[k]/sl;}}
  if(W>0){const Wc=Math.min(1,W),f=Wc/W;d=d.map((v,k)=>v*f+rd[k]/rl*(1-Wc));const dl=Math.hypot(...d)||1,LL=L*f+rl*(1-Wc);
   A.set([0,1,2].map(k=>p.eye[k]+d[k]/dl*LL),i*3);}
  else A.set(p.aim,i*3);}
 // time to the nearest event -> local kernel width
 const ev=[...events].sort((a,b)=>a-b);
 const dist=t=>{let d=1e9;for(const e of ev)d=Math.min(d,Math.abs(t-e));return d;};
 const sh=[...sharpEv].sort((a,b)=>a-b),dSh=t=>{let d=1e9;for(const e of sh)d=Math.min(d,Math.abs(t-e));return d;};
 const sigAt=(base)=>{const o=new Float64Array(N);for(let i=0;i<N;i++){const t=i*h;o[i]=Math.max(SMOOTH.min,Math.min(base,dist(t)/SMOOTH.reach));}
  // the width itself varies smoothly
  const r=Math.round(.25*SMOOTH.hz),q=new Float64Array(N);for(let i=0;i<N;i++){let s2=0,c=0;for(let k=-r;k<=r;k++){const j=i+k;if(j<0||j>=N)continue;s2+=o[j];c++;}q[i]=s2/c;}
  if(sh.length)for(let i=0;i<N;i++)q[i]=Math.min(q[i],Math.max(SHARP.sig,dSh(i*h)/SHARP.reach)); // sharp location changes stay crisp
  return q;};
 const blurV=(src,sig)=>{const out=new Float64Array(src.length);
  for(let i=0;i<N;i++){const sg=sig[i],r=Math.ceil(sg*3*SMOOTH.hz);let ws=0,x=0,y=0,z=0;
   for(let k=-r;k<=r;k++){const j=i+k;if(j<0||j>=N)continue;const w=Math.exp(-.5*(k*h/sg)**2);ws+=w;x+=src[j*3]*w;y+=src[j*3+1]*w;z+=src[j*3+2]*w;}
   out[i*3]=x/ws;out[i*3+1]=y/ws;out[i*3+2]=z/ws;}
  return out;};
 const sE=sigAt(SMOOTH.eye),sA=sigAt(SMOOTH.aim),sT=new Float64Array(N).fill(SMOOTH.tight);
 for(let i=0;i<N;i++)sT[i]=Math.min(sT[i],sE[i]);
 const Eb=blurV(E,sE),Et=blurV(E,sT),As=blurV(A,sA);
 const near=new Float64Array(N);
 for(let i=0;i<N;i++){const x=E[i*3],y=E[i*3+1],z=Math.abs(E[i*3+2]);near[i]=(Math.abs(x)<17&&y>-.5&&y<6&&z>4.6&&z<14)?1:0;}
 const nb=new Float64Array(N);{const r=Math.round(.3*SMOOTH.hz*3);for(let i=0;i<N;i++){let ws=0,v=0;for(let k=-r;k<=r;k++){const j=i+k;if(j<0||j>=N)continue;const w=Math.exp(-.5*(k*h/.3)**2);ws+=w;v+=near[j]*w;}nb[i]=v/ws;}}
 const Es=new Float64Array(N*3);
 for(let i=0;i<N;i++){const k=Math.min(1,nb[i]*2.2),kk=k*k*(3-2*k);for(let d=0;d<3;d++)Es[i*3+d]=Eb[i*3+d]+(Et[i*3+d]-Eb[i*3+d])*kk;}
 return{h,N,E:Es,A:As,end};}
export function cameraPose(shot,t,_presets,runs){
 const S=GLOBAL.table;
 if(!S){const p=rawPose(t);return{...p,u:clamp((t-shot.start)/(shot.end-shot.start)),run:shot.run,focus:null,roll:0,move:shot.camera.move};}
 const x=clamp(t,0,S.end)/S.h,i=Math.min(S.N-2,Math.floor(x)),f=x-i;
 const lerp=(B)=>[0,1,2].map(d=>B[i*3+d]+(B[(i+1)*3+d]-B[i*3+d])*f);
 return{eye:lerp(S.E),aim:lerp(S.A),u:clamp((t-shot.start)/(shot.end-shot.start)),run:shot.run,focus:null,roll:0,move:shot.camera.move};}
function rawPose(t){
 const G=GLOBAL,ks=G.keys;
 let i=0;while(i<ks.length-2&&t>=ks[i+1].t)i++;
 const a=ks[i],b=ks[i+1],dt=Math.max(1e-4,b.t-a.t),clock=clamp((t-a.t)/dt);
 const da=Math.hypot(a.eye[0]-a.aim[0],a.eye[1]-a.aim[1],a.eye[2]-a.aim[2]);
 const db=Math.hypot(b.eye[0]-b.aim[0],b.eye[1]-b.aim[1],b.eye[2]-b.aim[2]);
 const travel=Math.hypot(b.eye[0]-a.eye[0],b.eye[1]-a.eye[1],b.eye[2]-a.eye[2]);
 let eye,aim;
 if(da>4&&db>4&&(travel>5||Math.max(da/db,db/da)>=2.2)&&Number.isFinite(Math.log(db/da))){
  aim=hermite3(a.aim,b.aim,G.ta[i],G.ta[i+1],dt,smooth(clock));
  const d0=new T.Vector3(...a.eye).sub(new T.Vector3(...a.aim)).normalize();
  const d1=new T.Vector3(...b.eye).sub(new T.Vector3(...b.aim)).normalize();
  const u=opticalParameter(smooth(clock),Math.min(da,db),Math.max(da,db));
  const rot=Math.acos(clamp(d0.dot(d1),-1,1));
  const axis=new T.Vector3().crossVectors(d0,d1);
  eye=hermite3(a.eye,b.eye,G.te[i],G.te[i+1],dt,smooth(clock));
  if(axis.lengthSq()>1e-8&&rot>1e-4){
   const aimV=new T.Vector3(...aim);
   const dR=d0.clone().applyAxisAngle(axis.normalize(),rot*u);
   const r0=da,r1=db,r=r0+(r1-r0)*u;
   eye=aimV.clone().addScaledVector(dR,r).toArray();
  }
 }else{
  eye=hermite3(a.eye,b.eye,G.te[i],G.te[i+1],dt,smooth(clock));
  aim=hermite3(a.aim,b.aim,G.ta[i],G.ta[i+1],dt,smooth(clock));
 }
 const sway=(Math.sin(t*.7)+Math.sin(t*1.13))*.022;
 eye=eye.map((v,j)=>v+(j===1?sway*.6:sway));
 return{eye,aim};}
export function rawPoseAt(t){return rawPose(t);}
