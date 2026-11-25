// Adapted from Books Animation/projects/aral-sea; see provenance/ADAPTATIONS.md.
import {clamp,mix,smooth,mod,TAU} from './math.js';
export function routeSample(route,t) {
  if(t<=route[0][0])return {x:route[0][1],z:route[0][2],y:route[0][3]||0,speed:0,yaw:0,distance:0};
  let travelled=0;
  for(let i=0;i<route.length-1;i++) {
    const a=route[i],b=route[i+1];
    const dx=b[1]-a[1],dz=b[2]-a[2],length=Math.hypot(dx,dz),dt=b[0]-a[0];
    if(t>=b[0]){travelled+=length;continue;}
    const u=clamp((t-a[0])/dt);
    // Integrated trapezoidal speed profile, normalized to cover the segment.
    const ramp=.12;
    let d,v;
    if(u<ramp){d=u*u/(2*ramp);v=u/ramp;}
    else if(u>1-ramp){const q=1-u;d=1-ramp-q*q/(2*ramp);v=q/ramp;}
    else {d=u-ramp/2;v=1;}
    d/=1-ramp;v/=(1-ramp);
    return {
      x:mix(a[1],b[1],d),
      z:mix(a[2],b[2],d),
      y:mix(a[3]||0,b[3]||0,smooth(u)),
      speed:length/dt*v,
      yaw:length>.001?Math.atan2(dx,dz):0,
      distance:travelled+length*d,
      segment:i,
    };
  }
  const b=route.at(-1);
  return {x:b[1],z:b[2],y:b[3]||0,speed:0,yaw:0,distance:travelled,segment:route.length-1};
}

/**
 * One complete left/right gait cycle corresponds to one measured stride.
 * During stance, z decreases exactly with root distance. Consequently
 * the planted shoe stays at the same world point on straight travel.
 */
export function gaitAt(distance,speed,side,stride=.78) {
  if(speed<.015)return {x:side*.155,y:.095,z:.065,swing:false,phase:0};
  const phase=mod(distance/stride+(side>0?.5:0),1);
  const stance=.64;
  const reach=stride*stance;
  if(phase<stance) {
    return {
      x:side*.155,
      y:.095,
      z:reach*.5-phase*stride,
      swing:false,
      phase,
    };
  }
  const u=(phase-stance)/(1-stance);
  return {
    x:side*.155,
    y:.095+Math.sin(Math.PI*u)*Math.min(.16,.065+speed*.07),
    z:mix(-reach*.5,reach*.5,smooth(u)),
    swing:true,
    phase,
  };
}


export function actorState(def,t) {
 const m=routeSample(def.route,t);
 const active=def.actions?.find(a=>t>=a.start&&t<a.end);
 const moving=m.speed>.015;
 return {...m, walking:moving, yaw:moving?m.yaw:(def.facing||0),
   action:moving?'walk':active?.kind||'idle'};
}
