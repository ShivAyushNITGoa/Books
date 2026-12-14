// Reusable 2.5D set pieces: water, terrain, bridges, vehicles, hands, forces.
// Every builder draws in world coordinates through the active camera, and takes
// a `depth` so the same object can be placed on different parallax layers.
import {C} from './palette.js';
import {clamp, smooth, mix} from './camera.js';
import * as D from './draw.js';

const {poly, line, circle, box, roundRect, text, label, shade, withAlpha, groundShadow, arrow} = D;

/* ---------------------------------------------------------------- water -- */
export function water(yTop, t, {depth=0.35, h=520, calm=1, color=C.water}={}){
  const P = D.ctx();
  const top = D.p(-1600, yTop, depth)[1];
  const bottom = top + D.sc(h, depth);
  const g = P.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, shade(color, 0.16));
  g.addColorStop(0.35, color);
  g.addColorStop(1, shade(color, -0.22));
  P.fillStyle = g;
  P.fillRect(0, top, 3200, 3200);

  // horizontal depth bands: cheap aerial perspective, reads as distance
  for (let i=0;i<7;i++){
    const y = yTop + 4 + Math.pow(i/7, 1.7)*240;
    P.strokeStyle = withAlpha(C.waterLight, 0.20 - i*0.022);
    P.lineWidth = D.sc(1.4, depth);
    const [x0,y0] = D.p(-1600, y, depth);
    P.beginPath(); P.moveTo(x0, y0); P.lineTo(x0 + 3400*D.sc(1,depth), y0); P.stroke();
  }

  // ripples: tight near the horizon, long in the foreground
  P.save();
  for (let i=0;i<34;i++){
    const f = i/34;
    const yy = yTop + 5 + f*f*250;
    const w = 46 + f*210;
    const [x0,y0] = D.p(-1600 + ((i*173 + t*(14+f*26)) % 3200), yy, depth);
    P.strokeStyle = withAlpha(C.waterLight, (0.34 - f*0.19)*calm);
    P.lineWidth = D.sc(1.0 + f*2.6, depth);
    P.beginPath();
    P.moveTo(x0, y0);
    P.quadraticCurveTo(x0 + D.sc(w*0.5,depth), y0 - D.sc(2.6+f*3.4,depth), x0 + D.sc(w,depth), y0);
    P.stroke();
  }
  P.restore();

  // sun glitter: sparse bright specks in the upper band
  P.save();
  for (let i=0;i<26;i++){
    const f = (i%9)/9;
    const yy = yTop + 6 + f*f*160;
    const xx = -1600 + ((i*263 + t*(9+i%5*4)) % 3200);
    const [x0,y0] = D.p(xx, yy, depth);
    const a = 0.30*calm*(0.4+0.6*Math.sin(i*2.1 + t*2.4));
    if (a <= 0.02) continue;
    P.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
    P.beginPath();
    P.ellipse(x0, y0, D.sc(5+i%4*3, depth), D.sc(1.3, depth), 0, 0, Math.PI*2);
    P.fill();
  }
  P.restore();
}

/* --------------------------------------------------------------- terrain -- */
export function terrain(baseY, {depth=0.5, color=C.grass, dark=C.grassDark, seed=1, amp=34, step=54}={}){
  D.hills(baseY, amp, seed, color, depth, step);
  D.hills(baseY+14, amp*0.48, seed+7.7, dark, depth, step*1.3);
  // grass texture: short strokes following the slope
  const P = D.ctx();
  P.save();
  for (let i=0;i<90;i++){
    const x = -900 + ((i*137 + seed*61) % 1800);
    const n = Math.sin(x*0.0021+seed)*0.55 + Math.sin(x*0.0057+seed*2.3)*0.3;
    const y = baseY - n*amp + 6 + (i%7)*4;
    const [px,py] = D.p(x, y, depth);
    P.strokeStyle = withAlpha(shade(color,-0.22), 0.35);
    P.lineWidth = D.sc(1.2, depth);
    P.beginPath();
    P.moveTo(px, py); P.lineTo(px + D.sc(2.5,depth), py - D.sc(4,depth));
    P.stroke();
  }
  P.restore();
}

/* -------------------------------------------------------------- vehicles -- */
const VEH = {
  car:   {w:64, h:26, body:'#dbe3ea', roof:0.55},
  car2:  {w:64, h:26, body:'#e4b45c'},
  suv:   {w:78, h:34, body:'#7f8ea0'},
  truck: {w:150, h:52, body:'#e6e2d8', cab:'#c85b46'},
  semi:  {w:180, h:58, body:'#e9e5da', cab:'#3f6ea8'},
  bus:   {w:150, h:44, body:'#e8b64a'},
};
/** A side-on vehicle built from rounded boxes; `squash` drives suspension. */
export function vehicle(kind, x, y, s=1, {depth=0, squash=0, flip=1, lights=false, t=0}={}){
  const v = VEH[kind] || VEH.car;
  const w = v.w*s, h = v.h*s;
  const bob = Math.sin(t*7.7)*squash*s*1.6;
  const yy = y - h/2 + bob;
  // shadow
  groundShadow(x, y+1, w*0.55, h*0.16, 0.20, depth);
  if (kind==='truck'||kind==='semi'){
    const cabW = w*0.30;
    // trailer
    roundRect(x - w*0.5 + cabW, yy, w-cabW, h*0.86, 3*s, v.body, C.ink, 1.2, depth);
    // ribs
    for (let i=1;i<5;i++){
      const rx = x - w*0.5 + cabW + (w-cabW)*i/5;
      line([[rx, yy-h*0.34],[rx, yy+h*0.34]], withAlpha(C.ink,0.16), 1.1*s, depth);
    }
    // cab
    roundRect(x - w*0.5 + cabW*0.5, yy - h*0.08, cabW, h*0.94, 4*s, v.cab, C.ink, 1.2, depth);
    // window
    roundRect(x - w*0.5 + cabW*0.5 + cabW*0.18, yy - h*0.30, cabW*0.55, h*0.30, 2*s,
      withAlpha('#cfe6f2',0.95), null, 0, depth);
    wheels([x-w*0.5+cabW*0.55, x-w*0.5+w*0.72, x-w*0.5+w*0.88], y, h*0.30, s, depth, t);
  } else if (kind==='bus'){
    roundRect(x, yy, w, h, 5*s, v.body, C.ink, 1.2, depth);
    for (let i=0;i<5;i++)
      roundRect(x + w*(i-2)/5.4, yy-h*0.12, w*0.13, h*0.34, 2*s, withAlpha('#cfe6f2',0.95), null, 0, depth);
    wheels([x-w*0.30, x+w*0.32], y, h*0.30, s, depth, t);
  } else {
    const roofH = h*0.42;
    // lower body
    roundRect(x, yy, w, h, 4*s, v.body, C.ink, 1.2, depth);
    // cabin
    roundRect(x + (flip>0? -w*0.06 : w*0.06), yy - h*0.30, w*0.60, roofH*1.5, 4*s, shade(v.body,-0.05), C.ink, 1.2, depth);
    // glass
    roundRect(x + (flip>0? -w*0.06 : w*0.06), yy - h*0.28, w*0.50, roofH*1.15, 2.5*s, withAlpha('#cfe6f2',0.9), null, 0, depth);
    wheels([x-w*0.30, x+w*0.30], y, h*0.30, s, depth, t);
  }
  if (lights){
    circle(x + flip*w*0.49, yy+h*0.18, 2.6*s, '#ffe9a8', null, 0, depth);
  }
}
function wheels(xs, y, r, s, depth, t){
  for (const x of xs){
    circle(x, y - r*0.55, r, C.ink, null, 0, depth);
    circle(x, y - r*0.55, r*0.42, shade(C.steelLight,-0.1), null, 0, depth);
    const a = (t*6 + x*0.02);
    line([[x, y-r*0.55],[x+Math.cos(a)*r*0.36, y-r*0.55+Math.sin(a)*r*0.36]], C.ink, 1.2*s, depth);
  }
}

/* ----------------------------------------------------------------- hands -- */
/** Rounded mitten hand, matching the cast style: soft tonal fill, thin contour. */
export function hand(x, y, s=1, {depth=0, rot=0, flip=1, tone='#f0d3b4', sleeve=C.navy}={}){
  const P = D.ctx();
  const [px,py] = D.p(x,y,depth);
  P.save(); P.translate(px,py); P.rotate(rot); P.scale(flip*D.sc(s,depth), D.sc(s,depth));
  // sleeve
  P.beginPath(); P.roundRect(28,-14,54,28,10); P.fillStyle=sleeve; P.fill();
  P.strokeStyle=shade(C.navy,-0.25); P.lineWidth=1.6; P.stroke();
  // palm
  P.beginPath();
  P.moveTo(-24,-16); P.quadraticCurveTo(16,-24, 30,-8);
  P.quadraticCurveTo(38,0, 30,8); P.quadraticCurveTo(16,24,-24,16);
  P.quadraticCurveTo(-32,0,-24,-16); P.closePath();
  const g=P.createLinearGradient(-20,-20,20,20);
  g.addColorStop(0, shade(tone,0.10)); g.addColorStop(1, shade(tone,-0.10));
  P.fillStyle=g; P.fill(); P.strokeStyle=shade(tone,-0.42); P.lineWidth=1.5; P.stroke();
  // thumb
  P.beginPath(); P.ellipse(-6,-20,13,7,-0.5,0,Math.PI*2);
  P.fillStyle=shade(tone,0.05); P.fill(); P.strokeStyle=shade(tone,-0.40); P.lineWidth=1.4; P.stroke();
  // finger creases
  for (let i=0;i<3;i++){
    P.beginPath(); P.moveTo(8+i*6,-6); P.quadraticCurveTo(6+i*6,0,8+i*6,6);
    P.strokeStyle=withAlpha(shade(tone,-0.5),0.5); P.lineWidth=1.1; P.stroke();
  }
  P.restore();
}

/* -------------------------------------------------------------- bridges -- */
/** Deck slab with edge beam. y is the deck top surface. */
export function deck(x0, x1, y, {depth=0, thick=16, color=C.asphalt, edge=C.concrete, rail=true, railC=C.steelLight}={}){
  box((x0+x1)/2, y+thick/2, x1-x0, thick, color,
      {top:shade(color,0.10), side:shade(edge,-0.10), sideW:10, sideH:6, stroke:withAlpha(C.ink,0.35), lw:1.2, depth});
  if (rail){
    line([[x0,y-2],[x1,y-2]], railC, 2.2, depth);
    line([[x0,y-12],[x1,y-12]], railC, 1.4, depth);
    for (let x=x0;x<=x1;x+=26) line([[x,y-12],[x,y-2]], railC, 1.3, depth);
  }
}
/** girder under the deck */
export function girder(x0,x1,y,{depth=0,d=14,color=C.steelMid}={}){
  box((x0+x1)/2, y+d/2, x1-x0, d, color,
      {top:shade(color,0.16), side:shade(color,-0.20), sideW:9, sideH:5, stroke:withAlpha(C.ink,0.4), lw:1.1, depth});
}
export function pier(x, yTop, yBot, w, {depth=0, flare=0.22, color=C.concreteMid}={}){
  const half=w/2, f=w*flare;
  poly([[x-half,yTop],[x+half,yTop],[x+half+f,yBot],[x-half-f,yBot]], color,
       withAlpha(C.ink,0.38), 1.3, depth);
  // tonal side
  poly([[x+half*0.25,yTop],[x+half,yTop],[x+half+f,yBot],[x+half*0.25+f*0.7,yBot]],
       shade(color,-0.13), null, 0, depth);
  // cap
  roundRect(x, yTop-4, w*1.22, 9, 2, shade(color,0.10), withAlpha(C.ink,0.35), 1.1, depth);
}
export function footing(x, y, w, h, {depth=0}={}){
  box(x, y+h/2, w, h, C.concreteDark, {top:shade(C.concreteDark,0.12), side:shade(C.concreteDark,-0.22),
    sideW:12, sideH:6, stroke:withAlpha(C.ink,0.4), lw:1.2, depth});
}
/** ground / soil block with a hatched cut face */
export function soil(x0,x1,y,{depth=0,h=260,color='#c3ae92'}={}){
  box((x0+x1)/2, y+h/2, x1-x0, h, color, {top:shade(color,0.10), side:shade(color,-0.25),
    sideW:16, sideH:8, stroke:withAlpha(C.ink,0.35), lw:1.2, depth});
}

/* truss geometry --------------------------------------------------------- */
export function trussMembers(x0,x1,yTop,yBot,panels,{depth=0,color=C.steel,thick=5}={}){
  const w=(x1-x0)/panels, members=[];
  const top=[], bot=[];
  for(let i=0;i<=panels;i++){ top.push([x0+i*w,yTop]); bot.push([x0+i*w,yBot]); }
  for(let i=0;i<panels;i++){
    members.push({a:top[i], b:top[i+1], kind:'chord'});
    members.push({a:bot[i], b:bot[i+1], kind:'chord'});
    if(i<panels-1) members.push({a:top[i], b:top[i+1]});
    members.push({a:bot[i], b:top[i+1], kind:'diag'});
    members.push({a:bot[i+1],b:top[i+1], kind:'vert'});
  }
  for(let i=0;i<panels;i++){
    members.push({a:top[i], b:bot[i], kind:'vert'});
    members.push({a:top[i], b:bot[i+1], kind:'diag'});
    if(i>0) members.push({a:top[i], b:bot[i-1], kind:'diag'});
  }
  return {members, top, bot, w};
}
export function drawMembers(members, {depth=0, color=C.steel, thick=5, colors=null}={}){
  for (const m of members){
    const c = colors? (colors(m) || color) : color;
    line([m.a, m.b], c, thick, depth);
  }
}

/** force arrow with a label chip */
export function force(from, to, color, {depth=0, lw=4, text:txt=null, size=13}={}){
  arrow(from[0], from[1], to[0]-from[0], to[1]-from[1], color, lw, depth);
  if (txt) label(txt, (from[0]+to[0])/2, (from[1]+to[1])/2 + (to[1]>from[1]?18:-18), '#fff', depth, size);
}

export {poly, line, circle, box, roundRect, text, label, shade, withAlpha, groundShadow, arrow};

/** Directional cast shadow, matching the light coming from upper-left. */
export function cast(wx, wy, w, o={}){
  const {depth=0, alpha=0.16, skew=0.22, squash=0.10}={};
  const [x,y] = D.p(wx, wy, depth);
  const W2 = w*D.sc(1,depth);
  const P = D.ctx();
  P.save();
  P.fillStyle = `rgba(46,40,30,${alpha})`;
  P.beginPath();
  P.ellipse(x - W2*0.10, y + W2*squash, W2*0.55, W2*0.14, 0, 0, Math.PI*2);
  P.fill();
  P.restore();
}

export const easeBack = x => { x=clamp(x)-1; return 1+(2.70158)*x*x*x+(1.70158)*x*x; };
