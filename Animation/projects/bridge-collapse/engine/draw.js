// Drawing primitives. Everything is a pure function of (ctx, geometry, params)
// so any frame can be rendered in isolation, in any order, by any worker.
import {createCanvas} from '@napi-rs/canvas';
import {C, W, H} from './palette.js';
export {W, H};
export const W_ = ()=>W, H_ = ()=>H;
import {clamp, smooth, mix, project, PARALLAX} from './camera.js';

let CTX=null, CAM=null, OX=0, OY=0;
export function bind(ctx, cam, w=W, h=H){CTX=ctx;CAM=cam;OX=w/2;OY=h/2;}
export const ctx = ()=>CTX;

/** project a world point through the active camera at a given depth */
// World Y is measured from the TOP of the frame (canvas convention), so a scene
// can say "deck at y=430" and mean it. cam.y is a small offset from centre.
export function p(wx, wy, depth=0){
  const k = 1 + depth*PARALLAX;
  const PH = OY*2;                      // OY is bound to h/2
  return [OX + (wx-CAM.x)*CAM.zoom*k,
          OY + (wy - (PH/2 + (CAM.y||0)))*CAM.zoom*k];
}
export const sc = (v, depth=0)=> v*CAM.zoom*(1+depth*PARALLAX);

export function poly(pts, fill, stroke=null, lw=1.5, depth=0){
  const P = pts.map(([x,y])=>p(x,y,depth));
  CTX.beginPath(); P.forEach(([x,y],i)=>i?CTX.lineTo(x,y):CTX.moveTo(x,y)); CTX.closePath();
  if(fill){CTX.fillStyle=fill;CTX.fill()}
  if(stroke){CTX.strokeStyle=stroke;CTX.lineWidth=sc(lw,depth);CTX.lineJoin='round';CTX.stroke()}
  return P;
}
export function line(pts, stroke=C.ink, lw=2, depth=0, dash=null){
  const P = pts.map(([x,y])=>p(x,y,depth));
  CTX.beginPath(); P.forEach(([x,y],i)=>i?CTX.lineTo(x,y):CTX.moveTo(x,y));
  CTX.strokeStyle=stroke; CTX.lineWidth=sc(lw,depth); CTX.lineCap='round'; CTX.lineJoin='round';
  if(dash) CTX.setLineDash(dash.map(d=>sc(d,depth)));
  CTX.stroke(); if(dash) CTX.setLineDash([]);
  return P;
}
export function circle(wx,wy,r,fill,stroke=null,lw=1.5,depth=0){
  const [x,y]=p(wx,wy,depth), R=sc(r,depth);
  CTX.beginPath(); CTX.arc(x,y,Math.max(0.5,R),0,Math.PI*2);
  if(fill){CTX.fillStyle=fill;CTX.fill()}
  if(stroke){CTX.strokeStyle=stroke;CTX.lineWidth=sc(lw,depth);CTX.stroke()}
}
export function roundRect(wx,wy,w,h,r,fill,stroke=null,lw=1.5,depth=0){
  const [x,y]=p(wx,wy,depth), Wd=sc(w,depth), Hd=sc(h,depth), R=sc(r,depth);
  CTX.beginPath(); CTX.roundRect(x-Wd/2,y-Hd/2,Wd,Hd,Math.max(0,R));
  if(fill){CTX.fillStyle=fill;CTX.fill()}
  if(stroke){CTX.strokeStyle=stroke;CTX.lineWidth=sc(lw,depth);CTX.stroke()}
}
/** An extruded box: the workhorse for every 2.5D part. */
export function box(wx,wy,w,h,fill,{top=null,side=null,sideW=0,sideH=0,stroke=null,lw=1.5,depth=0,sideDir=1}={}){
  if(sideW||sideH){
    const sx = wx + sideDir*(w/2);
    const sTop = top||shade(fill,0.18), sSide = side||shade(fill,-0.16);
    // side face (a parallelogram going back-right)
    poly([[sx,wy-h/2],[sx+sideW,wy-h/2-sideH],[sx+sideW,wy+h/2-sideH],[sx,wy+h/2]], sSide, stroke, lw, depth);
    // top face
    poly([[wx-w/2,wy-h/2],[wx-w/2+sideW,wy-h/2-sideH],[sx+sideW,wy-h/2-sideH],[sx,wy-h/2]], sTop, stroke, lw, depth);
  }
  return roundRect(wx,wy,w,h,Math.min(2,Math.min(w,h)*0.08),fill,stroke,lw,depth);
}
/** lighten (a>0) or darken (a<0) a hex colour */
// Colour maths. These accept hex, rgb() and rgba() input, because scenes pass
// translucent colours to the box/pier builders and parseInt('rgba(210,...)') is
// NaN - which silently produced black. That bug turned a see-through x-ray pier
// into a solid black bar.
const RGB_RE = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/i;
function parseColor(c){
  if (typeof c === 'string' && c[0] === '#'){
    const n = c.slice(1);
    const h = n.length === 3 ? n.split('').map(x=>x+x).join('') : n;
    const v = parseInt(h, 16);
    if (!Number.isFinite(v)) return [0,0,0,1];
    return [(v>>16)&255, (v>>8)&255, v&255, 1];
  }
  const m = typeof c === 'string' ? RGB_RE.exec(c) : null;
  if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
  return [0,0,0,1];
}
export function shade(color,a){
  const [r0,g0,b0,al] = parseColor(color);
  const r = clamp(r0 + 255*a, 0, 255) | 0;
  const g = clamp(g0 + 255*a, 0, 255) | 0;
  const b = clamp(b0 + 255*a, 0, 255) | 0;
  return al >= 0.999 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${al})`;
}
export function withAlpha(color,a){
  const [r,g,b,al] = parseColor(color);
  return `rgba(${r},${g},${b},${(al*a).toFixed(3)})`;
}
export function text(str,wx,wy,{size=18,color=C.ink,weight='bold',align='center',depth=0,maxWidth=null,font='FilmBold',baseline='middle'}={}){
  const [x,y]=p(wx,wy,depth);
  CTX.save();
  CTX.font = `${weight} ${sc(size,depth)}px ${font}`;
  CTX.fillStyle = color; CTX.textAlign = align; CTX.textBaseline = baseline;
  if(maxWidth) CTX.fillText(str,x,y,sc(maxWidth,depth)); else CTX.fillText(str,x,y);
  CTX.restore();
}
export function textScreen(str,x,y,{size=18,color=C.ink,weight='bold',align='center',maxWidth=null,font='FilmBold'}={}){
  CTX.save();
  CTX.font = `${weight} ${size}px ${font}`;
  CTX.fillStyle = color; CTX.textAlign = align; CTX.textBaseline = 'middle';
  if(maxWidth) CTX.fillText(str,x,y,maxWidth); else CTX.fillText(str,x,y);
  CTX.restore();
}
export function measure(str,size,font='FilmBold',weight='bold'){
  CTX.save(); CTX.font=`${weight} ${size}px ${font}`;
  const w=CTX.measureText(str).width; CTX.restore(); return w;
}
/** soft contact shadow on the ground plane.
 *  Skia can throw on a radial gradient if the canvas state has been reshaped by a
 *  previous fill (and the failure then disables every later gradient on that
 *  canvas), so this falls back to a flat ellipse rather than taking the frame down. */
export function groundShadow(wx,wy,rx,ry,alpha=0.18,depth=0){
  const [x,y]=p(wx,wy,depth), RX=sc(rx,depth), RY=sc(ry,depth);
  const R = Math.max(RX,RY, 0.6);
  CTX.save();
  CTX.translate(x,y);
  CTX.scale(1, Math.max(0.02, RY/R));
  let g=null;
  try {
    g=CTX.createRadialGradient(0,0,0,0,0,R);
    g.addColorStop(0,`rgba(26,36,50,${alpha})`);
    g.addColorStop(0.65,`rgba(26,36,50,${alpha*0.45})`);
    g.addColorStop(1,'rgba(26,36,50,0)');
  } catch(e){ g=null }
  CTX.beginPath(); CTX.arc(0,0,R,0,Math.PI*2);
  CTX.fillStyle = g || `rgba(26,36,50,${alpha*0.6})`;
  CTX.fill();
  CTX.restore();
}
export function skyGradient(top,bot){
  try {
    const g=CTX.createLinearGradient(0,-H*0.2,0,H*1.05);
    g.addColorStop(0,top); g.addColorStop(1,bot);
    CTX.fillStyle=g; CTX.fillRect(0,0,W*2,H*2); return;
  } catch(e){ /* fall through to a flat fill */ }
  CTX.fillStyle=bot; CTX.fillRect(0,0,W*2,H*2);
}
export function fillScreen(color){CTX.fillStyle=color;CTX.fillRect(0,0,W*2,H*2);}

/* ---------------------------------------------------------------- texture --
 * Grain, hatch and stipple are what stop a flat fill reading as plastic, but
 * per-pixel noise in JS is far too slow for 16,677 frames. Instead each pattern
 * is drawn once into an offscreen canvas and then used as a CanvasPattern, so a
 * full-screen grain costs one fillRect. Patches are cached by colour.
 */
const _patchCache = new Map();
function patternCanvas(key, w, h, paint){
  if (_patchCache.has(key)) return _patchCache.get(key);
  const cv = createCanvas(w, h);
  paint(cv.getContext('2d'), w, h);
  _patchCache.set(key, cv);
  return cv;
}
/** A deterministic hash in [0,1): small, fast, and stable across runs. */
function h2(x, y, seed=0){
  let v = Math.sin(x*12.9898 + y*78.233 + seed*37.719) * 43758.5453;
  return v - Math.floor(v);
}
/** Screened paper grain, multiplied over whatever has already been drawn. */
export function grain(alpha=0.055, depth=0, scale=1){
  const cv = patternCanvas('grain-'+alpha+'-'+scale, 256, 256, (g)=>{
    const id = g.createImageData(256, 256);
    for (let i=0;i<256*256;i++){
      const x = i%256, y = (i/256)|0;
      const n = (h2(x, y, 1)+h2(x, y, 2)+h2(x, y, 3))/3;   // soft, film-like
      const v = n<0.5 ? 0 : 255;
      const a = Math.abs(n-0.5)*2;
      id.data[i*4] = v; id.data[i*4+1] = v; id.data[i*4+2] = v;
      id.data[i*4+3] = Math.round(a*255);
    }
    g.putImageData(id, 0, 0);
  });
  const P = CTX, pat = P.createPattern(cv, 'repeat');
  P.save();
  P.globalAlpha = alpha;
  P.globalCompositeOperation = 'multiply';
  P.fillStyle = pat;
  const k = sc(1, depth)*scale;
  P.setTransform(k, 0, 0, k, 0, 0);
  P.fillRect(0, 0, 4000/k, 4000/k);
  P.restore();
}
/** Engineering hatching: 45-degree ink lines, clipped to a world polygon. */
export function hatch(pts, {gap=12, color=null, lw=1.2, depth=0, alpha=0.30}={}){
  const P = CTX;
  const proj = pts.map(([x,y])=>p(x,y,depth));
  const xs = proj.map(q=>q[0]), ys = proj.map(q=>q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const y0 = Math.min(...ys), y1 = Math.max(...ys);
  if (!Number.isFinite(x0) || x1-x0 < 2) return;
  const g = sc(gap, depth);
  P.save();
  P.beginPath(); proj.forEach(([x,y],i)=>i?P.lineTo(x,y):P.moveTo(x,y)); P.closePath(); P.clip();
  P.strokeStyle = color || withAlpha(C.ink, alpha);
  P.lineWidth = Math.max(0.6, sc(lw, depth));
  P.beginPath();
  for (let d = x0 - (y1-y0); d < x1; d += g){
    P.moveTo(d, y1 + 4); P.lineTo(d + (y1-y0) + 8, y0 - 4);
  }
  P.stroke();
  P.restore();
}
/** Stipple: short ink ticks, for soil, gravel, concrete and rust. */
export function stipple(x, y, w, h, {n=40, color=null, depth=0, size=1.6, seed=1, alpha=0.22}={}){
  const P = CTX;
  P.save();
  P.strokeStyle = color || withAlpha(C.ink, alpha);
  P.lineWidth = Math.max(0.7, sc(size, depth)*0.5);
  P.beginPath();
  for (let i=0;i<n;i++){
    const u = h2(i, 1, seed), v = h2(i, 2, seed);
    const wx = x + (u-0.5)*w, wy = y + (v-0.5)*h;
    const [px,py] = p(wx, wy, depth);
    const len = sc(1.4 + h2(i,3,seed)*2.6, depth);
    P.moveTo(px, py); P.lineTo(px + len*0.9, py + len*0.5);
  }
  P.stroke();
  P.restore();
}

/** jagged natural hill silhouette */
export function hills(baseY,amp,seed,color,depth=0,step=60){
  const pts=[[-1400,baseY+900]];
  for(let x=-1400;x<=1400;x+=step){
    const n=Math.sin(x*0.0021+seed)*0.55+Math.sin(x*0.0057+seed*2.3)*0.3+Math.sin(x*0.013+seed*4.1)*0.15;
    pts.push([x, baseY - n*amp]);
  }
  pts.push([1400,baseY+900]);
  return poly(pts,color,null,0,depth);
}
export function arrow(wx,wy,dx,dy,color,lw=3,depth=0,head=1){
  line([[wx,wy],[wx+dx,wy+dy]],color,lw,depth);
  const len=Math.hypot(dx,dy)||1, ux=dx/len, uy=dy/len, hh=10*head;
  const bx=wx+dx, by=wy+dy;
  const l=[bx-ux*hh-uy*hh*0.5, by-uy*hh+ux*hh*0.5];
  const r=[bx-ux*hh+uy*hh*0.5, by-uy*hh-ux*hh*0.5];
  poly([[bx,by],l,r],color,null,0,depth);
}
export function label(str,wx,wy,color,depth=0,size=15){
  const [x,y]=p(wx,wy,depth);
  CTX.save(); CTX.font=`bold ${sc(size,depth)}px FilmBold`;
  const w=CTX.measureText(str).width, pad=sc(7,depth), hh=sc(size*0.82,depth);
  CTX.fillStyle='rgba(16,22,32,0.78)';
  CTX.beginPath(); CTX.roundRect(x-w/2-pad,y-hh-pad*0.5,w+pad*2,hh*2+pad,sc(4,depth)); CTX.fill();
  CTX.fillStyle=color; CTX.textAlign='center'; CTX.textBaseline='middle';
  CTX.fillText(str,x,y); CTX.restore();
}
export function leader(fromW, toW, color=C.inkSoft, depth=0){
  line([fromW,toW],color,1.5,depth,[6,5]);
  circle(toW[0],toW[1],3,color,null,0,depth);
}

export const WIDTH = W, HEIGHT = H;
