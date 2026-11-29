// Original deterministic 2D directing math. No simulation history, timing inference or audio.
export const W=540,H=960;
export const clamp=x=>Math.max(0,Math.min(1,x));
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export const lerp=(a,b,u)=>a+(b-a)*u;
export function cameraAt(keys,u){
 u=clamp(u);let a=keys[0],b=keys.at(-1);
 for(let i=1;i<keys.length;i++)if(u<=keys[i].u){a=keys[i-1];b=keys[i];break;}
 const t=smooth((u-a.u)/(b.u-a.u));
 return Object.fromEntries(['cx','cy','zoom','rollDeg'].map(k=>[k,lerp(a[k],b[k],t)]));
}
export function projectPoint([x,y],c,parallax=1){
 const dx=((x-W/2)-(c.cx-.5)*W*parallax)*c.zoom;
 const dy=((y-H/2)-(c.cy-.5)*H*parallax)*c.zoom;
 const a=-c.rollDeg*Math.PI/180;
 return [W/2+dx*Math.cos(a)-dy*Math.sin(a),H/2+dx*Math.sin(a)+dy*Math.cos(a)];
}
export function treePoint(x,y,dx,dy,angle){
 const a=angle*Math.PI/180;return [x+dx*Math.cos(a)-dy*Math.sin(a),y+dx*Math.sin(a)+dy*Math.cos(a)];
}
export function clipPolygon(points,margin=0){
 let p=points;
 for(const [axis,bound,sign] of [[0,margin,1],[0,W-margin,-1],[1,margin,1],[1,H-margin,-1]]){
  const out=[];
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length];const ia=(a[axis]-bound)*sign>=0,ib=(b[axis]-bound)*sign>=0;
   if(ia)out.push(a);
   if(ia!==ib){const t=(bound-a[axis])/(b[axis]-a[axis]);out.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)]);}
  }
  p=out;if(!p.length)break;
 }
 // Snap interpolation round-off to the clipping rectangle, not a QA threshold change.
 return p.filter((v,i)=>!i||Math.hypot(v[0]-p[i-1][0],v[1]-p[i-1][1])>1e-7)
  .map(([x,y])=>[Math.max(margin,Math.min(W-margin,x)),Math.max(margin,Math.min(H-margin,y))]);
}
export function clipLine(a,b,margin=0){
 if(Math.hypot(b[0]-a[0],b[1]-a[1])<1e-8)return null;
 let lo=0,hi=1;const d=[b[0]-a[0],b[1]-a[1]];
 for(const [v,max] of [[0,W],[1,H]]){
  if(Math.abs(d[v])<1e-10){if(a[v]<margin||a[v]>max-margin)return null;continue;}
  const t0=(margin-a[v])/d[v],t1=(max-margin-a[v])/d[v];
  lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1));if(lo>hi)return null;
 }
 if(hi-lo<1e-8)return null;
 return [[lerp(a[0],b[0],lo),lerp(a[1],b[1],lo)],[lerp(a[0],b[0],hi),lerp(a[1],b[1],hi)]];
}
export const frontResponse=(x,front,width=110)=>smooth((front-x)/width);
