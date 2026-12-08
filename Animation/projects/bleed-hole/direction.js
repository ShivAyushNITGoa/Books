import{T}from'./world/geometry.js';
// ============================================================================
// The Tiny Hole - camera direction R03 (rewritten from scratch, 2026-11-22).
//
// ONE continuous camera through one persistent world, two kinds of motion:
//  * SAME LOCATION - the camera glides through one framing per shot on a
//    time-based cardinal spline (C1: it never stops between beats and never
//    snaps). Each framing is what that shot's narration names (FOCUS).
//  * NEW LOCATION - a fast corridor flight (0.55-1.8 s) on a centripetal
//    Catmull-Rom path through authored stations, timed with a minimum-jerk
//    profile (eases out of the dwell, peaks, eases into the next dwell). The
//    whole turn is compressed inside the flight, so location changes are
//    quick and crisp while same-location motion stays soft.
// No post-filter: every pose is analytic, deterministic and seekable.
// ============================================================================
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
// Framing vocabulary: first framing of a run = variant fitted to its box.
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
const MARGIN={hole:.12};
// Corridor stations between locations (eye positions only; the look is
// computed in flight). Window fly-throughs are threaded with dense stations.
const STATIONS={
 'exterior>closeup':[[3.7,2.75,12.5],[3.75,2.8,9.4],[3.9,2.9,5.2]],      // in through a +z window, across the aisle
 'closeup>cabin':[[1.0,3.5,1.0]],                                          // ease back over the seats
 'cabin>cutaway':[[3.6,2.6,-5.2],[3.62,2.6,-7.0],[3.9,2.75,-9.6],[12,3.4,-18],[22,4.2,-28]], // dive THROUGH the hero window
 'cutaway>hole':[[34.2,2.0,-38.9],[32.4,1.6,-39.3]],                       // slip in from the open side, between the panes
 'hole>sky':[[33.2,2.2,-39.2],[34.8,6.5,-41],[30,14.5,-47]],                // out the open side, then climb
 'sky>cutaway':[[21,15,-53],[37,10.5,-53],[46.5,7.2,-40]],                     // swing round the east side: never see the panes from behind
 'cutaway>mist':[],
 'mist>myths':[[40,5.2,-33.5]],
 'myths>cutaway':[[40.5,5.6,-31.2]],
 'cutaway>closeup':[[22,4.6,-25],[8.5,3.3,-14],[3.7,2.65,-11.8],[3.64,2.64,-9.4],[3.62,2.63,-7.3],[3.9,2.72,-5.0]]}; // back in through the hero window, eyes outward
// When in the flight the look swings from the old subject to the new one
// (fraction of the flight). Backing in through the hero window keeps eyes on
// the stack until the window has been passed, then finds the window.
const ROT={'cutaway>closeup':[.78,1],'sky>cutaway':[0,.45]}; // sky>cutaway: lock onto the panes early, then orbit round them
const PACE={cruise:30,minFly:.55,maxFly:1.8,maxStretch:2.6,flightTurn:.26,lead:.35,minDwell:.35,turnPeak:7.2,keyAt:.45};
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
const ACCENTS={hole:'punch',mistake:'punch',tiny:'punch',bleed:'punch',smallest:'punch',crack:'punch',aircraft:'pull',outside:'pull',pressure:'pull',important:'pull',climbs:'rise',glass:'push',layers:'arc'};
const accent=w=>ACCENTS[String(w||'').toLowerCase().replace(/[^a-z-]/g,'')];
const MD=[.1,.16,1],WD=[.22,.14,1],HD=[.12,.24,1],HH=[3.6,1.91,-6.69],HC=[30,1.1,-40.4]; // hero-window hole, cutaway hole
// Narration focus: what each shot's words name, as the framing it lands on.
const FOCUS={
 '002-exterior':{a:[3.6,2.5,7.6],d:7},'003-exterior':{a:[3.6,2.3,7.62],d:4},
 '005-closeup':{a:HH,d:1.25,dir:HD},'006-closeup':{a:[3.6,2.5,-6.55],d:3.3,dir:WD},'007-closeup':{a:HH,d:1.5,dir:HD},'008-closeup':{a:[3.6,2.5,-6.55],d:4.6,dir:WD},
 '012-cabin':{a:[3.6,2.5,-6.55],d:4.2},
 '016-cutaway':{a:[30,3,-41],d:10.5},'017-cutaway':{a:[30,3,-41],d:8.5},'018-cutaway':{a:[30,3,-41],d:7.5},
 '019-cutaway':{a:[30,3,-41],d:10,dir:[1,.28,.42]},'020-cutaway':{a:[30,3,-41],d:8.6,dir:[1,.22,.3]},
 '021-cutaway':{a:[30,3,-44.4],d:7.6,dir:[.8,.3,.7]},'022-cutaway':{a:[30,3,-44.4],d:6.6,dir:[.8,.3,.7]},
 '023-cutaway':{a:[30,3,-41],d:11.5},'024-cutaway':{a:[30,3,-41],d:10.5},'025-cutaway':{a:[30,3,-37.4],d:5.2,dir:[.5,.3,1]},
 '027-hole':{a:HC,d:.95},'028-hole':{a:HC,d:.62},'029-hole':{a:HC,d:.56},'030-hole':{a:HC,d:.7},'031-hole':{a:HC,d:1.0},'032-hole':{a:[30,1.6,-40.4],d:2.6,dir:[.8,.3,.6]},
 '036-sky':{a:[10,20.6,-66.4],d:10},'037-sky':{a:[10,20.6,-66.4],d:13},'038-sky':{a:[10,20.6,-66.4],d:22},'039-sky':{a:[10,20.6,-66.4],d:26},
 '041-cutaway':{a:HC,d:6,dir:[1.1,.6,1.2]},'042-cutaway':{a:HC,d:1.7,dir:[1.1,.6,1.2]}, // land straight on the hole, then only ease out
'043-cutaway':{a:[30,2.4,-39.4],d:7.2,dir:[1,.25,.45]},'044-cutaway':{a:[30,2.6,-39.4],d:8.4,dir:[1,.25,.45]},
 '045-cutaway':{a:[30,3,-41],d:10.5},'046-cutaway':{a:[30,3,-42.6],d:10,dir:[.4,.25,1]},
 '049-mist':{a:[30,2.6,-42.4],d:8,dir:MD},'050-mist':{a:[30,2.6,-42.4],d:6.8,dir:MD},'051-mist':{a:[30,2.4,-42.4],d:6.2,dir:MD},'052-mist':{a:[30,2.7,-42.4],d:7.4,dir:MD},
 '054-myths':{a:[46,4.2,-40.9],d:15},'055-myths':{a:[46,6.6,-40.9],d:10},'056-myths':{a:[46,4.0,-40.9],d:10},'057-myths':{a:[46,1.5,-40.9],d:9.5},
 '064-closeup':{a:[3.6,2.5,-6.55],d:3,dir:WD},'065-closeup':{a:HH,d:1.05,dir:HD},'066-closeup':{a:HH,d:.8,dir:HD},'067-closeup':{a:[3.6,2.5,-6.55],d:4.2,dir:WD}};
const ANCHOR={'059-closeup':[[4.7,2.95,-2.6],[3.6,2.5,-6.55]],'048-mist':[[31.4,3.9,-35.2],[30,2.6,-42.4]]};
// ---------------------------------------------------------------- vectors
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l];},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const lerp=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const minJerk=u=>{u=clamp(u);return u*u*u*(10-15*u+6*u*u);};
function slerpDir(a,b,u){const c=clamp(dot(a,b),-1,1),th=Math.acos(c);if(th<1e-5)return[...a];
 if(Math.PI-th<1e-3){const ax=norm(Math.abs(a[1])<.9?[-a[2],0,a[0]]:[1,0,0]);const s=Math.sin(Math.PI*u),k=Math.cos(Math.PI*u);return norm(add(mul(a,k),mul(ax,s)));}
 const s=Math.sin(th);return norm(add(mul(a,Math.sin((1-u)*th)/s),mul(b,Math.sin(u*th)/s)));}
// ---------------------------------------------------------------- framings
function framePass(runs){
 for(const run of runs){let prev=null;
  run.shots.forEach((shot,si)=>{
   const box=BOXES[run.scene].map(c=>[...c]),mg=MARGIN[run.scene]??1;let f;
   if(si===0){const A=ANCHOR[shot.id],[e,a]=A||FRAMINGS[run.scene][shot.variant%FRAMINGS[run.scene].length];
    f=A?{eye:[...e],aim:[...a]}:fit(e,a,box,1.5,mg);}
   else{const k=clamp(shot.end-shot.start,.55,1.1),mv=accent(shot.trigger)||'push',d=sub(prev.eye,prev.aim),dist=len(d),fwd=norm(d);let e=[...prev.eye];
    if(mv==='push')e=add(e,mul(fwd,-dist*.14*k));
    else if(mv==='pull')e=add(e,mul(fwd,dist*.22*k));
    else if(mv==='punch')e=add(e,mul(fwd,-dist*.3*k));
    else if(mv==='rise')e=[e[0],e[1]+dist*.1*k,e[2]];
    else if(mv==='arc'){const th=(si%2?1:-1)*.2*k,c=Math.cos(th),s=Math.sin(th);e=[prev.aim[0]+d[0]*c-d[2]*s,e[1],prev.aim[2]+d[0]*s+d[2]*c];}
    f=mv==='punch'?{eye:e,aim:[...prev.aim]}:fit(e,prev.aim,box,2.2,mg);}
   const F=FOCUS[shot.id];
   if(F&&F.a&&!(si===0&&ANCHOR[shot.id])){const base=prev||f,dv=F.dir||sub(base.eye,F.a);f={eye:add(F.a,mul(norm(dv),F.d)),aim:[...F.a]};}
   shot.frame=f;shot.camera={start:f,end:f,move:accent(shot.trigger)||'glide'};prev=f;});}}
// One zoom direction per location (R03b): the shot-to-shot subject distance is
// replaced by its best monotone fit (weighted isotonic regression on log
// distance, pool-adjacent-violators), so a location either keeps pushing in
// or keeps easing out, never in-out-in. Framing direction and aim are kept.
function isotonic(y,w){const B=[];for(let i=0;i<y.length;i++){B.push({v:y[i],w:w[i],n:1});
  while(B.length>1&&B.at(-2).v>B.at(-1).v){const b=B.pop(),a=B.pop();B.push({v:(a.v*a.w+b.v*b.w)/(a.w+b.w),w:a.w+b.w,n:a.n+b.n});}}
 return B.flatMap(b=>Array(b.n).fill(b.v));}
function monotoneZoom(runs){
 for(const run of runs){const S=run.shots;if(S.length<2){run.zoomDir=-1;continue;}
  const y=S.map(s=>Math.log(len(sub(s.frame.eye,s.frame.aim)))),w=S.map((s,i)=>Math.max(.2,s.end-s.start)*(i?1:.25)); // the arrival framing yields: the flight lands at the scale the location keeps
  const up=isotonic(y,w),dn=isotonic(y.map(v=>-v),w).map(v=>-v);
  const err=f=>f.reduce((a,v,i)=>a+w[i]*(v-y[i])**2,0),pick=err(up)<err(dn)?up:dn;
  run.zoomDir=pick===up?1:-1;
  S.forEach((s,i)=>{const f=s.frame,d=norm(sub(f.eye,f.aim));s.frame={eye:add(f.aim,mul(d,Math.exp(pick[i]))),aim:[...f.aim]};s.camera={...s.camera,start:s.frame,end:s.frame};});}}
// ---------------------------------------------------------------- corridor path
function catmull(pts){ // centripetal Catmull-Rom, sampled densely with arc length
 const P=[add(pts[0],sub(pts[0],pts[1]||pts[0])),...pts,add(pts.at(-1),sub(pts.at(-1),pts.at(-2)||pts.at(-1)))];
 const S=[],per=24;
 for(let i=1;i<P.length-2;i++){const p0=P[i-1],p1=P[i],p2=P[i+1],p3=P[i+2];
  const t0=0,t1=t0+Math.sqrt(len(sub(p1,p0))||1e-4),t2=t1+Math.sqrt(len(sub(p2,p1))||1e-4),t3=t2+Math.sqrt(len(sub(p3,p2))||1e-4);
  for(let j=(i===1?0:1);j<=per;j++){const t=t1+(t2-t1)*j/per;
   const A1=add(mul(p0,(t1-t)/(t1-t0)),mul(p1,(t-t0)/(t1-t0))),A2=add(mul(p1,(t2-t)/(t2-t1)),mul(p2,(t-t1)/(t2-t1))),A3=add(mul(p2,(t3-t)/(t3-t2)),mul(p3,(t-t2)/(t3-t2)));
   const B1=add(mul(A1,(t2-t)/(t2-t0)),mul(A2,(t-t0)/(t2-t0))),B2=add(mul(A2,(t3-t)/(t3-t1)),mul(A3,(t-t1)/(t3-t1)));
   S.push(add(mul(B1,(t2-t)/(t2-t1)),mul(B2,(t-t1)/(t2-t1))));}}
 const cum=[0];for(let i=1;i<S.length;i++)cum.push(cum[i-1]+len(sub(S[i],S[i-1])));
 return{S,cum,L:cum.at(-1)};}
function along(path,s){const{S,cum}=path;s=clamp(s,0,path.L);let lo=0,hi=cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m;}
 const seg=cum[hi]-cum[lo]||1,u=(s-cum[lo])/seg;return{p:lerp(S[lo],S[hi],u),tan:norm(sub(S[hi],S[lo]))};}
// ---------------------------------------------------------------- compile
let GLOBAL=null;
export function compileDirection(shots){
 const runs=[];
 for(const shot of shots){let run=runs.at(-1);if(!run||run.scene!==shot.scene){run={id:runs.length,scene:shot.scene,start:shot.start,end:shot.end,shots:[]};runs.push(run);}run.end=shot.end;run.shots.push(shot);shot.run=run.id;}
 framePass(runs);monotoneZoom(runs);
 // flights: duration from path length and from the size of the turn
 const transfers=[];
 for(let ri=1;ri<runs.length;ri++){const A=runs[ri-1],B=runs[ri],pair=A.scene+'>'+B.scene,st=STATIONS[pair]||[];
  const dep=A.shots.at(-1).frame,arr=B.shots[0].frame;
  const pts=[dep.eye,...st,arr.eye];let L=0;for(let i=1;i<pts.length;i++)L+=len(sub(pts[i],pts[i-1]));
  const d0=norm(sub(dep.aim,dep.eye)),d1=norm(sub(arr.aim,arr.eye)),theta=Math.acos(clamp(dot(d0,d1),-1,1));
  const D=Math.max(clamp(L/PACE.cruise,PACE.minFly,PACE.maxFly),theta*1.875/(.72*PACE.turnPeak));
  const tr={pair,T:A.end,D,a:PACE.lead,st,theta,prevRunIdx:ri-1,arrivalRunIdx:ri,rot:ROT[pair]||[.05,.75]};
  // stretch the flight until its sharpest frame-to-frame turn is within the crisp limit
  prepFlight(tr,dep,arr);for(let it=0;it<4;it++){tr.t0=0;const pk=peakTurn(tr);if(pk<=PACE.flightTurn)break;tr.D=Math.min(PACE.maxStretch,tr.D*pk/PACE.flightTurn*1.02);}
  transfers.push(tr);}
 // dwell solver: every location keeps at least PACE.minDwell on screen
 for(let pass=0;pass<4;pass++)for(let ri=1;ri<runs.length-1;ri++){const tin=transfers[ri-1],tout=transfers[ri];
  const gap=(tout.T-tout.a*tout.D)-(tin.T+(1-tin.a)*tin.D);
  if(gap<PACE.minDwell){let need=PACE.minDwell-gap;
   const g1=(.85-tin.a)*tin.D,g2=(tout.a-.12)*tout.D,tot=Math.max(1e-6,g1+g2),take=Math.min(need,tot);
   tin.a+=take*g1/tot/tin.D;tout.a-=take*g2/tot/tout.D;need-=take;
   if(need>1e-6){const k=Math.max(.6,1-need/(tin.D*(1-tin.a)+tout.D*tout.a));tin.D=Math.max(.45,tin.D*k);tout.D=Math.max(.45,tout.D*k);}}}
 for(const tr of transfers){tr.t0=tr.T-tr.a*tr.D;tr.t1=tr.t0+tr.D;tr.departAt=tr.t0;tr.arrivalAt=tr.t1;}
 // dwell keys inside each location
 runs.forEach((run,ri)=>{const tA=ri?transfers[ri-1].t1:run.start,tB=ri<runs.length-1?transfers[ri].t0:run.end;
  const K=[{t:tA,eye:[...run.shots[0].frame.eye],aim:[...run.shots[0].frame.aim]}];
  run.shots.forEach((s,si)=>{if(si===0)return;const pk=K.at(-1);
   // big framing changes (zoom ratio, re-aim) get more time: same-location motion stays soft
   const dA=len(sub(pk.eye,pk.aim)),dB=len(sub(s.frame.eye,s.frame.aim)),turn=Math.acos(clamp(dot(norm(sub(pk.aim,pk.eye)),norm(sub(s.frame.aim,s.frame.eye))),-1,1));
   const need=.3+.45*Math.abs(Math.log(dB/dA))+.9*turn+.04*len(sub(s.frame.eye,pk.eye))/Math.max(1,Math.min(dA,dB));
   const kt=Math.min(s.end-.05,Math.max(s.start+clamp(PACE.keyAt*(s.end-s.start),.2,.55),pk.t+need));
   if(kt>pk.t+.25&&kt<tB-.2)K.push({t:kt,eye:[...s.frame.eye],aim:[...s.frame.aim]});});
  const last=run.shots.at(-1).frame,keyedLast=K.length>1&&K.at(-1).eye.every((v,j)=>v===last.eye[j]);
  // the dwell never parks: the final pose keeps drifting in on the last subject
  const endEye=keyedLast||K.length===1?lerp(last.eye,last.aim,run.zoomDir>0?-.06:.06):[...last.eye]; // drift continues the location's zoom direction
  K.push({t:Math.max(tB,K.at(-1).t+.05),eye:endEye,aim:[...last.aim]});
  for(let k=0;k<K.length;k++){const p=K[k-1],n=K[k+1];
   // a key much closer to its subject than its neighbours slows the dolly there (close = small moves read big)
   const dk=len(sub(K[k].eye,K[k].aim)),near=p&&n?clamp(2*dk/(len(sub(p.eye,p.aim))+len(sub(n.eye,n.aim))),.25,1):1;
   K[k].te=p&&n?mul(sub(n.eye,p.eye),.9*near/(n.t-p.t)):[0,0,0];K[k].ta=p&&n?mul(sub(n.aim,p.aim),.9*near/(n.t-p.t)):[0,0,0];}
  run.keys=K;run.dwellStart=tA;run.dwellEnd=K.at(-1).t;});
 // flight geometry from the real dwell end and arrival poses
 transfers.forEach((tr,i)=>{const A=runs[tr.prevRunIdx],B=runs[tr.arrivalRunIdx],dk=A.keys.at(-1),ak=B.keys[0];
  prepFlight(tr,dk,ak);
  tr.wps=tr.st.map(p=>{let best=0,bd=1e9;for(let j=0;j<tr.path.S.length;j++){const d=len(sub(tr.path.S[j],p));if(d<bd){bd=d;best=j;}}
   const sFrac=tr.path.cum[best]/(tr.path.L||1);let lo=0,hi=1;for(let it=0;it<30;it++){const m=(lo+hi)/2;if(minJerk(m)<sFrac)lo=m;else hi=m;}
   return{t:tr.t0+tr.D*lo,eye:[...p],aim:[...tr.dest],tag:1};});});
 // exported key list (tagged keys mark flight spans)
 const keys=[];
 runs.forEach((run,ri)=>{for(const k of run.keys)keys.push({t:k.t,eye:k.eye,aim:k.aim});
  const tr=transfers[ri];if(tr){keys[keys.length-1].tag=1;for(const w of tr.wps)keys.push(w);}});
 keys.sort((a,b)=>a.t-b.t);
 GLOBAL={runs,transfers,keys};
 for(const s of shots){const a=rawPose(s.start+1e-4),b=rawPose(s.end-1e-4);s.camera.start={eye:a.eye,aim:a.aim};s.camera.end={eye:b.eye,aim:b.aim};}
 return runs;}
export function globalKeys(){return GLOBAL?{keys:GLOBAL.keys,transfers:GLOBAL.transfers,runs:GLOBAL.runs,holds:[]}:null;}
export function shotAt(shots,t){let i=0;while(i<shots.length-1&&t>=shots[i+1].start)i++;return shots[i];}
// ---------------------------------------------------------------- evaluation
function prepFlight(tr,dep,arr){tr.dep={eye:[...dep.eye],aim:[...dep.aim]};tr.arr={eye:[...arr.eye],aim:[...arr.aim]};tr.dest=[...arr.aim];
 tr.path=catmull([tr.dep.eye,...tr.st,tr.arr.eye]);tr.fullL=tr.path.L;tr.d0=norm(sub(tr.dep.aim,tr.dep.eye));tr.l0=len(sub(tr.dep.aim,tr.dep.eye));}
function peakTurn(tr){let pk=0,prev=null;const n=Math.ceil(tr.D*24);for(let i=0;i<=n;i++){const f=flight(tr,tr.t0+tr.D*i/n),d=norm(sub(f.aim,f.eye));if(prev)pk=Math.max(pk,Math.acos(clamp(dot(prev,d),-1,1))*n/(tr.D*24));prev=d;}return pk;}
function flight(tr,t){const u=clamp((t-tr.t0)/tr.D),{p}=along(tr.path,minJerk(u)*tr.path.L);
 // the look leaves the old subject and locks onto the new one while flying:
 // both are live directions from the moving eye, so the subject tracks naturally
 const[r0,r1]=tr.rot,r=minJerk((u-r0)/(r1-r0));
 const dOld=tr.d0,dNew=norm(sub(tr.dest,p)); // leave on the departure look (fixed: we may fly through the old subject)
 const dir=r<=0?dOld:r>=1?dNew:slerpDir(dOld,dNew,r);
 return{eye:p,aim:add(p,mul(dir,tr.l0*(1-r)+len(sub(tr.dest,p))*r))};}
function dwell(run,t){const K=run.keys;if(t<=K[0].t)return{eye:[...K[0].eye],aim:[...K[0].aim]};if(t>=K.at(-1).t)return{eye:[...K.at(-1).eye],aim:[...K.at(-1).aim]};
 let i=0;while(i<K.length-2&&t>=K[i+1].t)i++;const a=K[i],b=K[i+1],dt=b.t-a.t,u=(t-a.t)/dt,u2=u*u,u3=u2*u;
 const h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=3*u2-2*u3,h11=u3-u2;
 const H=(p0,m0,p1,m1)=>[0,1,2].map(j=>p0[j]*h00+m0[j]*dt*h10+p1[j]*h01+m1[j]*dt*h11);
 return{eye:H(a.eye,a.te,b.eye,b.te),aim:H(a.aim,a.ta,b.aim,b.ta)};}
function rawPose(t){const G=GLOBAL;
 for(const tr of G.transfers)if(t>=tr.t0&&t<=tr.t1)return flight(tr,t);
 let run=G.runs[0];for(const r of G.runs)if(t>=r.dwellStart-1e-9)run=r;
 return dwell(run,t);}
export function rawPoseAt(t){return rawPose(t);}
export function cameraPose(shot,t,_presets,runs){const p=rawPose(t);
 return{eye:p.eye,aim:p.aim,u:clamp((t-shot.start)/(shot.end-shot.start)),run:shot.run,focus:null,roll:0,move:shot.camera?.move||'glide'};}
