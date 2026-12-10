/** Pure analytic two-bone inverse kinematics for 3D limb chains. */
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const mul=(a,s)=>a.map(v=>v*s);
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const length=a=>Math.hypot(...a);
const normalize=a=>mul(a,1/(length(a)||1));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/**
 * Returns the elbow/knee joint and reachable endpoint. Pole controls the
 * bend plane and should be a stable authored direction in the same space.
 */
export function solveTwoBone(root,target,upperLength,lowerLength,pole=[0,0,1]){
 if(!(upperLength>0&&lowerLength>0))throw new RangeError('Bone lengths must be positive');
 const delta=sub(target,root),requested=length(delta);
 const min=Math.abs(upperLength-lowerLength)+1e-5;
 const max=upperLength+lowerLength-1e-5;
 const d=clamp(requested,min,max);
 const forward=requested>1e-8?normalize(delta):[0,-1,0];
 let side=sub(pole,mul(forward,dot(pole,forward)));
 if(length(side)<1e-5)side=cross(forward,[0,0,1]);
 if(length(side)<1e-5)side=cross(forward,[0,1,0]);
 side=normalize(side);
 const along=(upperLength*upperLength+d*d-lowerLength*lowerLength)/(2*d);
 const perpendicular=Math.sqrt(Math.max(0,upperLength*upperLength-along*along));
 return {joint:add(root,add(mul(forward,along),mul(side,perpendicular))),
  end:add(root,mul(forward,d)),requestedDistance:requested,reachError:Math.max(0,requested-max)};
}
