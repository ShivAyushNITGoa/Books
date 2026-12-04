import{T}from'./world/geometry.js';
export const clamp=x=>Math.max(0,Math.min(1,x));
// Quintic ease: velocity and acceleration settle at both ends.
export const smooth=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10);};
export function shotAt(shots,t){return shots.find(s=>t>=s.start&&t<s.end)||shots.at(-1);}
const boxes={
 modern:[[-2.95,-.3,-.4],[2.95,8.35,.4]],
 harbor:[[-5.3,-1,-1.6],[7,8.35,1.6]],yard:[[-5.3,-.9,-1.6],[7,10.1,1.6]],storm:[[-5.4,-2.9,-1.7],[7,8.6,1.7]],
 ledger:[[-3.4,1.45,-1.65],[3.1,3.4,1.65]],ownership:[[-3.1,1.45,-.4],[3.1,5.7,.4]],
 market:[[-2.2,.4,.6],[2.2,2.8,3.3]],spice:[[-3.6,1.48,-1.9],[3.6,3.8,1.4]],
 routes:[[-1.7,.4,-4.85],[9.3,2.9,3.5]],fort:[[-7.8,0,-5.8],[7.8,5.2,1.4]],
 archive:[[-3.2,1.45,-1.6],[3,2,1.9]],crew:[[-3,0,.5],[3,2.3,2.6]],cargo:[[-1.2,0,-.5],[1.2,8.3,.6]],
 cannon:[[-1.3,0,-2.4],[1.3,1.9,1.6]],voyage:[[-2.8,1.5,-2.1],[2.8,4.6,2.1]],
 subscription:[[-3.4,1.48,-1.7],[2.3,3.8,1.7]],pool:[[-2.5,0,-2.9],[2.5,4.3,1]],
 stake:[[-4.5,.6,-2],[4.9,6.4,4.3]],transfer:[[-3.2,1.48,-1.9],[3.2,2.5,1.9]],
 labour:[[-1.3,0,-.4],[1.3,2.2,1]],returns:[[-3.3,.4,-5.9],[4.6,5.2,2.7]]
};
function corners([a,b]){const p=[];for(let i=0;i<8;i++)p.push(new T.Vector3(...a.map((v,k)=>i&(1<<k)?b[k]:v)));return p;}
// Fit the important complete prop, not every building/background extra. Close
// inserts may crop supporting scenery but not the ledger, muzzle, dates or rig.
function fit(origin,aim,scene,focus=boxes[scene]){const camera=new T.PerspectiveCamera(42,9/16,.12,350),target=new T.Vector3(...aim),vector=new T.Vector3(...origin).sub(target),points=corners(focus);let scale=1;
 for(let i=0;i<70;i++){camera.position.copy(target).addScaledVector(vector,scale);camera.lookAt(target);camera.updateMatrixWorld();camera.updateProjectionMatrix();if(points.every(p=>{const v=p.clone().project(camera);return v.z<1&&Math.abs(v.x)<.88&&v.y>-.51&&v.y<.79;}))return{eye:camera.position.toArray(),aim:[...aim],fitScale:scale};scale*=1.035;}
 throw Error('Cannot fit '+scene);
}
export function compileDirection(shots,worlds){const runs=[];
 for(const shot of shots){let run=runs.at(-1);if(!run||run.scene!==shot.scene){run={id:runs.length,scene:shot.scene,start:shot.start,end:shot.end,shots:[]};runs.push(run);}run.end=shot.end;run.shots.push(shot);shot.run=run.id;}
 for(const run of runs){const presets=worlds[run.scene].presets,first=run.shots[0],last=run.shots.at(-1),[eye,aim]=presets[first.variant%presets.length],focus=run.scene==='fort'&&first.variant%4!==3?[[-5.3,0,-1.2],[5.3,3.3,6]]:boxes[run.scene],start=fit(eye,aim,run.scene,focus),[next]=presets[last.variant%presets.length];
  const duration=run.end-run.start,target=new T.Vector3(...next).sub(new T.Vector3(...eye));
  // Long runs may gently truck, never whip through all preset bearings. This
  // cap also prevents a very short insert from acquiring a high camera speed.
  target.clampLength(0,Math.min(1.2,duration*.25));const endEye=start.eye.map((v,i)=>v+target.getComponent(i)+(aim[i]-v)*Math.min(.015,duration*.004));const end=fit(endEye,aim,run.scene,focus);
  run.cameraStart=start;run.cameraEnd=end;run.focus=focus;
 }
 return runs;
}
export function cameraPose(shot,t,_presets,runs){const r=runs[shot.run],u=clamp((t-r.start)/(r.end-r.start)),ease=smooth(u);return{eye:r.cameraStart.eye.map((v,i)=>v+(r.cameraEnd.eye[i]-v)*ease),aim:[...r.cameraStart.aim],u,run:r.id,focus:r.focus};}
