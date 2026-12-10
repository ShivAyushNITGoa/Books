/** Reusable deterministic character locomotion and pose sampling.
 * Extracted from Beringia/Aral actor motion patterns; no scene routes/actions are bundled.
 */
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const mod=(v,n)=>((v%n)+n)%n;
/** Sample [time,x,z,y?] route keys with eased, trapezoidal travel per segment. */
export function sampleActorRoute(route,time,{ramp=.12}={}) {
 if(!Array.isArray(route)||route.length<2||!(ramp>0&&ramp<.5))throw Error('Route needs two keys and ramp in (0,.5)');
 for(let i=1;i<route.length;i++)if(!(route[i][0]>route[i-1][0]))throw Error('Route times must increase');
 let travelled=0;
 for(let i=0;i<route.length-1;i++){
  const a=route[i],b=route[i+1],dx=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dz),dt=b[0]-a[0];
  if(time>=b[0]){travelled+=len;continue;}
  if(time<=a[0])return{x:a[1],z:a[2],y:a[3]||0,speed:0,yaw:0,distance:travelled,segment:i};
  const u=clamp((time-a[0])/dt);let d,v;
  if(u<ramp){d=u*u/(2*ramp);v=u/ramp;}
  else if(u>1-ramp){const q=1-u;d=1-ramp-q*q/(2*ramp);v=q/ramp;}
  else{d=u-ramp/2;v=1;}
  d/=(1-ramp);v/=(1-ramp);
  return{x:mix(a[1],b[1],d),z:mix(a[2],b[2],d),y:mix(a[3]||0,b[3]||0,smooth(u)),speed:len/dt*v,yaw:len>.001?Math.atan2(dx,dz):0,distance:travelled+len*d,segment:i};
 }
 const p=route.at(-1);return{x:p[1],z:p[2],y:p[3]||0,speed:0,yaw:0,distance:travelled,segment:route.length-1};
}
/** Foot target in actor-local space; stance phase keeps the shoe planted. */
export function sampleGait(distance,speed,side,{stride=.78,stance=.64,footWidth=.155,ground=.095,lift=.16}={}) {
 if(!(stride>0&&stance>0&&stance<1))throw Error('Invalid gait parameters');
 if(speed<.015)return{x:side*footWidth,y:ground,z:.065,swing:false,phase:0};
 const phase=mod(distance/stride+(side>0?.5:0),1),reach=stride*stance;
 if(phase<stance)return{x:side*footWidth,y:ground,z:reach*.5-phase*stride,swing:false,phase};
 const u=(phase-stance)/(1-stance);
 return{x:side*footWidth,y:ground+Math.sin(Math.PI*u)*Math.min(lift,.065+speed*.07),z:mix(-reach*.5,reach*.5,smooth(u)),swing:true,phase};
}
/** Return the active timed action without embedding any project-specific actions. */
export function activeActorAction(actions=[],time){return actions.find(a=>time>=a.start&&time<a.end)?.kind||'idle';}
/** Absolute-time pose channels from [time,{joint:value}] keyframes. */
export function samplePoseKeys(keys,time){
 if(!Array.isArray(keys)||keys.length<2)throw Error('Pose needs at least two keyframes');
 for(let i=1;i<keys.length;i++)if(!(keys[i].time>keys[i-1].time))throw Error('Pose key times must increase');
 let i=0;while(i<keys.length-2&&time>keys[i+1].time)i++;
 const a=keys[i],b=keys[i+1],u=smooth((time-a.time)/(b.time-a.time)),out={};
 for(const k of new Set([...Object.keys(a.pose||{}),...Object.keys(b.pose||{})]))out[k]=mix(a.pose?.[k]??0,b.pose?.[k]??0,u);
 return out;
}
/** Apply sampled pose values to caller-owned Object3D joints by joint name. */
export function applyPose(joints,pose){for(const[name,value]of Object.entries(pose)){const joint=joints[name];if(joint)joint.rotation[joint.userData?.poseAxis||'x']=value;}return joints;}
/** Deterministic blink envelope with configurable cycle and closed interval. */
export function blinkEnvelope(time,phase=0,{period=3.4,closed=.1,hold=.04}={}){if(!(period>0&&closed>0&&closed<period&&hold>=0&&hold<closed))throw Error('Invalid blink timing');const t=mod(time+phase,period);if(t>=closed)return 1;if(t<=hold)return .12;return .12+.88*(t-hold)/(closed-hold);}
