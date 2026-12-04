import{T}from'./world/geometry.js';
export const clamp=x=>Math.max(0,Math.min(1,x));
// Quintic ease: velocity and acceleration settle at both ends.
export const smooth=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10);};
export function shotAt(shots,t){return shots.find(s=>t>=s.start&&t<s.end)||shots.at(-1);}
const boxes={
 airport:[[-11,.4,-2.5],[9,7.6,8.5]],
 fan:[[-6.5,1,-2],[3.8,8.2,3.5]],
 intake:[[-13.5,1.2,-3],[2.5,5.5,5.5]],
 compressor:[[-4.8,1.5,-1.6],[2.9,6.7,2.7]],
 combustor:[[-.2,1.5,-1.4],[5.0,6.6,2.8]],
 turbine:[[2.0,1.5,-1.6],[7.7,7.0,2.8]],
 newton:[[-6.6,.05,-1.3],[3.4,3.0,1.8]],
 bypass:[[-6,1,-2.6],[10.2,8.2,3.4]],
 thrust:[[-11.5,.3,-1],[4.5,5.8,9.5]],
 sky:[[-9,-7.5,-3],[9,12,3.5]]};
function corners([a,b]){const p=[];for(let i=0;i<8;i++)p.push(new T.Vector3(...a.map((v,k)=>i&(1<<k)?b[k]:v)));return p;}
// Fit the important complete subject, not every background extra. Close
// inserts may crop supporting scenery but not the fan, flame, shaft or cart.
function fit(origin,aim,scene,focus=boxes[scene]){const camera=new T.PerspectiveCamera(42,9/16,.3,220),target=new T.Vector3(...aim),vector=new T.Vector3(...origin).sub(target),points=corners(focus);let scale=1;
 for(let i=0;i<70;i++){camera.position.copy(target).addScaledVector(vector,scale);camera.lookAt(target);camera.updateMatrixWorld();camera.updateProjectionMatrix();if(points.every(p=>{const v=p.clone().project(camera);return v.z<1&&Math.abs(v.x)<.88&&v.y>-.51&&v.y<.79;}))return{eye:camera.position.toArray(),aim:[...aim],fitScale:scale};scale*=1.035;}
 throw Error('Cannot fit '+scene);}
// Cinematic framing vocabulary: every shot authors a start and end framing
// with a motivated move. Accent words override the plan.
const ACCENTS={ignited:'punch',roar:'rise',powerful:'rise',launch:'rise',huge:'reveal',enormous:'reveal',tons:'reveal',squeeze:'push',rush:'push',pump:'push','fast-moving':'push',pulls:'push',sprayed:'push',backward:'truck',forward:'truck',spin:'arc',around:'arc',expand:'arc'};
// --- Carrington-style continuous routes -------------------------------------
// Within a scene run the camera flows through the authored framings as ONE
// C1 Hermite route: tangent magnitudes are clamped to BOTH neighboring
// segment speeds so a fast transfer cannot whip a slow insert, and the
// attention (aim) flows on its own clamped chain, leading the cut the way
// an editor's eye does. Cuts between runs still land on new setups.
const V=x=>new T.Vector3(...x);
function hermite3(a,b,ta,tb,dt,u){const u2=u*u,u3=u2*u,h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=3*u2-2*u3,h11=u3-u2;
 return[a[0]+(b[0]-a[0])*h01+dt*(ta[0]*h10+tb[0]*h11),
        a[1]+(b[1]-a[1])*h01+dt*(ta[1]*h10+tb[1]*h11),
        a[2]+(b[2]-a[2])*h01+dt*(ta[2]*h10+tb[2]*h11)];}
function chainTangents(keys,sel){
 const speed=(p,q)=>{const dt=Math.abs(q.t-p.t)||1;return V(sel(q)).sub(V(sel(p))).multiplyScalar(1/dt);};
 return keys.map((k,i)=>{
  if(i===0)return speed(k,keys[1]||k);
  if(i===keys.length-1)return speed(keys[i-1],k);
  const vin=speed(keys[i-1],k),vout=speed(k,keys[i+1]);
  const dir=V(vout.toArray?vout.toArray():[0,0,0]).set(...vout.toArray()).normalize().add(new T.Vector3(...vin.toArray()).normalize());
  if(dir.length()<.01)return vout;
  return dir.normalize().multiplyScalar(Math.min(vin.length(),vout.length())*.72);});}
export function compileDirection(shots,worlds){const runs=[];
 for(const shot of shots){let run=runs.at(-1);if(!run||run.scene!==shot.scene){run={id:runs.length,scene:shot.scene,start:shot.start,end:shot.end,shots:[]};runs.push(run);}run.end=shot.end;run.shots.push(shot);shot.run=run.id;}
 for(const run of runs){
  const presets=worlds[run.scene].presets,focus=boxes[run.scene];
  let flip=run.id%2?1:-1;
  run.shots.forEach((shot,si)=>{
   const[eye,aim]=presets[shot.variant%presets.length];
   const start=fit(eye,aim,run.scene,focus);
   let move=ACCENTS[shot.trigger]||null;
   if(!move){
    if(si===0)move='push';
    else if(si===run.shots.length-1&&run.shots.length>2)move='pull';
    else move=['arc','rise','truck'][(shot.run+si)%3];
   }
   const target=new T.Vector3(...aim),raw=new T.Vector3(...eye);
   const dir=raw.clone().sub(target),dist=dir.length();
   const fwd=dir.clone().normalize(),lat=new T.Vector3(-fwd.z,0,fwd.x).normalize();
   // Move amplitude scales with shot length: short inserts stay gentle,
   // long setups get the full cinematic sweep (peak per-frame rotation
   // stays far below the .025 rad guardrail).
   const k=Math.max(.55,Math.min(1.1,shot.end-shot.start));
   if(move==='push')raw.addScaledVector(fwd,-dist*.13*k);
   else if(move==='pull')raw.addScaledVector(fwd,dist*.10*k);
   else if(move==='reveal'){raw.addScaledVector(fwd,dist*.16*k);raw.y+=dist*.06*k;}
   else if(move==='rise')raw.y+=dist*.085*k;
   else if(move==='punch')raw.addScaledVector(fwd,-dist*.20*k);
   else if(move==='truck'){raw.addScaledVector(lat,flip*dist*.12*k);flip=-flip;}
   else if(move==='arc'){const th=flip*.145*k;flip=-flip;raw.sub(target).applyAxisAngle(new T.Vector3(0,1,0),th).add(target);}
   const end=fit(raw.toArray(),aim,run.scene,focus);
   shot.camera={start,end,move,swaySeed:(shot.run*13+si*7)%17,roll:((move==='punch'||move==='rise')?.03:(move==='reveal'?.018:0))*k,aim:[...aim]};
  });
  // One flowing route through all framings of this run.
  const keys=[];for(const s of run.shots){keys.push({t:s.start,eye:s.camera.start.eye,aim:s.camera.start.aim},{t:s.end,eye:s.camera.end.eye,aim:s.camera.end.aim});}
  const te=chainTangents(keys,k=>k.eye),ta=chainTangents(keys,k=>k.aim);
  run.shots.forEach((s,i)=>{const a=keys[2*i],b=keys[2*i+1];
   s.camera.h={aEye:a.eye,bEye:b.eye,ta:te[2*i].toArray(),tb:te[2*i+1].toArray(),aAim:a.aim,bAim:b.aim,ra:ta[2*i].toArray(),rb:ta[2*i+1].toArray(),dt:Math.max(.0001,b.t-a.t)};});
  run.focus=focus;
 }
 return runs;}
export function cameraPose(shot,t,_presets,runs){
 const c=shot.camera,h=c.h,u=clamp((t-shot.start)/(shot.end-shot.start)),ease=smooth(u);
 // Gentle hand-held breathing, a pure function of time (deterministic).
 const sway=(Math.sin(t*.7+c.swaySeed)+Math.sin(t*1.13+c.swaySeed*2))*.022;
 const eye=hermite3(h.aEye,h.bEye,h.ta,h.tb,h.dt,ease).map((v,i)=>v+(i===1?sway*.6:sway));
 const aim=hermite3(h.aAim,h.bAim,h.ra,h.rb,h.dt,ease);
 const roll=c.roll*Math.sin(Math.PI*ease);
 return{eye,aim,u,run:shot.run,focus:runs[shot.run]?runs[shot.run].focus:null,roll,move:c.move};}
