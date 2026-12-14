// Camera and projection for the 2.5D scenes.
// Every layer is drawn at a parallax factor derived from its nominal depth, so a
// single camera move produces real differential motion instead of a sliding card.
export const clamp = (x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smooth = x=>{x=clamp(x);return x*x*(3-2*x)};
export const mix = (a,b,u)=>a+(b-a)*u;
export const easeOut = x=>1-Math.pow(1-clamp(x),3);
export const easeIn = x=>Math.pow(clamp(x),3);
export const easeInOut = x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
export const easeOutBack = (x,s=1.7)=>{x=clamp(x)-1;return 1+(s+1)*x*x*x+s*x*x};
export const lerp3 = (a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)];

/** Camera: x/y are world units at screen centre, zoom is px per world unit. */
export function makeCamera({x=0,y=0,zoom=1,rot=0}={}){return {x,y,zoom,rot};}

/** Depth 0 = bridge plane, -1 = far sky, +1 = near foreground. */
export const PARALLAX = 0.30;
export function project(cam, wx, wy, depth=0){
  const k = 1 + depth*PARALLAX;
  return [camera0.x + (wx-cam.x)*cam.zoom*k, camera0.y + (wy-cam.y)*cam.zoom*k];
}
export const camera0 = {x:0,y:0};
export function setViewport(w,h){camera0.x=w/2;camera0.y=h/2;}

/** Camera key interpolator: position, zoom and a little bob, all eased. */
export function camAt(keys,t,fps){
  if(!keys.length) return makeCamera();
  if(t<=keys[0].t) return {...keys[0].cam, rot: keys[0].cam.rot??0};
  if(t>=keys[keys.length-1].t) return {...keys[keys.length-1].cam, rot: keys[keys.length-1].cam.rot??0};
  let i=0; while(i<keys.length-2 && t>keys[i+1].t) i++;
  const a=keys[i], b=keys[i+1];
  const u = smooth((t-a.t)/(b.t-a.t));
  return {
    x: mix(a.cam.x,b.cam.x,u),
    y: mix(a.cam.y,b.cam.y,u),
    zoom: mix(a.cam.zoom,b.cam.zoom,u),
    rot: mix(a.cam.rot??0,b.cam.rot??0,u),
  };
}

/** A settle-capable move: fast transfer for `transfer` of the shot, then still. */
export function speedProfile(p, transfer=0.22){
  if(p<=transfer) return easeOut(p/transfer);
  return 1;
}
