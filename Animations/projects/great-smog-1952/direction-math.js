// Original deterministic 2D directing math. No simulation history, timing inference or audio.
export const W=1280,H=720;
export const clamp=x=>Math.max(0,Math.min(1,x));
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export const lerp=(a,b,u)=>a+(b-a)*u;
// Shape-preserving cubic Hermite slopes. Unlike smoothstep-per-segment, these
// share a nonzero derivative at monotone interior keys: no 62% stop/restart.
function slopes(xs,ys){
 const n=xs.length,h=[],d=[];for(let i=0;i<n-1;i++){h.push(xs[i+1]-xs[i]);d.push((ys[i+1]-ys[i])/h[i]);}
 if(n===2)return [d[0],d[0]];
 const m=Array(n).fill(0);
 for(let i=1;i<n-1;i++)if(d[i-1]*d[i]>0){const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i]);}
 const edge=(h0,h1,d0,d1)=>{let v=((2*h0+h1)*d0-h0*d1)/(h0+h1);if(Math.sign(v)!==Math.sign(d0))v=0;else if(Math.sign(d0)!==Math.sign(d1)&&Math.abs(v)>3*Math.abs(d0))v=3*d0;return v;};
 m[0]=edge(h[0],h[1],d[0],d[1]);m[n-1]=edge(h[n-2],h[n-3],d[n-2],d[n-3]);return m;
}
export function cameraAt(keys,u){
 u=clamp(u);
 if(u<=keys[0].u)return Object.fromEntries(['cx','cy','zoom','rollDeg'].map(k=>[k,keys[0][k]]));
 if(u>=keys.at(-1).u)return Object.fromEntries(['cx','cy','zoom','rollDeg'].map(k=>[k,keys.at(-1)[k]]));
 let i=0;while(i<keys.length-2&&u>keys[i+1].u)i++;
 const xs=keys.map(k=>k.u),h=xs[i+1]-xs[i],t=(u-xs[i])/h;
 const h00=2*t*t*t-3*t*t+1,h10=t*t*t-2*t*t+t,h01=-2*t*t*t+3*t*t,h11=t*t*t-t*t;
 return Object.fromEntries(['cx','cy','zoom','rollDeg'].map(k=>{
  // Interpolate log magnification for smooth perceived zoom speed.
  const ys=keys.map(v=>k==='zoom'?Math.log(v[k]):v[k]),m=slopes(xs,ys);
  const value=h00*ys[i]+h10*h*m[i]+h01*ys[i+1]+h11*h*m[i+1];
  return [k,k==='zoom'?Math.exp(value):value];
 }));
}
export function cameraForShot(s,frame){
 const track=s.camera.sharedTrack;
 if(track){const u=clamp((frame-track.startFrame)/Math.max(1,track.endFrame-1-track.startFrame));return cameraAt(track.keys,u);}
 return cameraAt(s.camera.keys,clamp((frame-s.startFrame)/Math.max(1,s.endFrame-s.startFrame-1)));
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
