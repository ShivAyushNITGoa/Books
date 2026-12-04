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
export function compileDirection(shots,worlds){const runs=[];
 for(const shot of shots){let run=runs.at(-1);if(!run||run.scene!==shot.scene){run={id:runs.length,scene:shot.scene,start:shot.start,end:shot.end,shots:[]};runs.push(run);}run.end=shot.end;run.shots.push(shot);shot.run=run.id;}
 for(const run of runs){const presets=worlds[run.scene].presets,first=run.shots[0],last=run.shots.at(-1),[eye,aim]=presets[first.variant%presets.length],focus=boxes[run.scene],start=fit(eye,aim,run.scene,focus),[next]=presets[last.variant%presets.length];
  const duration=run.end-run.start,target=new T.Vector3(...next).sub(new T.Vector3(...eye));
  // Long runs may gently truck, never whip through all preset bearings. This
  // cap also prevents a very short insert from acquiring a high camera speed.
  target.clampLength(0,Math.min(1.55,duration*.30));const endEye=start.eye.map((v,i)=>v+target.getComponent(i)+(aim[i]-v)*Math.min(.02,duration*.005));const end=fit(endEye,aim,run.scene,focus);
  run.cameraStart=start;run.cameraEnd=end;run.focus=focus;
 }
 return runs;}
export function cameraPose(shot,t,_presets,runs){const r=runs[shot.run],u=clamp((t-r.start)/(r.end-r.start)),ease=smooth(u);return{eye:r.cameraStart.eye.map((v,i)=>v+(r.cameraEnd.eye[i]-v)*ease),aim:[...r.cameraStart.aim],u,run:r.id,focus:r.focus};}
