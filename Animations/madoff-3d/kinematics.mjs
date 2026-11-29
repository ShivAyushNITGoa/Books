// Deterministic analytic two-link arm solver. All values are in actor-local
// coordinates. Unreachable targets are clamped; no limb segment is stretched.
export function solveTwoBone(root,target,upper,lower,pole=[0,-1,0]) {
 const sub=(a,b)=>a.map((v,i)=>v-b[i]), add=(a,b)=>a.map((v,i)=>v+b[i]), mul=(a,n)=>a.map(v=>v*n);
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0), mag=a=>Math.hypot(...a);
 let delta=sub(target,root),requested=mag(delta);
 const dir=requested>1e-9?mul(delta,1/requested):[0,0,1];
 const distance=Math.max(Math.abs(upper-lower)+1e-6,Math.min(upper+lower-1e-6,requested));
 let perpendicular=sub(pole,mul(dir,dot(pole,dir)));
 if(mag(perpendicular)<1e-8){const axis=Math.abs(dir[0])<.9?[1,0,0]:[0,1,0];perpendicular=sub(axis,mul(dir,dot(axis,dir)));}
 perpendicular=mul(perpendicular,1/mag(perpendicular));
 const along=(upper*upper+distance*distance-lower*lower)/(2*distance);
 const bend=Math.sqrt(Math.max(0,upper*upper-along*along));
 return {joint:add(root,add(mul(dir,along),mul(perpendicular,bend))),end:add(root,mul(dir,distance)),reachError:Math.max(0,requested-upper-lower)};
}

// One authored stride per .65 world units. Planted feet move backward in
// local coordinates by precisely the root's forward travel.
export function gaitAt(distance,moving,side,stride=.65) {
 if(!moving)return {z:0,y:.08,stance:true};
 const phase=((distance/stride+(side>0?.5:0))%1+1)%1, stance=.64,reach=stride*stance;
 if(phase<stance)return {z:reach*.5-phase*stride,y:.08,stance:true};
 const u=(phase-stance)/(1-stance),ease=u*u*(3-2*u);
 return {z:-reach*.5+reach*ease,y:.08+.10*Math.sin(Math.PI*u),stance:false};
}
