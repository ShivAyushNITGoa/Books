// Second gag/explainer module: scenes added for narration beats that previously
// reused an existing scene, plus the quick-cut inserts that keep the pace up.
// Same contract as extra.js: each scene declares {part, profile, framings, draw}.
import {C} from './palette.js';
import {clamp, mix, easeOut, easeIn, easeInOut} from './camera.js';
import * as D from './draw.js';
import * as S from './shapes.js';
import * as BD from './backdrop.js';

const {poly, line, circle, box, roundRect, text, label, shade, withAlpha, arrow, vehicle, hand, water, deck, pier} = S;
const TAU = Math.PI*2;
const plate = (tint='#f8a72b') => BD.paperPlate({tint});

/* ------------------------------------------- "a relatively thin-looking road" */
export const p1ThinRoad = {
  part:'system', profile:{min:1.7,target:2.4,max:4.4},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-16,zoom:1.16},{x:-70,y:6,zoom:1.08}],
  draw(ctx,t,shot){
    D.skyGradient('#cfe3ef','#eef4e9');
    const dy=346, L=-560, R=560;
    // a side elevation over water: thin road slab over deep piers
    D.hills(dy+120, 30, 3.7, C.hillFar, -0.55, 90);
    water(dy+150, t, {depth:0.25, calm:0.8, h:900});
    for (const x of [-420,-140,140,420]){
      pier(x, dy+10, dy+160, 26, {depth:0.1});
      for (let k=0;k<3;k++)
        line([[x-16, dy+126+k*12],[x+16, dy+126+k*12]], withAlpha('#ffffff',0.20-k*0.05), 2.4, 0.105);
    }
    // the road: deliberately thin against the piers
    box(0, dy+4, 1160, 16, C.concreteMid,
      {top:'#5f656d', side:C.concreteDark, sideW:22, sideH:12,
       stroke:withAlpha(C.ink,0.42), lw:1.6, depth:0.1});
    line([[L+16,dy-6],[R-16,dy-6]], withAlpha('#ffffff',0.42), 2.2, 0.105);
    for (let x=L+26;x<R-26;x+=58) line([[x,dy-6],[x+26,dy-6]], withAlpha('#ffffff',0.5), 2, 0.105);
    // traffic streaming over it: cars, semis and one long freight
    for (let i=0;i<4;i++){
      const u=(t*0.32 + i*0.25)%1;
      vehicle(i%2?'truck':'car', L+60+u*(R-L-120), dy-20, i%2?0.9:0.82, {depth:0.115, squash:0.25, t});
    }
    for (let i=0;i<2;i++){
      const u=(t*0.26 + 0.16 + i*0.41)%1;
      vehicle(i?'semi':'car', L+40+u*(R-L-80), dy-34, i?0.9:0.85, {depth:0.12, squash:0.2, t});
    }
    // dimension bracket on the thin slab
    const bx=250;
    line([[bx,dy-12],[bx,dy+16]], withAlpha(C.ink,0.5), 2, 0.2);
    line([[bx-18,dy+2],[bx+18,dy+2]], withAlpha(C.ink,0.4), 2, 0.2);
    label('THIN ROAD · ~30 cm', bx+150, dy-70, '#fff', 0.2, 13);
    const lt=line([[bx+18,dy-64],[bx+8,dy-10]], withAlpha(C.ink,0.42), 1.6, 0.2);
    // the load above it, compressed into a counter
    const load = Math.round(4000 + 260*Math.sin(t*1.1));
    roundRect(-420, 110, 300, 76, 14, 'rgba(16,22,32,0.82)', null, 0, 0.2);
    D.text('ON THE SAME SLAB', -420, 94, {size:12, color:withAlpha('#ffffff',0.68), depth:0.21});
    D.text(`${load.toLocaleString()} t`, -420, 124, {size:26, color:'#ffc65e', depth:0.21});
    D.textScreen('HOW CAN A THIN ROAD HOLD ALL THAT?', D.WIDTH/2, 670, {size:20, color:C.inkSoft});
  }
};

/* -------------------------------------------------- "your car pushes down" */
export const p1PushDown = {
  part:'system', profile:{min:1.6,target:2.2,max:4.0},
  framings:[{x:0,y:0,zoom:1.0},{x:-40,y:-10,zoom:1.16}],
  draw(ctx,t,shot){
    plate('#f8a72b');
    const dy=300, L=-520, R=520;
    // deck, girder and piers in a tight section
    box(0, dy+18, 1000, 22, C.concreteMid,
      {top:'#5f656d', side:C.concreteDark, sideW:18, sideH:10,
       stroke:withAlpha(C.ink,0.42), lw:1.5, depth:0.1});
    for (let x=L+30;x<R-30;x+=62) line([[x,dy+8],[x+30,dy+8]], withAlpha('#ffffff',0.45), 2, 0.105);
    S.girder(L+30, R-30, dy+52, {depth:0.1, d:26, color:C.steelMid});
    for (const x of [-340,-100,100,340]) pier(x, dy+78, dy+300, 28, {depth:0.1});
    // the car: bobs on its springs, load arrow pulses
    const bob=Math.sin(t*5.2)*2.2;
    vehicle('car', 0, dy-6+bob, 1.35, {depth:0.15, squash:0.30, t});
    const pulse=0.62+0.38*Math.sin(t*4.0);
    // big downward arrow under the car
    arrow(0, dy-96, 0, 66+18*pulse, C.tension, 7, 0.22);
    // force path arrows continuing into the girder
    for (let i=0;i<4;i++){
      const u=(t*0.9+i*0.25)%1;
      const yy = dy+64 + u*92;
      arrow(0, yy, 0, 30, withAlpha(C.tension, 0.75*(1-u*0.6)), 4.5, 0.2);
    }
    // spread arrows along the girder to the supports
    for (const sgn of [-1,1]){
      arrow(sgn*40, dy+68, sgn*150, 6, withAlpha(C.compression,0.8), 4.5, 0.18);
      arrow(sgn*210, dy+74, sgn*90, 10, withAlpha(C.compression,0.55), 3.6, 0.18);
    }
    label('CAR PUSHES DOWN', 0, dy-104, '#fff', 0.24, 14);
    label('DECK → GIRDER', 0, dy+70, '#fff', 0.24, 12);
    label('→ PIERS', -260, dy+130, '#fff', 0.19, 11.5);
    label('→ PIERS',  260, dy+130, '#fff', 0.19, 11.5);
    D.textScreen('EVERY PUSH HAS SOMEWHERE TO GO', D.WIDTH/2, 664, {size:18, color:C.inkSoft});
  }
};

/* ------------------------------------ "two forces: tension and compression" */
export const p3Forces = {
  part:'forces', profile:{min:1.6,target:2.2,max:4.2},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-12,zoom:1.12}],
  draw(ctx,t,shot){
    plate('#f8a72b');
    D.textScreen('TWO FORCES, ONE BRIDGE', D.WIDTH/2, 74, {size:19, color:withAlpha(C.ink,0.62)});
    const cy=320, s1=0.5+0.5*Math.sin(t*2.3), s2=0.5+0.5*Math.sin(t*2.3+Math.PI);
    // LEFT: tension — a band being pulled apart
    {
      const bx=-310, bw=150+70*s1;
      poly([[bx-bw, cy-16],[bx-40, cy-7],[bx+40, cy-7],[bx+bw, cy-16],
            [bx+bw, cy+16],[bx+40, cy+7],[bx-40, cy+7],[bx-bw, cy+16]],
           withAlpha(C.tension,0.75), shade(C.tension,-0.35), 2.2, 0.2);
      arrow(bx-bw-26, cy, -50, 0, C.tension, 5, 0.28);
      arrow(bx+bw+26, cy,  50, 0, C.tension, 5, 0.28);
      label('TENSION · PULLS', bx, cy-108, '#fff', 0.3, 16);
      // two arrows in the band itself
      arrow(bx-50, cy, 34, 0, '#ffffff', 3, 0.22);
      arrow(bx+50, cy, -34, 0, '#ffffff', 3, 0.22);
      D.textScreen('stretches apart', bx, cy+112, {size:16, color:withAlpha(C.ink,0.72)});
    }
    // divider
    line([[0,150],[0,500]], withAlpha(C.ink,0.18), 2, 0.1);
    D.text('vs', 0, 132, {size:16, color:withAlpha(C.ink,0.5), depth:0.12});
    // RIGHT: compression — a spring being squeezed
    {
      const bx=310, halfW=150-64*s2;
      const cs=[];
      for (let i=0;i<=18;i++){
        const u=i/18;
        cs.push([bx-halfW+2*halfW*u, cy + (i%2? -32:32)]);
      }
      line(cs, C.steelDark, 5.5, 0.2);
      for (const sgn of [-1,1])
        box(bx+sgn*(halfW+16), cy, 26, 94, C.steel,
          {top:shade(C.steel,0.2), side:shade(C.steel,-0.22), sideW:10, sideH:6,
           stroke:withAlpha(C.ink,0.42), lw:1.3, depth:0.25});
      hand(bx-halfW-112, cy, 1.0, {depth:0.3, rot:-0.04, flip:1});
      hand(bx+halfW+112, cy, 1.0, {depth:0.3, rot:0.04, flip:-1});
      arrow(bx-halfW-34, cy, 44, 0, C.compression, 5, 0.28);
      arrow(bx+halfW+34, cy, -44, 0, C.compression, 5, 0.28);
      label('COMPRESSION · SQUEEZES', bx, cy-108, '#fff', 0.3, 16);
      D.textScreen('pushes together', bx, cy+112, {size:16, color:withAlpha(C.ink,0.72)});
    }
  }
};

/* --------------------------------- "two people crushing a giant metal can" */
export const p3CanCrush = {
  part:'forces', profile:{min:1.6,target:2.2,max:4.0},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-8,zoom:1.14}],
  draw(ctx,t,shot){
    plate('#f8a72b');
    const cy=360;
    const crush = 0.25 + 0.75*(0.5+0.5*Math.sin(t*1.9));
    // the can: a tall cylinder in elevation, denting inward
    const cw=170*(1-crush*0.28), ch=240;
    const P=D.ctx();
    // body with a pinched waist
    const [px,py]=D.p(0, cy, 0.2);
    const sc=D.sc(1,0.2);
    P.save(); P.translate(px,py); P.scale(sc,sc);
    P.beginPath();
    P.moveTo(-cw/2, -ch/2);
    P.lineTo(cw/2, -ch/2);
    P.quadraticCurveTo(cw/2*0.62, 0, cw/2, ch/2);
    P.lineTo(-cw/2, ch/2);
    P.quadraticCurveTo(-cw/2*0.62, 0, -cw/2, -ch/2);
    P.closePath();
    const g=P.createLinearGradient(-cw/2,0,cw/2,0);
    g.addColorStop(0,'#8f9aa6'); g.addColorStop(0.35,'#e7edf3'); g.addColorStop(0.62,'#c3ccd5'); g.addColorStop(1,'#7f8a96');
    P.fillStyle=g; P.fill();
    P.strokeStyle=withAlpha(C.ink,0.55); P.lineWidth=2.4; P.stroke();
    // ribs
    for (let k=-1;k<=1;k++){
      P.beginPath();
      P.moveTo(-cw/2*0.9, k*70 - 8);
      P.quadraticCurveTo(0, k*70 + 8, cw/2*0.9, k*70 - 8);
      P.strokeStyle=withAlpha(C.steelDark,0.45); P.lineWidth=2; P.stroke();
    }
    // rim
    P.beginPath(); P.ellipse(0,-ch/2, cw/2, 12, 0, 0, TAU);
    P.fillStyle='#dde5ec'; P.fill(); P.strokeStyle=withAlpha(C.ink,0.5); P.lineWidth=1.8; P.stroke();
    P.restore();
    // two big mitten hands pressing from both sides
    hand(-cw/2-34, cy, 1.35, {depth:0.32, rot:-0.02, flip:1, tone:'#efd0ae'});
    hand( cw/2+34, cy, 1.35, {depth:0.32, rot: 0.02, flip:-1, tone:'#e6c3a0'});
    for (const sgn of [-1,1]){
      arrow(sgn*(cw/2+120), cy, -sgn*48*crush, 0, C.compression, 6, 0.34);
      for (let k=0;k<3;k++)
        line([[sgn*(cw/2+150+k*14), cy-40+k*26],[sgn*(cw/2+134+k*14), cy-40+k*26]],
             withAlpha(C.compression,0.35), 3, 0.34);
    }
    label('COMPRESSION', 0, cy-190, '#fff', 0.32, 18);
    D.groundShadow(0, cy+ch/2+12, 130, 16, 0.2, 0.18);
    D.textScreen('SQUEEZED FROM OPPOSITE SIDES', D.WIDTH/2, 668, {size:17, color:C.inkSoft});
  }
};

/* ------------------------------------- overview card: four bridge families */
export const p5Types = {
  part:'types', profile:{min:1.8,target:2.4,max:4.4},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-10,zoom:1.12}],
  draw(ctx,t,shot){
    plate('#3d7bbf');
    D.textScreen('NOT EVERY BRIDGE IS THE SAME', D.WIDTH/2, 76, {size:19, color:withAlpha(C.ink,0.62)});
    const items=[
      {name:'BEAM',   x:-450, y:250},
      {name:'ARCH',   x:-150, y:250},
      {name:'SUSPENSION', x:150, y:250},
      {name:'CABLE-STAYED', x:450, y:250},
    ];
    items.forEach((it,i)=>{
      const a = clamp((shot.p*4.2 - i*0.72)/0.4);
      if (a<=0) return;
      ctx.save(); ctx.globalAlpha = easeOut(a);
      const {x,y}=it;
      // card
      roundRect(x, y+66, 250, 196, 12, 'rgba(255,255,255,0.72)', withAlpha(C.ink,0.28), 1.6, 0.12);
      label(it.name, x, y-28, '#fff', 0.2, 13);
      const dY=y+110;
      if (i===0){
        box(x, dY, 210, 12, C.steelMid, {top:shade(C.steelLight,0.1), side:shade(C.steelDark,-0.2), sideW:8, sideH:5, stroke:withAlpha(C.ink,0.4), lw:1.1, depth:0.15});
        pier(x-86, dY+12, dY+56, 18, {depth:0.14});
        pier(x+86, dY+12, dY+56, 18, {depth:0.14});
      } else if (i===1){
        for (let k=0;k<14;k++){
          const u0=k/14, u1=(k+1)/14;
          const ax=x-105+210*u0, ay=dY-40+70*Math.pow((u0-0.5)*2,2);
          const bx=x-105+210*u1, by=dY-40+70*Math.pow((u1-0.5)*2,2);
          line([[ax,ay],[bx,by]], C.amberDeep, 9, 0.16);
        }
        box(x, dY+44, 216, 10, C.steelDark, {depth:0.15});
        pier(x-92, dY+4, dY+64, 18, {depth:0.14});
        pier(x+92, dY+4, dY+64, 18, {depth:0.14});
      } else if (i===2){
        for (const tx of [x-70, x+70])
          box(tx, dY+8, 12, 86, C.concreteMid, {top:shade(C.concrete,0.14), side:shade(C.concreteDark,-0.2), sideW:6, sideH:4, stroke:withAlpha(C.ink,0.4), lw:1, depth:0.15});
        const cp=[];
        for (let k=0;k<=20;k++){
          const u=k/20, xx=x-105+210*u;
          const sag=46*(1-Math.cos((xx-x)/70*Math.PI*0.5));
          cp.push([xx, dY-30+sag]);
        }
        line(cp, C.steelDark, 2.6, 0.17);
        for (let k=0;k<7;k++){
          const xx=x-90+k*30;
          line([[xx, dY-30+46*(1-Math.cos((xx-x)/70*Math.PI*0.5))],[xx, dY+34]], withAlpha(C.steelDark,0.55), 1.6, 0.17);
        }
        box(x, dY+38, 214, 10, C.steelDark, {depth:0.16});
      } else {
        box(x, dY+6, 12, 96, C.concreteMid, {top:shade(C.concrete,0.14), side:shade(C.concreteDark,-0.2), sideW:6, sideH:4, stroke:withAlpha(C.ink,0.4), lw:1, depth:0.15});
        for (let k=1;k<=5;k++){
          for (const sgn of [-1,1]){
            line([[x+sgn*6, dY-34],[x+sgn*(36+k*14), dY+36]], withAlpha(C.steelDark,0.85), 1.8, 0.17);
          }
        }
        box(x, dY+40, 214, 10, C.steelDark, {depth:0.16});
      }
      ctx.restore();
    });
    D.textScreen('DISTANCE · TERRAIN · MATERIALS · LOADS', D.WIDTH/2, 660, {size:16, color:withAlpha(C.ink,0.66)});
  }
};

/* ------------------------ "an arch pushes outward at its ends" — arch thrust */
export const p5ArchThrust = {
  part:'types', profile:{min:1.7,target:2.4,max:4.6},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:6,zoom:1.14}],
  draw(ctx,t,shot){
    plate('#d98a3c');
    const deckY=250, springY=520;
    // valley floor and abutments
    poly([[-660,springY+8],[660,springY+8],[660,640],[-660,640]], withAlpha('#c8b295',0.9), null, 0, 0.12);
    for (let i=0;i<30;i++){
      const gx=-640+((i*61)%1260);
      line([[gx,springY+12],[gx-4,springY]], withAlpha(C.hillDark,0.3), 2, 0.125);
    }
    // the arch rib: voussoirs along a parabolic curve
    const N=17, TH=26;
    const at=(u)=>{
      const xx=mix(-420,420,u);
      const yy=springY - Math.sin(u*Math.PI)*220;
      return [xx,yy];
    };
    for (let i=0;i<N;i++){
      const [xa,ya]=at(i/N), [xb,yb]=at((i+1)/N);
      const ang=Math.atan2(yb-ya, xb-xa);
      const w=Math.hypot(xb-xa,yb-ya)+1.4;
      const P=D.ctx();
      const [px,py]=D.p((xa+xb)/2,(ya+yb)/2,0.18);
      P.save(); P.translate(px,py); P.rotate(ang); P.scale(D.sc(1,0.18),D.sc(1,0.18));
      P.beginPath(); P.roundRect(-w/2,-TH/2,w,TH,3);
      P.fillStyle = i%2 ? '#d99a4e' : '#cf8c3f'; P.fill();
      P.strokeStyle=withAlpha('#6b3d14',0.5); P.lineWidth=1.2; P.stroke();
      P.restore();
    }
    // deck above the arch with a hanger at each third
    deck(-520, 520, deckY, {depth:0.1, thick:14});
    for (const x of [-330,-110,110,330]) line([[x,deckY+8],[x, springY - Math.sin((x+420)/840*Math.PI)*220]], withAlpha(C.steelDark,0.8), 3.6, 0.14);
    for (let i=0;i<3;i++) vehicle(i===1?'truck':'car', -300+i*300+((t*90)%140), deckY-22, 0.85, {depth:0.12, squash:0.2, t});
    // abutments / foundations under each springing
    for (const sgn of [-1,1]){
      const ax=sgn*430;
      box(ax, springY+44, 96, 78, C.concreteDark,
        {top:shade(C.concreteMid,0.1), side:shade(C.concreteDark,-0.28), sideW:16, sideH:9,
         stroke:withAlpha(C.ink,0.42), lw:1.5, depth:0.14});
      // outward thrust arrows from the springing into the abutment
      const pulse=0.7+0.3*Math.sin(t*3.2);
      arrow(ax - sgn*30, springY+20, sgn*(80+18*pulse), 6, C.tension, 6, 0.24);
      // ground reaction pushing back
      arrow(ax + sgn*96, springY+54, -sgn*(58+12*pulse), 0, C.compression, 5, 0.22);
      for (let k=0;k<3;k++)
        line([[ax+sgn*(110+k*12), springY+78+k*10],[ax+sgn*(104+k*12), springY+92+k*10]],
             withAlpha(C.compression,0.5), 2.4, 0.2);
    }
    // compression arrows following the rib
    for (const u of [0.14,0.32,0.5,0.68,0.86]){
      const [x0,y0]=at(u-0.02), [x1,y1]=at(u+0.02);
      const ang=Math.atan2(y1-y0, x1-x0);
      const [mx,my]=at(u);
      // perpendicular displacement: arrows point along the rib tangent, inward down each half
      const dir = u<0.5 ? -1 : 1;
      const dx=Math.cos(ang)*44*dir, dy=Math.sin(ang)*44*dir;
      arrow(mx, my - TH*0.86, dx, dy, withAlpha(C.compression,0.85), 4, 0.2);
    }
    label('FORCES FOLLOW THE ARCH', 0, deckY-58, '#fff', 0.2, 14);
    label('PUSHES OUTWARD', -440, springY+102, '#fff', 0.22, 12.5);
    label('PUSHES OUTWARD',  440, springY+102, '#fff', 0.22, 12.5);
    label('FOUNDATION RESISTS', -440, springY+140, '#fff', 0.22, 12);
    label('FOUNDATION RESISTS',  440, springY+140, '#fff', 0.22, 12);
    D.textScreen('THE ARCH LEANS OUT — THE GROUND MUST HOLD IT IN', D.WIDTH/2, 678, {size:16, color:C.inkSoft});
  }
};

/* ----------------------------- "the load travels from the deck to the anchors" */
export const p5LoadPath = {
  part:'types', profile:{min:1.8,target:2.5,max:4.6},
  framings:[{x:0,y:0,zoom:1.0},{x:-40,y:-14,zoom:1.12}],
  draw(ctx,t,shot){
    plate('#3d7bbf');
    const dy=430, L=-600, R=600;
    const ANCHX=468, ANCHY=dy-14;          // cable anchorage point (just above the deck)
    const cableY = (x)=>{
      const ax=Math.abs(x);
      // the main cable sags: lowest at midspan, high at the tower tops
      if (ax <= 330) return dy-318 + Math.cos(x/330*Math.PI*0.5)*150;
      const u = Math.min(1, (ax-330)/(ANCHX-330));
      return mix(dy-318, ANCHY, u);
    };
    // water and deck
    water(dy+120, t, {depth:0.3, calm:0.8, h:900});
    deck(L, R, dy, {depth:0.1, thick:18});
    // towers + anchorage blocks
    for (const tx of [-330, 330]){
      for (const sgn of [-1,1])
        box(tx+sgn*18, dy-150, 18, 330, C.concreteMid,
          {top:shade(C.concrete,0.14), side:shade(C.concreteDark,-0.24), sideW:8, sideH:5,
           stroke:withAlpha(C.ink,0.4), lw:1.3, depth:0.08});
      for (const by of [dy-250, dy-170, dy-90])
        line([[tx-24,by],[tx+24,by]], C.concreteDark, 5, 0.085);
    }
    for (const sgn of [-1,1])
      box(sgn*ANCHX, dy+30, 74, 56, C.concreteDark,
        {top:shade(C.concreteMid,0.12), side:shade(C.concreteDark,-0.28), sideW:14, sideH:8,
         stroke:withAlpha(C.ink,0.42), lw:1.4, depth:0.09});
    // main cable: tower top, sag between, back-stay into the anchor block
    {
      const pts=[];
      for (let i=0;i<=64;i++){
        const x=-ANCHX+(2*ANCHX)*i/64;
        pts.push([x, cableY(x)]);
      }
      line(pts, C.steelDark, 4.5, 0.12);
    }
    // hangers
    for (let k=0;k<13;k++){
      const x=-288+k*48;
      line([[x, cableY(x)],[x, dy+2]], withAlpha(C.steelDark,0.8), 2.2, 0.12);
    }
    // a truck on the deck
    vehicle('truck', -120, dy-18, 1.0, {depth:0.14, squash:0.3, t});
    // animated load-path dots: deck → suspender → main cable → tower → anchorage
    const flow = (t*0.45)%1;
    const hx0=-120, hx1=hx0+180;            // the loaded hanger sits at x = hx1 (60)
    for (const side of [-1,1]){
      const A=hx1*side;
      for (let k=0;k<6;k++){
        const u=(flow + k/6)%1;
        let px, py;
        if (u<0.28){                        // along the deck to the loaded hanger
          const a=u/0.28;
          px=hx0 + (A-hx0)*a;
          py=dy-6;
        } else if (u<0.50){                 // up the hanger
          const a=easeInOut((u-0.28)/0.22);
          px=A;
          py=mix(dy-6, cableY(A), a);
        } else if (u<0.78){                 // along the cable to the tower top
          const a=(u-0.50)/0.28;
          px=mix(A, side*330, a);
          py=cableY(px);
        } else {                            // down the back-stay into the anchorage
          const a=(u-0.78)/0.22;
          px=mix(side*330, side*ANCHX, a);
          py=cableY(px);
        }
        circle(px, py, 6.4, withAlpha('#ffc65e',0.95), withAlpha('#7a4a00',0.5), 1.4, 0.3);
      }
    }
    // step labels
    const labels=[
      {t:'DECK', x:-120, y:dy+58},
      {t:'SUSPENDER', x:150, y:dy-146},
      {t:'MAIN CABLE', x:0, y:150-38},
      {t:'TOWER', x:-330, y:dy-360},
      {t:'ANCHORAGE', x:-ANCHX, y:dy+82},
    ];
    labels.forEach((l)=>label(l.t, l.x, l.y, '#fff', 0.24, 12));
    D.textScreen('LOAD PATH: DECK → SUSPENDER → CABLE → TOWER → ANCHOR', D.WIDTH/2, 668, {size:15, color:C.inkSoft});
  }
};

/* --------------------------- "bumps, uneven surfaces, braking, movement" */
export const p6Bumps = {
  part:'loads', profile:{min:1.6,target:2.2,max:4.2},
  framings:[{x:0,y:0,zoom:1.0},{x:-60,y:-10,zoom:1.16}],
  draw(ctx,t,shot){
    plate('#8f7fc0');
    D.textScreen('DYNAMIC LOAD · NOT JUST WEIGHT', D.WIDTH/2, 74, {size:18, color:withAlpha(C.ink,0.62)});
    const dy=420, L=-580, R=580;
    // deck with a visible bump at 1/3 and a joint gap at 2/3
    box(0, dy+4, 1200, 18, C.concreteMid,
      {top:'#5f656d', side:C.concreteDark, sideW:20, sideH:11,
       stroke:withAlpha(C.ink,0.42), lw:1.5, depth:0.1});
    // bump: a small hump drawn above the slab
    poly([[-130,dy-5],[-100,dy-22],[-70,dy-26],[-40,dy-22],[-10,dy-5]], withAlpha('#6d737b',1), withAlpha(C.ink,0.4), 1.4, 0.11);
    // expansion joint gap
    box(170, dy+4, 16, 18, withAlpha('#20252c',0.9), {depth:0.115});
    // piers
    for (const x of [-430,-150,150,430]) pier(x, dy+22, dy+170, 26, {depth:0.1});
    // truck travels across at speed
    const u = (t*0.34)%1;
    const x = mix(L+80, R-80, u);
    // bounce on the bump
    const bumpU = (x+100)/1100;
    const hit = Math.exp(-Math.pow((x+70)/74, 2));
    const bounce = Math.abs(Math.sin(t*13))*hit*18;
    vehicle('semi', x, dy-22-bounce, 1.15, {depth:0.14, squash:0.6+hit, t});
    // impact burst at the bump
    if (hit>0.25){
      for (let k=0;k<5;k++){
        const ang=-Math.PI/2 + (k-2)*0.36;
        line([[x+Math.cos(ang)*60, dy-30+Math.sin(ang)*60],
              [x+Math.cos(ang)*(86+hit*30), dy-30+Math.sin(ang)*(86+hit*30)]],
             withAlpha(C.tension,0.7*hit), 3.4, 0.3);
      }
    }
    // a moving load gauge: baseline weight + dynamic spike
    const gx=-420, gy=112, gw=300, gh=56;
    roundRect(gx, gy, gw, gh, 10, 'rgba(16,22,32,0.84)', null, 0, 0.2);
    D.text('LOAD', gx-108, gy, {size:12, color:withAlpha('#ffffff',0.7), depth:0.21});
    const base=0.42, dyn=Math.min(0.55, hit*0.55 + 0.08*Math.abs(Math.sin(t*6)));
    roundRect(gx-30, gy, (gw-60)*base, gh-18, 5, C.steelLight, null, 0, 0.21);
    roundRect(gx-30+(gw-60)*base, gy, (gw-60)*dyn, gh-18, 5, C.tension, null, 0, 0.215);
    D.text(`+${Math.round(dyn*100)}%`, gx+gw/2-6, gy+gh-6, {size:12, color:'#ffc65e', depth:0.22});
    // braking skid marks and a BRAKE label
    for (let k=0;k<3;k++)
      line([[x-150-k*10, dy-10],[x-96-k*10, dy-10]], withAlpha(C.ink,0.35), 3, 0.12);
    const items=[{t:'BUMPS', x:-330, y:268, on:hit>0.3},
                 {t:'UNEVEN SURFACES', x:-80, y:268, on:true},
                 {t:'BRAKING', x:190, y:268, on:u>0.55},
                 {t:'MOVEMENT', x:430, y:268, on:true}];
    items.forEach((it,i)=>label(it.t, it.x, it.y, '#fff', 0.2+(it.on?0.02:0), 12));
  }
};

/* ----------------------------- "engineers calculate different load scenarios" */
export const p6LoadCases = {
  part:'loads', profile:{min:1.8,target:2.4,max:4.4},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-10,zoom:1.12}],
  draw(ctx,t,shot){
    plate('#8f7fc0');
    D.textScreen('LOAD CASES · THE ENGINEER’S CHECKLIST', D.WIDTH/2, 74, {size:18, color:withAlpha(C.ink,0.62)});
    const cards=[
      {x:-390, t:'SPREAD OUT', ok:true},
      {x:0,    t:'ONE SIDE JAMMED', ok:false},
      {x:390,  t:'HEAVY CONVOY', ok:true},
    ];
    cards.forEach((c,i)=>{
      const a=clamp((shot.p*3.4 - i*0.55)/0.55);
      if (a<=0) return;
      ctx.save(); ctx.globalAlpha=easeOut(a);
      roundRect(c.x, 350, 340, 300, 14, 'rgba(255,255,255,0.78)', withAlpha(C.ink,0.3), 1.6, 0.14);
      label(c.t, c.x, 186, '#fff', 0.2, 13);
      // mini deck in plan view
      const dy=372;
      roundRect(c.x, dy, 286, 88, 8, C.asphalt, withAlpha(C.ink,0.35), 1.4, 0.16);
      for (let k=0;k<6;k++) line([[c.x-130+k*46, dy],[c.x-108+k*46, dy]], C.roadLine, 2, 0.165);
      if (i===0){
        for (let k=0;k<6;k++){
          const xx=c.x-112+k*44;
          roundRect(xx, dy-20, 30, 18, 4, '#e6ebf0', C.ink, 1.1, 0.17);
        }
      } else if (i===1){
        for (let k=0;k<9;k++){
          const xx=c.x-112+(k%3)*34+Math.sin(k*2)*2;
          const yy=dy-26+Math.floor(k/3)*19;
          roundRect(xx, yy, 30, 17, 4, k%3? '#ffd9a8':'#ffc47a', C.tension, 1.4, 0.17);
        }
        // dashed box around the jam
        for (let k=0;k<10;k++){
          line([[c.x-124+k*26, dy-48],[c.x-114+k*26, dy-48]], C.tension, 3, 0.175);
          line([[c.x-124+k*26, dy+2],[c.x-114+k*26, dy+2]], C.tension, 3, 0.175);
        }
      } else {
        for (let k=0;k<2;k++){
          const xx=c.x-90+k*130;
          roundRect(xx, dy-22, 90, 26, 5, '#c85b46', C.ink, 1.3, 0.17);
          roundRect(xx+60, dy-18, 24, 20, 4, '#e6e2d8', C.ink, 1.2, 0.172);
        }
      }
      // verdict strip
      const okc = c.ok ? C.okay : C.warn;
      roundRect(c.x, 464, 210, 34, 8, withAlpha(okc,0.16), withAlpha(okc,0.7), 1.6, 0.18);
      D.text(c.ok ? 'DESIGN FOR IT' : 'WORST CASE · CHECK IT', c.x, 464, {size:12, color:shade(okc,-0.4), depth:0.19});
      ctx.restore();
    });
    D.textScreen('WEIGHTS · PATTERNS · COMBINATIONS', D.WIDTH/2, 656, {size:15, color:withAlpha(C.ink,0.66)});
  }
};

/* ------------------------- "expansion joints and specially designed bearings" */
export const p7Bearing = {
  part:'nature', profile:{min:1.7,target:2.3,max:4.2},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:10,zoom:1.16}],
  draw(ctx,t,shot){
    plate('#3d7bbf');
    D.textScreen('EXPANSION JOINT + BEARING', D.WIDTH/2, 74, {size:18, color:withAlpha(C.ink,0.62)});
    const dy=300;
    // two deck ends meeting at a joint with a gap that opens/closes
    const gap = 26 + 22*Math.sin(t*1.8);
    for (const sgn of [-1,1]){
      const x = sgn*(gap+230);
      box(x, dy, 440, 30, C.concreteMid,
        {top:'#5f656d', side:C.concreteDark, sideW:22, sideH:12,
         stroke:withAlpha(C.ink,0.42), lw:1.6, depth:0.1});
      // asphalt stripes
      for (let k=0;k<6;k++)
        line([[x-180+k*72, dy-12],[x-140+k*72, dy-12]], withAlpha('#ffffff',0.4), 2.2, 0.105);
      // finger joint teeth at the meeting edge
      for (let k=0;k<4;k++)
        roundRect(sgn*(gap+12), dy-8+k*6, 26, 4, 1.5, C.steelLight, withAlpha(C.ink,0.35), 1, 0.12);
    }
    // bearing under the right-hand deck: stack of elastomer + steel plates
    {
      const bx=300, by=dy+46;
      box(bx, by, 78, 14, C.steelDark, {top:shade(C.steelLight,0.1), side:shade(C.steelDark,-0.24), sideW:10, sideH:6, stroke:withAlpha(C.ink,0.42), lw:1.3, depth:0.14});
      box(bx, by+14, 66, 22, C.navyMid, {top:shade(C.navyMid,0.2), side:shade(C.navyMid,-0.2), sideW:8, sideH:5, stroke:withAlpha(C.ink,0.4), lw:1.2, depth:0.14});
      box(bx, by+32, 78, 12, C.steelDark, {top:shade(C.steelLight,0.1), side:shade(C.steelDark,-0.24), sideW:10, sideH:6, stroke:withAlpha(C.ink,0.42), lw:1.3, depth:0.14});
      // pier cap and shaft below the bearing
      box(bx, by+80, 150, 30, C.concreteDark, {top:shade(C.concreteMid,0.1), side:shade(C.concreteDark,-0.26), sideW:14, sideH:8, stroke:withAlpha(C.ink,0.4), lw:1.4, depth:0.13});
      pier(bx, by+95, by+250, 46, {depth:0.12});
      label('BEARING', bx+150, by+14, '#fff', 0.2, 12);
      line([[bx+96, by+8],[bx+40, by+18]], withAlpha(C.ink,0.4), 1.6, 0.2);
    }
    // motion arrows: the left deck slides, both rotate slightly
    const slide = 34*Math.sin(t*1.8);
    arrow(-360, dy+70, 90+slide, 0, C.compression, 5, 0.2);
    arrow(-360, dy+96, 90-slide, 0, withAlpha(C.tension,0.85), 4, 0.2);
    // rotation arrow on the right deck end
    {
      const P=D.ctx();
      const [cx,cy]=D.p(-gap-40, dy+46, 0.22);
      P.save(); P.strokeStyle=withAlpha(C.ink,0.6); P.lineWidth=3;
      P.beginPath(); P.arc(cx,cy,26, Math.PI*0.15, Math.PI*1.35); P.stroke();
      P.restore();
      label('ROTATION', -gap-118, dy+152, '#fff', 0.2, 12);
    }
    label('SLIDES', -420, dy+130, '#fff', 0.2, 12);
    label('JOINT OPENS / CLOSES', 0, dy-60, '#fff', 0.2, 12.5);
    D.textScreen('MOVEMENT IS DESIGNED IN — NOT PREVENTED', D.WIDTH/2, 664, {size:16, color:C.inkSoft});
  }
};

/* -------------------- "special bearings, flexible connections" for earthquakes */
export const p7Seismic = {
  part:'nature', profile:{min:1.8,target:2.4,max:4.4},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:6,zoom:1.14}],
  draw(ctx,t,shot){
    plate('#3d7bbf');
    D.textScreen('EARTHQUAKE · THE GROUND MOVES', D.WIDTH/2, 74, {size:18, color:withAlpha(C.ink,0.62)});
    const shake = Math.sin(t*11)*14*clamp((shot.p*2.2));
    const dy=310;
    // ground: a soil block that shudders as one, with a wave running through it
    poly([[-660,470],[660,470],[660,640],[-660,640]], '#c1a98b', null, 0, 0.12);
    for (let i=0;i<5;i++){
      const y=486+i*28;
      const pts=[];
      for (let k=0;k<=24;k++){
        const x=-660+k*55;
        pts.push([x+shake*0.4, y + Math.sin(k*0.9 + t*8 + i)*5]);
      }
      line(pts, withAlpha(C.ink,0.14), 2.2, 0.13);
    }
    // two piers and a deck, sitting on base-isolation bearings. The piers are
    // tapered columns, the bearings sit between the pier cap and the deck.
    for (const px of [-230, 230]){
      const sx = shake*0.35;
      box(px+sx, dy+196, 76, 20, C.concreteDark,
        {top:shade(C.concreteMid,0.14), side:shade(C.concreteDark,-0.26), sideW:14, sideH:9,
         stroke:withAlpha(C.ink,0.4), lw:1.4, depth:0.1});
      box(px+sx, dy+120, 62, 146, C.concreteMid,
        {top:shade(C.concreteMid,0.12), side:shade(C.concreteDark,-0.26), sideW:14, sideH:9,
         stroke:withAlpha(C.ink,0.38), lw:1.4, depth:0.1});
      box(px+sx, dy+44, 96, 22, C.concreteDark,
        {top:shade(C.concreteMid,0.14), side:shade(C.concreteDark,-0.28), sideW:14, sideH:9,
         stroke:withAlpha(C.ink,0.4), lw:1.4, depth:0.1});
      // isolation bearings: two stacked elastomer discs, visibly squashing side to side
      for (const bx of [px-26+sx, px+26+sx]){
        box(bx, dy+30, 40, 8, C.steelDark,
          {top:shade(C.steelLight,0.2), side:shade(C.steelDark,-0.26), sideW:7, sideH:4,
           stroke:withAlpha(C.ink,0.4), lw:1.2, depth:0.11});
        box(bx, dy+18, 34, 14, C.navyMid,
          {top:shade(C.navyMid,0.26), side:shade(C.navyMid,-0.26), sideW:8, sideH:5,
           stroke:withAlpha(C.ink,0.4), lw:1.2, depth:0.11});
      }
      // flexible dampers: zigzag links to the deck
      for (const sgn of [-1,1]){
        const pts=[];
        for (let k=0;k<=6;k++) pts.push([px+sx+sgn*(52+k*10), dy+36+(k%2?6:-6)]);
        line(pts, withAlpha(C.tension,0.8), 3, 0.12);
      }
    }
    // deck stays almost still while the ground shakes — that's the point
    const dx = shake*0.08;
    box(dx, dy+20, 1120, 26, C.concreteMid,
      {top:'#5f656d', side:C.concreteDark, sideW:22, sideH:12,
       stroke:withAlpha(C.ink,0.42), lw:1.6, depth:0.12});
    for (let i=0;i<3;i++) vehicle(i===1?'truck':'car', -360+i*330+((t*80)%120), dy-6, 0.85, {depth:0.14, squash:0.2, t});
    // moving arrows at the ground line
    for (const sgn of [-1,1])
      arrow(sgn*120, 596, sgn*90, 0, withAlpha(C.tension,0.75), 5, 0.2);
    label('BASE ISOLATION BEARINGS', 0, dy+152, '#fff', 0.24, 12.5);
    label('DAMPERS FLEX', -430, dy+150, '#fff', 0.2, 12);
    label('GROUND SHAKES', 0, 606, '#fff', 0.24, 12.5);
    D.textScreen('DESIGNED FOR THE MOVING GROUND', D.WIDTH/2, 678, {size:15, color:C.inkSoft});
  }
};

/* ----------------------- "regular inspections, repairs, strengthening work" */
export const p8Repair = {
  part:'age', profile:{min:1.8,target:2.5,max:4.6},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-10,zoom:1.14}],
  draw(ctx,t,shot){
    plate('#8fb0a6');
    D.textScreen('MAINTENANCE · REPAIR · STRENGTHENING', D.WIDTH/2, 74, {size:18, color:withAlpha(C.ink,0.62)});
    const dy=250;
    // one pier with a crack, now wrapped in a strengthening jacket
    deck(-560, 560, dy, {depth:0.1, thick:16});
    for (const x of [-360, 360]) pier(x, dy+14, dy+220, 30, {depth:0.1});
    const px=0;
    pier(px, dy+14, dy+240, 74, {depth:0.12});
    // steel jacket plates bolted around the pier
    const jk = clamp((shot.p-0.08)/0.5);
    if (jk>0){
      ctx.save(); ctx.globalAlpha = easeOut(jk);
      for (let k=0;k<3;k++){
        const yy = dy+70+k*56;
        box(px, yy, 96, 44, withAlpha(C.steelMid,0.92),
          {top:shade(C.steelLight,0.16), side:shade(C.steelDark,-0.22), sideW:12, sideH:7,
           stroke:withAlpha(C.ink,0.45), lw:1.4, depth:0.16});
        for (const bx of [-34,34])
          circle(px+bx, yy, 3.2, C.steelLight, withAlpha(C.ink,0.5), 1.1, 0.17);
      }
      ctx.restore();
    }
    // the old crack, being stitched closed
    line([[px-6, dy+40],[px+10, dy+76],[px-8, dy+110],[px+8, dy+150]], C.tension, 2.8, 0.14);
    line([[px-14, dy+74],[px+16, dy+80]], withAlpha(C.okay,0.85), 3.4, 0.15);
    line([[px-14, dy+110],[px+16, dy+116]], withAlpha(C.okay,0.85), 3.4, 0.15);
    // a worker on a platform with a wrench, sparks flying
    const wx=px+108, wy=dy+128;
    line([[wx-46, wy+70],[wx-52, wy+140]], C.ink, 4, 0.25);
    line([[wx+46, wy+70],[wx+52, wy+140]], C.ink, 4, 0.25);
    box(wx, wy+70, 120, 12, C.amberDeep, {top:shade(C.amber,0.2), side:shade(C.amberDeep,-0.22), sideW:10, sideH:6, stroke:withAlpha(C.ink,0.4), lw:1.3, depth:0.24});
    // worker
    roundRect(wx, wy+4, 34, 48, 10, C.amber, C.ink, 2, 0.3);
    circle(wx, wy-36, 18, '#f2d8bb', C.ink, 2.2, 0.31);
    roundRect(wx, wy-54, 40, 12, 5, C.okay, C.ink, 1.5, 0.315);
    // wrench reaching to the jacket
    const wr=(t*0.6)%1;
    line([[wx-24, wy-4],[wx-66, wy-10+Math.sin(t*7)*6]], C.ink, 5, 0.3);
    circle(wx-72, wy-10+Math.sin(t*7)*6, 8, C.steelLight, C.ink, 1.6, 0.305);
    // weld sparks
    for (let k=0;k<8;k++){
      const u=(t*1.8 + k/8)%1;
      const ang=-Math.PI/2 + (k-3.5)*0.22;
      circle(px+52+Math.cos(ang)*u*70, dy+94+Math.sin(ang)*u*60 + u*u*40, 2.6*(1-u)+0.8,
             withAlpha('#ffe08a', 0.9*(1-u)), null, 0, 0.32);
    }
    // inspection clipboard ticks
    const items=[['INSPECT', true],['REPAIR', true],['STRENGTHEN', true]];
    items.forEach(([txt,on],i)=>{
      const a=clamp((shot.p - 0.15 - i*0.22)/0.18);
      if (a<=0) return;
      ctx.save(); ctx.globalAlpha=easeOut(a);
      const iy=150+i*46;
      roundRect(-470, iy, 220, 34, 8, 'rgba(16,22,32,0.80)', null, 0, 0.2);
      D.text(txt, -470, iy, {size:13, color:'#fff', depth:0.21});
      line([[ -456- 0, iy-8 ],[-448, iy+2],[-432, iy-12]], '#7bd39a', 3.4, 0.22);
      ctx.restore();
    });
    D.textScreen('KEEP IT WORKING', D.WIDTH/2, 668, {size:17, color:C.inkSoft});
  }
};

/* ------------------------------------------ "that's how the world stays connected" */
export const p9World = {
  part:'reveal', profile:{min:2.0,target:2.7,max:5.0},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-10,zoom:1.08}],
  draw(ctx,t,shot){
    // night backdrop: a curved horizon with continents as light clusters
    const P=D.ctx();
    const g=P.createLinearGradient(0,0,0,D.HEIGHT);
    g.addColorStop(0,'#0d1a33'); g.addColorStop(0.6,'#16284a'); g.addColorStop(1,'#22375f');
    P.fillStyle=g; P.fillRect(0,0,1600,900);
    // stars
    for (let i=0;i<70;i++){
      const sx=-640+((i*197)%1280), sy=40+((i*113)%330);
      const tw=0.4+0.6*Math.abs(Math.sin(t*1.3+i));
      circle(sx, sy, 1.4+((i*7)%2), withAlpha('#ffffff',0.5*tw), null, 0, -0.6);
    }
    // the planet arc
    const R=1150, cy=1520;
    circle(0, cy, R, '#1f3a63', null, 0, 0.1);
    circle(0, cy, R-14, '#22406d', null, 0, 0.105);
    // a soft landmass band, cut into the lower part of the disc
    const bandPts=[];
    for (let k=0;k<=40;k++){
      const x=-640+k*32;
      bandPts.push([x, 640 + Math.sin(k*0.5)*22 + Math.cos(k*0.21)*14]);
    }
    line(bandPts, withAlpha('#3c5f8e',0.55), 16, 0.11);
    // a lattice of cities connected by bridge arcs
    const nodes=[
      [-420,600],[-280,548],[-120,610],[40,560],[190,600],[330,548],[470,606],[580,560],[-560,650],
    ];
    nodes.forEach(([nx,ny],i)=>{
      const pulse=0.5+0.5*Math.sin(t*2.2+i*0.9);
      circle(nx, ny, 9+3*pulse, withAlpha('#ffd27a',0.95), null, 0, 0.2);
      circle(nx, ny, 22+10*pulse, withAlpha('#ffd27a',0.14), null, 0, 0.19);
    });
    // bridge arcs linking neighbours, drawn progressively
    const links=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[0,8]];
    links.forEach(([a,b],i)=>{
      const A=nodes[a], B=nodes[b];
      const grow = clamp((shot.p*2.2 - i*0.10)/0.45);
      if (grow<=0) return;
      const pts=[];
      for (let k=0;k<=16;k++){
        const u=k/16*grow;
        const x=mix(A[0],B[0],u), y=mix(A[1],B[1],u) - Math.sin(u*grow*Math.PI)*40;
        pts.push([x,y]);
      }
      line(pts, withAlpha('#ffc65e',0.72), 3.4, 0.16);
      // little lights travelling along each link
      for (let k=0;k<2;k++){
        const u=(t*0.35 + k*0.5 + i*0.23)%1;
        if (u>grow) continue;
        const x=mix(A[0],B[0],u), y=mix(A[1],B[1],u) - Math.sin(u*grow*Math.PI)*40;
        circle(x,y,4.2, '#ffffff', withAlpha('#ffc65e',0.8), 1.2, 0.2);
      }
    });
    // title
    D.textScreen('CONNECTED', D.WIDTH/2, 128, {size:30, color:'#ffe6bf', font:'CaptionHeavy'});
    D.textScreen('every span is somebody getting across', D.WIDTH/2, 172, {size:16, color:withAlpha('#e7d3bb',0.85)});
    // road line linking the cities, drawn closer to the horizon
    D.textScreen('STEEL · CONCRETE · MATHS · PEOPLE', D.WIDTH/2, 674, {size:14, color:withAlpha('#e7d3bb',0.6)});
  }
};


/* ---------------------- "And collapse into the water?" — the bridge gives up */
export const openCollapse = {
  part:'open', profile:{min:1.4,target:1.9,max:3.2},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:10,zoom:1.12}],
  draw(ctx,t,shot){
    D.skyGradient('#c8dcea','#eef2ea');
    const waterY=448;
    // river first, then the two cliff faces it sits between
    D.hills(waterY-40, 22, 2.1, C.hillFar, -0.5, 90);
    water(waterY, t, {depth:0.22, calm:0.7, h:900});
    // cliffs
    for (const sgn of [-1,1]){
      const x=sgn*520;
      poly([[x-sgn*240,230],[x-sgn*20,230],[x-sgn*4,330],[x-sgn*56,470],[x-sgn*30,640],[x-sgn*260,640]],
           '#9fb2ad', withAlpha(C.ink,0.28), 2, 0.12);
      poly([[x-sgn*240,230],[x-sgn*20,230],[x-sgn*8,262],[x-sgn*244,262]],
           '#b7c6bf', null, 0, 0.125);
      // road stub on top
      box(x-sgn*120, 226, 220, 14, '#5f656d',
        {top:'#767d86', side:C.asphaltDark, sideW:14, sideH:8, stroke:withAlpha(C.ink,0.4), lw:1.4, depth:0.11});
    }
    // the deck snaps in the middle and falls as three pieces
    const p = clamp(shot.p);
    const fall = easeIn(clamp((p-0.08)/0.72));
    const pieces=[
      {x0:-380, x1:-12,  pivot:-380, ang: 0.78, drop:210},
      {x0: 12,  x1: 380, pivot: 380, ang:-0.78, drop:210},
      {x0:-72,  x1: 72,  pivot: 0,   ang: 0.04, drop:330},
    ];
    for (const pc of pieces){
      const cx=(pc.x0+pc.x1)/2;
      const a = pc.ang*fall;
      const y = 218 + pc.drop*fall*fall;
      const P=D.ctx();
      const [hx,hy]=D.p(pc.pivot, 218, 0.14);
      const [px,py]=D.p(cx, y, 0.14);
      P.save();
      // hinge about the outer end: translate to pivot, rotate, then draw the slice at its offset
      P.translate(hx,hy);
      if (pc.pivot!==0) P.rotate(a);
      else P.rotate(a);
      P.translate(px-hx, py-hy);
      P.scale(D.sc(1,0.14),D.sc(1,0.14));
      const w=(pc.x1-pc.x0);
      P.fillStyle='#7a8089'; P.strokeStyle='rgba(29,34,43,0.55)'; P.lineWidth=2;
      P.beginPath(); P.roundRect(-w/2,-12,w,24,4); P.fill(); P.stroke();
      // asphalt top
      P.fillStyle='#4c5158'; P.fillRect(-w/2,-12,w,10);
      // lane dashes
      P.fillStyle='rgba(240,237,228,0.85)';
      for (let dx=-w/2+16; dx<w/2-16; dx+=46) P.fillRect(dx,-9,24,3);
      // torn rebar poking out of the broken inner end
      P.strokeStyle='#c0392b'; P.lineWidth=3;
      const e = pc.pivot<0 ? 1 : (pc.pivot>0 ? -1 : 0);
      const ends = e===0 ? [-1,1] : [e];
      for (const ee of ends){
        for (let k=0;k<3;k++){
          P.beginPath(); P.moveTo(ee*w/2, -6+k*6); P.lineTo(ee*(w/2+14), -10+k*8 + Math.sin(t*9+k)*3); P.stroke();
        }
      }
      P.restore();
    }
    // splash where the centre piece meets the river
    const hit = clamp((p-0.42)/0.25);
    if (hit>0){
      for (let i=0;i<12;i++){
        const u=(i/12);
        const sx=-190 + u*380;
        const h = 40 + Math.sin(u*Math.PI)*120;
        circle(sx, waterY - h*hit*0.8 + Math.sin(t*8+i)*4, 7*(1-hit*0.5)+3,
               withAlpha('#eaf4fa', 0.85*hit), null, 0, 0.3);
      }
      for (let i=0;i<3;i++){
        const r=(70+i*52) + (t*80)%60;
        line([[-180-r, waterY+4],[-180+r, waterY+4]], withAlpha('#ffffff',0.4*(1-hit*0.6)), 3, 0.32);
        line([[ 180-r, waterY+4],[ 180+r, waterY+4]], withAlpha('#ffffff',0.4*(1-hit*0.6)), 3, 0.32);
      }
    }
    // "cartoon SFX" so the gag reads at speed
    if (hit>0.25) label('KERSPLASH', 0, waterY-140, '#fff', 0.2, 20);
    else label('CREAK … SNAP', 0, 236, '#fff', 0.2, 16);
  }
};

/* ----------- "superhero partnership" — concrete muscles + steel stretching skills */
export const p3Duo = {
  part:'forces', profile:{min:1.5,target:2.1,max:3.6},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-10,zoom:1.14}],
  draw(ctx,t,shot){
    plate('#c46a4a');
    D.textScreen('A SUPERHERO PARTNERSHIP', D.WIDTH/2, 74, {size:18, color:withAlpha(C.ink,0.62)});
    const stub = clamp(shot.p*1.8);
    // CONCRETE: a block with a flexing arm (muscles)
    {
      const x=-310, y=352;
      const flex = Math.sin(t*3.2)*0.10;
      roundRect(x, y, 210, 150, 16, C.concreteMid, C.ink, 2.6, 0.14);
      roundRect(x, y-58, 210, 44, 12, shade(C.concrete,0.08), withAlpha(C.ink,0.4), 1.8, 0.14);
      circle(x-48, y-10, 9, C.ink, null, 0, 0.16);
      circle(x+48, y-10, 9, C.ink, null, 0, 0.16);
      // smile
      const P=D.ctx(); const [mx,my]=D.p(x, y+34, 0.16);
      P.save(); P.strokeStyle=C.ink; P.lineWidth=4; P.lineCap='round';
      P.beginPath(); P.arc(mx,my, 26, 0.18, Math.PI-0.18); P.stroke(); P.restore();
      // bicep arm on the right side
      const [ax,ay]=D.p(x+118, y-4, 0.15);
      const sc=D.sc(1,0.15);
      P.save(); P.translate(ax,ay); P.rotate(flex); P.scale(sc,sc);
      P.strokeStyle=shade(C.concrete,-0.22); P.lineWidth=26; P.lineCap='round';
      P.beginPath(); P.moveTo(0,0); P.lineTo(48, -18); P.stroke();
      P.beginPath(); P.moveTo(48,-18); P.lineTo(72,-70); P.stroke();
      P.fillStyle=shade(C.concrete,0.2);
      P.beginPath(); P.ellipse(28,-24,26,20,-0.3,0,TAU); P.fill();
      P.strokeStyle=withAlpha(C.ink,0.5); P.lineWidth=2;
      P.beginPath(); P.ellipse(28,-24,26,20,-0.3,0,TAU); P.stroke();
      P.restore();
      label('CONCRETE · MUSCLES', x, y+124, '#fff', 0.2, 13);
      // little strength sparkles
      for (let k=0;k<3;k++){
        const u=(t*1.4+k*0.33)%1;
        circle(x+150+k*16, y-96-u*40, 4, withAlpha('#ffe08a', 0.9*(1-u)), null, 0, 0.2);
      }
    }
    // STEEL: a rebar character stretching like a rubber band
    {
      const x=250, y=340;
      const stretch = 0.5+0.5*Math.sin(t*2.6);
      const half = mix(74, 128, stretch);
      // rebar body with ribbed ends
      const P=D.ctx();
      const [bx,by]=D.p(x,y,0.14);
      const sc=D.sc(1,0.14);
      P.save(); P.translate(bx,by); P.scale(sc,sc);
      P.fillStyle='#c0392b'; P.strokeStyle='#7d241b'; P.lineWidth=3;
      P.beginPath(); P.roundRect(-half,-24,half*2,48,16); P.fill(); P.stroke();
      // ribs
      P.strokeStyle='rgba(125,36,27,0.55)'; P.lineWidth=3;
      for (let dx=-half+18; dx<half-14; dx+=26){
        P.beginPath(); P.moveTo(dx,-20); P.lineTo(dx+8,20); P.stroke();
      }
      // eyes + smile on the mid-span
      P.fillStyle='#ffffff'; P.beginPath(); P.arc(-20,-4,10,0,TAU); P.arc(20,-4,10,0,TAU); P.fill();
      P.fillStyle=C.ink; P.beginPath(); P.arc(-18,-3,4,0,TAU); P.arc(22,-3,4,0,TAU); P.fill();
      P.strokeStyle=C.ink; P.lineWidth=3.4; P.beginPath(); P.arc(0,8,12,0.15,Math.PI-0.15); P.stroke();
      P.restore();
      // hands pulling it
      hand(x-half-74, y, 1.0, {depth:0.3, flip:1});
      hand(x+half+74, y, 1.0, {depth:0.3, flip:-1});
      arrow(x-half-22, y+50, -36-18*stretch, 0, C.tension, 4.4, 0.24);
      arrow(x+half+22, y+50,  36+18*stretch, 0, C.tension, 4.4, 0.24);
      label('STEEL · STRETCHES', x, 466, '#fff', 0.2, 13);
    }
    // together: they hold the beam
    if (stub>0.4){
      const a=clamp((shot.p-0.42)/0.3);
      if (a>0){
        ctx.save(); ctx.globalAlpha=easeOut(a);
        const by=560;
        box(0, by, 520, 30, C.concreteMid,
          {top:'#5f656d', side:C.concreteDark, sideW:18, sideH:10,
           stroke:withAlpha(C.ink,0.42), lw:1.5, depth:0.2});
        for (let x=-210;x<=210;x+=84) line([[x,by-8],[x+34,by-8]], withAlpha('#ffffff',0.5), 2, 0.205);
        // two pairs of supports under it
        for (const sx of [-160, 160]){
          box(sx, by+54, 64, 46, sx<0?C.concreteDark:C.steelMid,
            {top:shade(C.concrete,0.1), side:shade(C.concreteDark,-0.24), sideW:10, sideH:6,
             stroke:withAlpha(C.ink,0.4), lw:1.3, depth:0.18});
        }
        vehicle('car', -46, by-30, 0.85, {depth:0.22, squash:0.2, t});
        vehicle('truck', 70, by-34, 0.85, {depth:0.22, squash:0.2, t});
        label('TOGETHER · MUCH STRONGER', 0, by-74, '#fff', 0.25, 13);
        ctx.restore();
      }
    }
  }
};
