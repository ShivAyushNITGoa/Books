// Small, deterministic kinematic helpers. Collision checks sample the whole
// travelled segment so fast input cannot tunnel through a thin wall or shore.
export function approach(value,target,rate,dt){const delta=target-value,step=Math.max(0,rate*dt);return value+Math.sign(delta)*Math.min(Math.abs(delta),step);}
export function approachVector(current,target,rate,dt){const dx=target.x-current.x,dz=target.z-current.z,length=Math.hypot(dx,dz),step=Math.max(0,rate*dt);if(!length||length<=step)return {...target};return {x:current.x+dx/length*step,z:current.z+dz/length*step};}
export function sweepMove(start,dx,dz,clear,{step=.75,slide=false}={}){
 let x=start.x,z=start.z,blockedX=false,blockedZ=false,blocked=false;
 const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/step)),sx=dx/count,sz=dz/count;
 for(let i=0;i<count;i++){
  if(clear(x+sx,z+sz)){x+=sx;z+=sz;continue;}
  blocked=true;
  if(!slide)break;
  // Test each component separately after the full diagonal fails. This slides
  // along obstacles but does not hop across a blocked segment or world edge.
  if(sx&&clear(x+sx,z))x+=sx;else if(sx)blockedX=true;
  if(sz&&clear(x,z+sz))z+=sz;else if(sz)blockedZ=true;
 }
 return {x,z,blocked,blockedX,blockedZ};
}
// Must match the broad waves in the water vertex shader; purely visual, not a
// changing collision surface or a saved boat position.
export function waveHeight(x,z,time){return Math.sin(x*.035+z*.018+time*.75)*.18+Math.sin(z*.061-x*.022-time*.55)*.10;}
export function wavePose(x,z,time,yaw=0){const span=2,h=waveHeight(x,z,time),front=waveHeight(x+Math.sin(yaw)*span,z+Math.cos(yaw)*span,time),back=waveHeight(x-Math.sin(yaw)*span,z-Math.cos(yaw)*span,time),right=waveHeight(x+Math.cos(yaw)*span,z-Math.sin(yaw)*span,time),left=waveHeight(x-Math.cos(yaw)*span,z+Math.sin(yaw)*span,time);return {height:h,pitch:-Math.atan2(front-back,span*2),roll:Math.atan2(right-left,span*2)};}
// Reduce climbing speed on steep terrain while preserving a small downhill gain.
// This is traction assistance, not a slope prohibition, so existing routes work.
export function slopeSpeedFactor(rise,distance=2){const slope=rise/Math.max(.01,distance);return slope>0?Math.max(.52,1-slope*.9):Math.min(1.1,1-slope*.15);}

// Pull the third-person camera forward when its boom would cross a solid.
// The extra gap keeps the camera's near plane from cutting through a wall.
export function cameraBoom(start,yaw,clear,length=4.7){
 const step=.15,dx=-Math.sin(yaw),dz=-Math.cos(yaw);let distance=0;
 for(let d=step;d<=length;d+=step){if(!clear(start.x+dx*d,start.z+dz*d))return Math.max(0,d-step-.2);distance=d;}
 return clear(start.x+dx*length,start.z+dz*length)?length:Math.max(0,distance-.2);
}
