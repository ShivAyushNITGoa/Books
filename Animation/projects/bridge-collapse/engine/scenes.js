// The film's scenes. Each scene exports:
//   part        character or structural topic (used to pick framings)
//   profile     shot-length {min,target,max} for the cut planner
//   framings    authored camera positions, one is chosen per shot
//   draw(ctx, t, shot)  t is LOCAL seconds into the shot, shot has {frac, index, dur}
//                       and a scene-local `p` 0..1 progress through the whole scene
// Scenes own their own depth staging so consecutive shots read differently.
import {C} from './palette.js';
import {clamp, smooth, mix, easeOut, easeIn, easeInOut, easeOutBack, lerp3} from './camera.js';
import * as D from './draw.js';
import * as S from './shapes.js';
import * as BD from './backdrop.js';

const {poly, line, circle, box, roundRect, text, label, shade, withAlpha, groundShadow, arrow, vehicle, hand,
       deck, girder, pier, footing, soil, water, terrain, trussMembers, drawMembers, force} = S;
const TAU = Math.PI*2;
const sq = x => Math.sin(clamp(x)*Math.PI/2);

/* shared backdrop ------------------------------------------------------- */
function sky(mode='day'){
  if (mode==='night') D.skyGradient('#0f1a30', '#28374f');
  else if (mode==='warm') D.skyGradient('#f7e2c4', '#fdf6e6');
  else if (mode==='paper') { D.fillScreen(C.paper); }
  else D.skyGradient(C.skyTop, C.skyBot);
}
function clouds(y, depth, t, n=5, alpha=0.75){
  const c=D.ctx();
  for (let i=0;i<n;i++){
    const x = -900 + ((i*640 + t*7 + depth*200) % 2200);
    const [px,py]=D.p(x, y + Math.sin(i*2.1)*22, depth);
    c.save(); c.globalAlpha=alpha;
    c.fillStyle='#ffffff';
    c.beginPath();
    const r=D.sc(46,depth);
    c.ellipse(px,py,r*2.1,r*0.62,0,0,TAU); c.fill();
    c.beginPath(); c.ellipse(px-r*0.7,py-r*0.15,r*0.8,r*0.5,0,0,TAU); c.fill();
    c.beginPath(); c.ellipse(px+r*0.9,py-r*0.1,r*0.62,r*0.42,0,0,TAU); c.fill();
    c.restore();
  }
}
/** the hero bridge silhouette, used in several scenes */
function heroBridge(cx, deckY, span, {depth=0, towers=true, t=0}={}){
  const L=cx-span, R=cx+span;
  if (towers){
    for (const tx of [cx-span*0.42, cx+span*0.42]) {
      box(tx, deckY-92, 22, 200, C.concreteMid,
        {top:shade(C.concreteMid,0.14), side:shade(C.concreteMid,-0.2), sideW:9, sideH:5,
         stroke:withAlpha(C.ink,0.35), lw:1.2, depth});
    }
    // main cable
    const pts=[];
    for (let i=0;i<=40;i++){
      const u=i/40, x=L+(R-L)*u;
      const sag = Math.abs((x-cx)/(span*0.42));
      const y = deckY-92 - (1-Math.pow(sag,1.7))*0 + Math.pow(Math.abs((x-cx)/(span)),1.55)*118;
      pts.push([x, deckY-196+sag*sag*0 + (Math.pow(sag,1.6)*112)]);
    }
    line(pts, C.steelDark, 3.4, depth);
    // suspenders
    for (let i=1;i<26;i++){
      const u=i/26, x=L+(R-L)*u;
      const sag = Math.abs((x-cx)/(span*0.42));
      const y = deckY-196 + Math.pow(sag,1.6)*112;
      if (y < deckY-8) line([[x,y],[x,deckY-8]], withAlpha(C.steelDark,0.55), 1.2, depth);
    }
  }
  deck(L, R, deckY, {depth, thick:14, rail:false});
  for (let i=0;i<7;i++) pier(L+ (R-L)*i/6, deckY+14, deckY+150, 12, {depth, color:C.concreteMid});
}

/* ======================================================== 00 TITLE ==== */
export const titleCard = {
  part:'title', profile:{min:9,max:12,target:10},
  framings:[{x:0,y:26,zoom:1.0}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    const p = shot.p;
    const n = 44, L=-560, R=560, deckY=492;

    // ---- soft sunburst behind the title, so the plate has a centre of gravity
    const glow = clamp(p*1.4);
    ctx.save(); ctx.globalAlpha = 0.95*glow;
    for (let i=0;i<36;i++){
      const a = i/36*TAU + t*0.05;
      poly([[0,300],[Math.cos(a)*1500, 300+Math.sin(a)*1500],
            [Math.cos(a+0.045)*1500, 300+Math.sin(a+0.045)*1500]],
           withAlpha(C.amber, i%2?0.16:0.085), null, 0, -0.2);
    }
    ctx.restore();

    // ---- the bridge draws itself: arch, deck, then hangers
    const u  = easeOut(clamp(p*2.2));
    const u2 = easeOut(clamp((p-0.10)*2.2));
    const archY = (i)=> deckY - Math.sin((i/n)*Math.PI)*168;
    ctx.save();
    ctx.lineCap='round'; ctx.lineJoin='round';
    // arch, with a dark under-stroke so it sits on the paper
    for (const [col,wid] of [[withAlpha(C.ink,0.16),11],[C.amber,6.5]]){
      ctx.strokeStyle=col; ctx.lineWidth=wid;
      ctx.beginPath();
      for(let i=0;i<=n*u;i++){ const x=L+(R-L)*i/n; i?ctx.lineTo(...D.p(x,archY(i))):ctx.moveTo(...D.p(x,archY(i))); }
      ctx.stroke();
    }
    // deck
    ctx.strokeStyle=C.ink; ctx.lineWidth=9;
    ctx.beginPath();
    for(let i=0;i<=n*u2;i++){ const x=L+(R-L)*i/n; i?ctx.lineTo(...D.p(x,deckY)):ctx.moveTo(...D.p(x,deckY)); }
    ctx.stroke();
    // deck wearing course
    ctx.strokeStyle=withAlpha('#ffffff',0.30); ctx.lineWidth=2.4;
    ctx.beginPath();
    for(let i=0;i<=n*u2;i++){ const x=L+(R-L)*i/n; i?ctx.lineTo(...D.p(x,deckY-4)):ctx.moveTo(...D.p(x,deckY-4)); }
    ctx.stroke();
    // hangers, growing outward from the crown
    const hg = easeOut(clamp((p-0.34)*2.4));
    ctx.lineWidth=2.6; ctx.strokeStyle=withAlpha(C.ink,0.42);
    for(let i=1;i<n;i++){
      const d = Math.abs(i/n-0.5);
      if (d > hg*0.5) continue;
      const x=L+(R-L)*i/n, y=archY(i);
      if (y<deckY-6){ ctx.beginPath(); ctx.moveTo(...D.p(x,y)); ctx.lineTo(...D.p(x,deckY)); ctx.stroke(); }
    }
    // abutments
    for (const s of [-1,1]){
      const ax = s*(R+18);
      box(ax, deckY+54, 64, 108, C.concreteMid,
        {top:shade(C.concreteMid,0.16), side:shade(C.concreteMid,-0.24), sideW:14, sideH:9,
         stroke:withAlpha(C.ink,0.36), lw:1.4, depth:0.02});
    }
    ctx.restore();

    // ---- little cars start crossing once the deck is up
    const cv = clamp((p-0.62)/0.34);
    if (cv>0){
      for (let i=0;i<3;i++){
        const uu = (cv*1.15 + i*0.33) % 1;
        const x = L + (R-L)*uu;
        vehicle(i===1?'truck':'car', x, deckY-20, 0.82, {depth:0.05, squash:0.12, t});
      }
    }

    // ---- title
    const ta = clamp((p-0.28)/0.26);
    if (ta>0){
      ctx.save(); ctx.globalAlpha=easeOut(ta);
      const dy = (1-easeOut(ta))*26;
      D.textScreen('HOW DO BRIDGES', D.WIDTH/2, 92+dy, {size:38, color:C.inkSoft, align:'center', font:'CaptionHeavy'});
      D.textScreen('AVOID COLLAPSING', D.WIDTH/2, 164+dy, {size:80, color:C.ink, align:'center', font:'CaptionHeavy'});
      // rule under the title, drawn outward from the middle
      const rw = 300*easeOut(clamp((ta-0.3)/0.5));
      if (rw>2){ line([[D.WIDTH/2-rw, 216+dy],[D.WIDTH/2+rw, 216+dy]], withAlpha(C.amberDeep,0.75), 3.5, 0); }
      D.textScreen('UNDER THOUSANDS OF CARS?', D.WIDTH/2, 244+dy, {size:26, color:C.inkSoft, align:'center', font:'CaptionHeavy'});
      ctx.restore();
    }
    const la = clamp((p-0.55)/0.2);
    if (la>0){
      ctx.save(); ctx.globalAlpha=easeOut(la);
      D.textScreen('Mr. Syn', D.WIDTH/2, 622, {size:27, color:C.amberDeep, align:'center'});
      D.textScreen('ENGINEERING, EXPLAINED', D.WIDTH/2, 650, {size:14, color:C.inkSoft, align:'center'});
      ctx.restore();
    }
  }
};

/* ================================================== OPENING - STAND ==== */
export const openStand = {
  part:'open', profile:{min:1.7,target:2.6,max:6.0},
  framings:[
    {x:-40,y:10,zoom:1.05},{x:60,y:-20,zoom:1.15},{x:-120,y:0,zoom:0.92},{x:0,y:40,zoom:1.22},
  ],
  draw(ctx,t,shot){
    const p=shot.p;
    sky(); clouds(120,-0.6,t,4,0.7);
    // far valley
    D.hills(430,60,2.1,C.hillFar,-0.7,70);
    D.hills(470,44,5.3,C.hillMid,-0.4,60);
    water(470, t, {depth:0.2, calm:0.8, h:900});
    // the bridge in the middle distance
    const dy=456;
    heroBridge(230, dy, 600, {depth:0.05, t});
    // the deck we are standing on, in the foreground
    deck(-780, 420, 618, {depth:0.45, thick:34, rail:true});
    for(let i=0;i<12;i++) line([[-780+i*110,616],[-780+i*110,604]], withAlpha(C.ink,0.16),1.6,0.45);
    // traffic streaming past
    const cars=[{k:'car',x:-700,sp:230},{k:'car2',x:-420,sp:250},{k:'suv',x:-120,sp:210},
                {k:'truck',x:180,sp:180},{k:'semi',x:-300,sp:160},{k:'car',x:520,sp:240}];
    for (const c of cars){
      const x = c.x + (t*c.sp % 1700) - 300;
      vehicle(c.k, x, 616, 1.05, {depth:0.45, squash:0.35, t});
    }
    // our viewpoint: a hand resting on the rail
    hand(430, 596, 1.35, {depth:0.62, rot:-0.12, tone:'#efd0ae'});
  }
};

/* =============================================== OPENING - A CAR EACH == */
export function openCounting(){ // tiled: cars, then truck
  return {
    part:'open', profile:{min:1.5,target:2.2,max:4.5},
    framings:[{x:0,y:0,zoom:1.55},{x:-80,y:-6,zoom:1.85},{x:90,y:6,zoom:1.7}],
    draw(ctx,t,shot){
      sky(); terrain(520,{depth:0.55});
      const dy=470;
      deck(-700,700,dy,{depth:0.3, thick:18});
      const pass = t*150;
      const items=[['car',-620],['car',-300],['truck',260],['semi',-80],['car',520]];
      for (const [k,x0] of items){
        const x=((x0+pass+900)%1800)-900;
        vehicle(k, x, dy-16*(k==='truck'||k==='semi'?1.4:1), k==='truck'||k==='semi'?1.05:1.0,{depth:0.3,squash:0.4,t});
      }
      // counter chip
      const n=Math.min(9999, Math.floor(t*7)+1);
      D.roundRect(0,-268,190,52,10,'rgba(16,22,32,0.78)',null,0,0);
      D.textScreen(String(n).padStart(4,'0'), D.WIDTH/2, 380, {size:34, color:C.amberLight, align:'center'});
      D.textScreen('VEHICLES', D.WIDTH/2, 412, {size:13, color:'#cfd8e2', align:'center'});
    }
  };
}

/* ============================================== OPENING - LOOK DOWN ==== */
export const openLookDown = {
  part:'open', profile:{min:2.0,target:3.0,max:5.5},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:60,zoom:1.3}],
  draw(ctx,t,shot){
    const p=shot.p;
    sky('day');
    // high angle: river with the bridge as a thin ribbon + shadow
    const horizon=210;
    water(horizon, t, {depth:-0.2, calm:1.2, h:760});
    // bridge seen from above, wide enough to read
    const yR = 400 + Math.sin(p*Math.PI)*16;
    poly([[-780,yR-40],[780,yR-70],[780,yR+30],[-780,yR+60]], C.concreteMid, withAlpha(C.ink,0.35),1.6,0.0);
    poly([[-780,yR-26],[780,yR-56],[780,yR+2],[-780,yR+32]], C.asphalt, null,0,0.0);
    // lane markings receding
    for(let x=-760;x<760;x+=70) line([[x,yR-12],[x+34,yR-31]], C.roadLine, 3.4, 0.0);
    // piers standing in the water
    for (let i=0;i<6;i++){
      const x=-680+i*270;
      line([[x,yR+34],[x,yR+118]], withAlpha(C.concreteDark,0.85), 16, -0.02);
      groundShadow(x, yR+120, 40, 12, 0.30, -0.02);
    }
    // traffic reduced to specks - the point of the shot
    for (let i=0;i<8;i++){
      const x=-660+i*180+((t*80)%180);
      const yy=yR-30-(x/780)*30;
      const k=i%2?'truck':'car';
      vehicle(k, x, yy, 0.42, {depth:0.03, squash:0.2, t});
    }
    // the viewer's own shadow on the deck
    groundShadow(150, yR+18, 46, 17, 0.42, 0.05);
    label('YOU ARE HERE', 150, yR+82, '#fff', 0.06, 14);
  }
};

/* ================================================= PART 1 - SYSTEM ==== */
export const p1System = {
  part:'system', profile:{min:2.4,target:3.6,max:7.0},
  framings:[
    {x:0,y:10,zoom:1.3},{x:-110,y:0,zoom:1.45},{x:90,y:-20,zoom:1.38},{x:0,y:40,zoom:1.55},
  ],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    // schematic: labelled bridge elevation in isometric-ish 2.5D
    const dy=430;
    const L=-520,R=520;
    soil(L-40,R+40,dy+150,{depth:0.15,h:200,color:'#cbb79a'});
    // foundations
    for (const x of [L+120, 0, R-120]){
      footing(x, dy+150, 150, 40, {depth:0.15});
      pier(x, dy+30, dy+152, 34, {depth:0.15});
    }
    deck(L,R,dy,{depth:0.15, thick:16});
    // girders
    for (const y of [dy+30]) girder(L+20,R-20,y,{depth:0.15});
    // abutments
    for (const x of [L-10, R+10]) pier(x, dy+16, dy+150, 40, {depth:0.15, color:C.concrete});
    // load path pulses flowing down
    const flow = (t*0.8)%1;
    const nodes=[[0,dy-10],[0,dy+34],[0,dy+90],[0,dy+150],[0,dy+196]];
    nodes.forEach((n,i)=>{
      const u=clamp(flow*4-i);
      if (u>0 && u<1) circle(n[0], n[1], 9*(1-u*0.4), withAlpha(C.amber,0.85-u*0.6), null,0,0.15);
    });
    // animated downward load
    for (let i=0;i<3;i++){
      const u=((t*0.55+i/3)%1);
      const x=-380+i*380;
      arrow(x, dy-104, 0, 72, withAlpha(C.amberDeep, 0.95*(1-Math.abs(u-0.5)*1.3)), 6, 0.15);
    }
    // labels
    const la=clamp((shot.p-0.10)/0.25);
    const labelsOn = la>0.1;
    if (labelsOn){
      const a=easeOut(clamp((shot.p-0.10)/0.3));
      ctx.save(); ctx.globalAlpha=a;
      label('DECK',      -210, dy-40, C.asphalt, 0.15, 17);
      label('GIRDER',    150, dy+34, '#fff', 0.15, 17);
      label('PIER',      0,   dy+104, '#fff', 0.15, 17);
      label('FOOTING',   -60, dy+186, '#fff', 0.15, 17);
      label('ABUTMENT',  R+70, dy+74, '#fff', 0.15, 17);
      ctx.restore();
    }
  }
};

/* ============================================ PART 1 - PASS THE PARCEL */
export const p1PassParcel = {
  part:'system', profile:{min:2.0,target:3.0,max:6.0},
  framings:[{x:0,y:0,zoom:1.0},{x:120,y:-30,zoom:1.15},{x:-110,y:20,zoom:1.1}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    // soft backdrop pool so the ring of hands has a stage (nested, feathered)
    for (let i=0;i<4;i++){
      const w = 620 - i*120, h = 540 - i*90;
      poly([[-w,330-h*0.5],[w,330-h*0.5],[w,330+h*0.5],[-w,330+h*0.5]],
           withAlpha('#ffffff', 0.05+0.03*i), null, 0, -0.3);
    }
    D.groundShadow(0, 540, 380, 44, 0.10, 0.1);
    // four hands in a ring, passing a parcel (the load) clockwise
    const cx=0, cy=330, R=170;
    const u=(t*0.5)%1;
    const spots=[0,1,2,3].map(i=>{
      const a=-Math.PI/2 + i*TAU/4 + u*TAU*0.0;
      return [cx+Math.cos(a)*R*1.45, cy+Math.sin(a)*R*0.62];
    });
    spots.forEach(([x,y],i)=>{
      const a=-Math.PI/2 + i*TAU/4;
      hand(x,y,0.92,{depth:0.4, rot:a+Math.PI/2, flip:i%2?1:-1, tone:i%2?'#efd0ae':'#e0b992',
                     sleeve: i%2?C.navy:C.navyMid});
    });
    // parcel travelling between hands
    const seg=Math.floor(u*4), f=u*4-seg;
    const a=spots[seg%4], b=spots[(seg+1)%4];
    const px=mix(a[0],b[0],easeInOut(f)), py=mix(a[1],b[1],easeInOut(f))-Math.sin(f*Math.PI)*54;
    box(px,py,58,44,C.amberDeep,{top:shade(C.amber,0.2),side:shade(C.amberDeep,-0.2),sideW:14,sideH:9,
        stroke:shade(C.amberDeep,-0.4),lw:1.6,depth:0.45});
    line([[px-29,py-10],[px+29,py-10]], shade(C.amberDeep,-0.35), 2, 0.45);
    line([[px,py-22],[px,py+22]], shade(C.amberDeep,-0.35), 2, 0.45);
    label('YOUR CAR', px, py-52, '#fff', 0.46, 12);
    // stack of identical parcels waiting their turn, and one already dropped
    for (let i=0;i<3;i++)
      box(-420, 500-i*26, 54, 22, C.amberDeep,
        {top:shade(C.amber,0.2), side:shade(C.amberDeep,-0.2), sideW:12, sideH:8,
         stroke:shade(C.amberDeep,-0.4), lw:1.4, depth:0.15});
    box(392, 486, 62, 46, '#b9503f',
      {top:'#cf6a56', side:'#8e3a2d', sideW:14, sideH:9, stroke:'#6d2b21', lw:1.5, depth:0.15});
    // tape and a smudged "handle with care" stamp
    line([[392,464],[392,508]], '#f0e2c8', 5, 0.16);
    line([[361,486],[423,486]], '#f0e2c8', 5, 0.16);
    D.text('THIS WAY UP', 392, 520, {size:11, color:withAlpha(C.ink,0.55), depth:0.16});
    // warning stamp when it nearly drops
    const near = clamp(1-Math.abs(f-0.5)*2.4);
    if (near>0.25){
      ctx.save(); ctx.globalAlpha=(near-0.25)/0.75;
      D.textScreen('DO NOT DROP', D.WIDTH/2, 92, {size:30, color:C.tension, align:'center'});
      ctx.restore();
    }
  }
};

/* ============================================= PART 2 - ONE STICK ===== */
export const p2Stick = {
  part:'spread', profile:{min:1.6,target:2.4,max:4.5},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-20,zoom:1.25},{x:60,y:10,zoom:1.1}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    const ground=470;
    // contact shadow so the stick is standing on something
    D.groundShadow(0, ground+42, 190, 16, 0.16, 0.14);
    // a second, sadder stick lying in the background for scale
    box(-300, ground+118, 210, 10, '#c09a6b',{top:'#d3ab7c',side:'#a47f52',sideW:8,sideH:5,stroke:'#8a6740',lw:1.2,depth:-0.15});
    line([[-404,ground+112],[-330,ground+108],[-262,ground+114],[-196,ground+109]], '#8a6740', 2, -0.15);
    // single thin stick
    box(0, ground+30, 300, 12, '#b98b57',{top:'#cda271',side:'#9a7043',sideW:10,sideH:6,stroke:'#7d5a35',lw:1.3});
    // grain lines + knots, so the stick reads as wood
    for (let i=0;i<5;i++) line([[-140+i*26, ground+34],[-100+i*26, ground+32]], withAlpha('#8a6740',0.5), 1.5, 0.2);
    circle(-64, ground+34, 3.4, withAlpha('#8a6740',0.6), null, 0, 0.2);
    circle(88, ground+33, 2.6, withAlpha('#8a6740',0.6), null, 0, 0.2);
    // load box descending
    const drop = shot.p<0.52 ? easeIn(clamp(shot.p/0.52)) : 1;
    const breaking = shot.p>0.55;
    const sag = breaking ? Math.min(1,(shot.p-0.55)*7) : 0;
    if (breaking){
      const rotI = sag*0.42;
      for (const s of [-1,1]){
        const P=D.ctx(); const [bx,by]=D.p(s*10, ground+22, 0.2);
        P.save(); P.translate(bx,by); P.rotate(s*rotI);
        P.fillStyle='#b98b57'; P.fillRect(s>0?0:-150, -6, 150, 12);
        P.restore();
      }
    } else {
      box(0, ground+30, 300, 12, '#b98b57',{top:'#cda271',side:'#9a7043',sideW:10,sideH:6,stroke:'#7d5a35',lw:1.3});
    }
    // strain marks: the stick complains before it gives up
    if (!breaking && shot.p>0.20){
      const st = clamp((shot.p-0.20)/0.30);
      for (let i=0;i<3;i++){
        const a = 0.25+st*0.5;
        line([[-36+i*36, ground+14],[ -28+i*36, ground+14-a*18]], withAlpha(C.tension,a), 2.4, 0.2);
      }
    }
    const fallU = clamp((shot.p-0.60)/0.34);
    const boxY = mix(70, ground-24, drop) + fallU*fallU*230;
    const boxX = fallU*54;
    const boxRot = fallU*0.55;
    {
      const P=D.ctx();
      const [bx,by]=D.p(boxX, boxY, 0.2);
      P.save(); P.translate(bx,by); P.rotate(boxRot); P.scale(D.sc(1,0.2),D.sc(1,0.2));
      P.fillStyle=C.amberDeep; P.strokeStyle=shade(C.amberDeep,-0.4); P.lineWidth=1.8;
      P.beginPath(); P.roundRect(-66,-48,132,96,8); P.fill(); P.stroke();
      P.fillStyle=shade(C.amber,0.22);
      P.beginPath(); P.roundRect(-66,-48,132,22,6); P.fill();
      P.beginPath(); P.moveTo(-66,-8); P.lineTo(66,-8);
      P.strokeStyle=shade(C.amberDeep,-0.3); P.lineWidth=2.4; P.stroke();
      P.restore();
    }
    // dashed fall path and a "1 STICK" callout, so the empty air has meaning
    if (shot.p<0.62){
      for (let i=0;i<9;i++){
        const y = 96 + i*38;
        if (y > mix(70, ground-24, drop)) break;
        line([[0, y],[0, y+16]], withAlpha(C.inkSoft,0.28), 2, 0.05);
      }
    }
    D.text('ONE STICK', -190, ground-58, {size:17, color:withAlpha(C.ink,0.62), depth:0.2});
    line([[-190, ground-44],[-96, ground+16]], withAlpha(C.ink,0.35), 1.6, 0.2);
    D.text('ONE BOX', 150, mix(70, ground-24, drop)-72, {size:15, color:withAlpha(C.ink,0.55), depth:0.2});
    // CRACK
    if (breaking && shot.p<0.78){
      const a=clamp(1-(shot.p-0.55)/0.23);
      ctx.save(); ctx.globalAlpha=a; ctx.translate(D.WIDTH/2, 300);
      ctx.font='bold 84px FilmBold'; ctx.fillStyle=C.tension; ctx.textAlign='center';
      ctx.rotate(-0.06+Math.sin(t*30)*0.02);
      ctx.fillText('CRACK!', 0, 0); ctx.restore();
      // splinters
      for (let i=0;i<9;i++){
        const a2 = -0.4 - i*0.18 + Math.sin(i*2.1)*0.3;
        const d2 = sag*(70+i*22);
        line([[Math.cos(a2)*d2, ground+26+Math.sin(a2)*d2*0.55],
              [Math.cos(a2)*(d2+22), ground+26+Math.sin(a2)*(d2+22)*0.55]],
             '#8a6740', 3.2, 0.25);
      }
    // shards
      for (let i=0;i<7;i++){
        const ang=-Math.PI/2 + (i-3)*0.34;
        const rr=sag*160;
        circle(Math.cos(ang)*rr*1.2, 300+Math.sin(ang)*rr*0.8, 5-i*0.4, '#b98b57',null,0,0.4);
      }
    }
    // small hand pushing down on the box
    if (fallU<0.12) hand(150, boxY-70, 0.85, {depth:0.5, rot:-1.2});
  }
};

/* ============================================ PART 2 - MANY SUPPORTS == */
export const p2Many = {
  part:'spread', profile:{min:2.2,target:3.2,max:6.0},
  framings:[{x:0,y:0,zoom:1.0},{x:-70,y:-10,zoom:1.2},{x:80,y:10,zoom:1.05}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    const ground=430;
    // three supports + a continuous beam
    const xs=[-260,0,260];
    xs.forEach((x,i)=>{
      const top=ground-120+Math.sin(i*1.7)*8;
      box(x, (top+ground)/2, 22, ground-top, C.concreteMid,
        {top:shade(C.concreteMid,0.15),side:shade(C.concreteMid,-0.2),sideW:12,sideH:7,
         stroke:withAlpha(C.ink,0.35),lw:1.2,depth:0.15});
      groundShadow(x, ground+4, 60, 12, 0.2, 0.15);
    });
    const beamY = ground-128;
    box(0, beamY, 700, 26, C.steelMid,
      {top:shade(C.steelMid,0.2),side:shade(C.steelMid,-0.22),sideW:16,sideH:9,
       stroke:withAlpha(C.ink,0.4),lw:1.3,depth:0.2});
    // load spread arrows
    xs.forEach((x,i)=>{
      const a=clamp(shot.p*2.4-i*0.35);
      if(a>0){
        ctx.save(); ctx.globalAlpha=a;
        arrow(x, beamY-96, 0, 58, C.amberDeep, 4, 0.25);
        ctx.restore();
      }
    });
    // weight blocks on top
    for (let i=0;i<3;i++){
      const x=xs[i];
      box(x, beamY-120, 96, 40, C.amber,
        {top:shade(C.amber,0.24),side:shade(C.amber,-0.2),sideW:12,sideH:8,
         stroke:shade(C.amber,-0.35),lw:1.4,depth:0.3});
    }
    // deflection line, exaggerated then springing back
    const load = 0.4+0.6*Math.sin(t*1.6)*0.5+0.3;
    ctx.save();
    ctx.strokeStyle=withAlpha(C.tension,0.55); ctx.lineWidth=3; ctx.setLineDash([10,8]);
    ctx.beginPath();
    for(let i=0;i<=40;i++){
      const u=i/40, x=-350+700*u;
      const s = Math.sin(u*Math.PI*3);
      const y = beamY+13 + Math.abs(s)*10*load;
      i?ctx.lineTo(...D.p(x,y,0.2)):ctx.moveTo(...D.p(x,y,0.2));
    }
    ctx.stroke(); ctx.restore();
    text('LOAD SHARED', 0, beamY-176, {size:24,color:C.inkSoft,depth:0.3});
  }
};

/* ======================================== PART 3 - COMPRESSION ======== */
export const p3Compression = {
  part:'forces', profile:{min:1.8,target:2.8,max:5.0},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-30,zoom:1.35},{x:-90,y:0,zoom:1.1}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    const cy=330;
    // spring between hands, squeezing
    const sq1 = 0.5+0.5*Math.sin(t*2.2);
    const halfW = mix(210, 120, sq1);
    // coils
    const coils=9, cs=[]; 
    for(let i=0;i<=coils*2;i++){
      const u=i/(coils*2);
      cs.push([-halfW+2*halfW*u, cy + (i%2? -30:30)]);
    }
    line(cs, C.steelDark, 5, 0.2);
    // plates
    for (const s of [-1,1]) box(s*(halfW+16), cy, 26, 92, C.steel,
      {top:shade(C.steel,0.2),side:shade(C.steel,-0.2),sideW:10,sideH:6,stroke:withAlpha(C.ink,0.4),lw:1.3,depth:0.25});
    hand(-halfW-110, cy+6, 1.15,{depth:0.35, rot:-0.04, flip:1});
    hand( halfW+110, cy+6, 1.15,{depth:0.35, rot:0.04, flip:-1});
    // inward arrows
    const a=sq1;
    arrow(-halfW-30, cy,  40*a, 0, C.compression, 5, 0.3);
    arrow( halfW+30, cy, -40*a, 0, C.compression, 5, 0.3);
    label('COMPRESSION', 0, cy-96, '#fff', 0.3, 16);
    // crushed can
    ctx.save(); ctx.globalAlpha=clamp((shot.p-0.45)/0.3);
    const cx2=0, cy2=470;
    const crush=clamp((shot.p-0.5)*2.2);
    roundRect(cx2, cy2, 150*(1-crush*0.30), 120*(1-crush*0.34), 16, C.steelLight,
      shade(C.steelDark,-0.1), 2.4, 0.3);
    // ridges
    for(let i=0;i<3;i++){
      line([[cx2-64*(1-crush*0.3), cy2-30+i*30],[cx2+64*(1-crush*0.3), cy2-30+i*30]],
        withAlpha(C.steelDark,0.5),2,0.3);
    }
    arrow(-150, cy2, 70*crush+10, 0, C.compression,5,0.4);
    arrow( 150, cy2, -(70*crush+10), 0, C.compression,5,0.4);
    ctx.restore();
  }
};

/* ============================================= PART 3 - TENSION ======= */
export const p3Tension = {
  part:'forces', profile:{min:1.8,target:2.8,max:5.0},
  framings:[{x:0,y:0,zoom:1.0},{x:40,y:-20,zoom:1.3},{x:-60,y:0,zoom:1.12}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    const cy=310;
    const stretch = 0.5+0.5*Math.sin(t*2.0+1);
    const halfW = mix(150, 250, stretch);
    // rubber band
    ctx.save();
    ctx.strokeStyle=C.tension; ctx.lineWidth=5; ctx.setLineDash([]);
    ctx.beginPath();
    for(let i=0;i<=30;i++){
      const u=i/30, x=-halfW+2*halfW*u;
      const y=cy + Math.sin(u*Math.PI*6)*10*(1.4-stretch*0.8);
      i?ctx.lineTo(...D.p(x,y,0.2)):ctx.moveTo(...D.p(x,y,0.2));
    }
    ctx.stroke(); ctx.restore();
    // rings at the ends
    for (const s of [-1,1]) circle(s*halfW, cy, 15, '#fff', C.tension, 3.5, 0.25);
    hand(-halfW-105, cy+4, 1.15,{depth:0.35, rot:0.0, flip:1});
    hand( halfW+105, cy+4, 1.15,{depth:0.35, rot:0.0, flip:-1});
    // outward arrows grow with stretch
    arrow(-halfW-40, cy, -50*stretch-10, 0, C.tension, 5, 0.3);
    arrow( halfW+40, cy,  50*stretch+10, 0, C.tension, 5, 0.3);
    label('TENSION', 0, cy-110, '#fff', 0.3, 16);
    // a stretched member with necking
    ctx.save(); ctx.globalAlpha=clamp((shot.p-0.42)/0.28);
    const y2=500, w=mix(60,34,stretch);
    roundRect(0,y2,420,36,18, C.steelLight, shade(C.steelDark,-0.05), 2.2, 0.3);
    roundRect(0,y2,420,mix(36,18,stretch),9, C.steelLight, shade(C.steelDark,-0.05), 2.0, 0.32);
    arrow(-250,y2,-40,-40,C.tension,5,0.4);
    arrow( 250,y2, 40,-40,C.tension,5,0.4);
    ctx.restore();
  }
};

/* ==================================== PART 3 - CONCRETE + STEEL ======= */
export const p3ConcreteSteel = {
  part:'forces', profile:{min:2.2,target:3.2,max:6.0},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-40,zoom:1.3},{x:90,y:10,zoom:1.1}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    // a beam in section, bending: compression top, tension bottom
    const bend = 0.5+0.5*Math.sin(t*1.5);
    const L=-440,R=440, y=360;
    const A=26;
    const top=[],bot=[];
    for(let i=0;i<=40;i++){
      const u=i/40, x=L+(R-L)*u;
      const dy=Math.sin(u*Math.PI)*A*bend;
      top.push([x, y-24+dy]); bot.push([x, y+24+dy]);
    }
    const shape=[...top, ...bot.slice().reverse()];
    poly(shape, C.concreteMid, withAlpha(C.ink,0.3), 1.4, 0.15);
    // steel bars along the bottom
    const bars=[];
    for(let i=0;i<=40;i++){ const u=i/40,x=L+(R-L)*u; const dy=Math.sin(u*Math.PI)*A*bend; bars.push([x,y+16+dy]); }
    line(bars, C.tension, 5, 0.2);
    const bars2=bars.map(([x,yy])=>[x,yy+10]);
    line(bars2, shade(C.tension,-0.12), 4, 0.2);
    // force labels
    for(let i=0;i<5;i++){
      const u=(i+0.5)/5, x=L+(R-L)*u, dy=Math.sin(u*Math.PI)*A*bend;
      const a=clamp(shot.p*2.2-i*0.22);
      if(a>0){
        ctx.save();ctx.globalAlpha=a;
        arrow(x, y-26+dy, 0, 26, C.compression, 3.5, 0.25);
        arrow(x, y+26+dy, 0, -26, C.tension, 3.5, 0.25);
        ctx.restore();
      }
    }
    label('CONCRETE - COMPRESSION', 0, y-96, '#fff', 0.3, 14);
    label('STEEL BARS - TENSION',   0, y+100, '#fff', 0.3, 14);
    // two hands doing the superhero partnership
    ctx.save(); ctx.globalAlpha=clamp((shot.p-0.45)/0.3);
    hand(-330, 520, 1.2,{depth:0.5, rot:-0.2, flip:1, tone:'#e9c9a5'});
    hand( 330, 520, 1.2,{depth:0.5, rot:0.2, flip:-1, tone:'#e9c9a5'});
    ctx.restore();
  }
};

/* ============================================== PART 4 - TRIANGLES ==== */
export const p4Triangles = {
  part:'truss', profile:{min:2.0,target:3.0,max:6.5},
  framings:[{x:0,y:0,zoom:1.0},{x:-120,y:-20,zoom:1.15},{x:100,y:20,zoom:1.05},{x:0,y:-50,zoom:1.25}],
  draw(ctx,t,shot){
    sky();
    terrain(560,{depth:0.6});
    const dy=430;
    const L=-540,R=540, top=dy-150, bot=dy-14;
    const T=trussMembers(L,R,top,bot,10,{depth:0.1});
    // vehicles crossing
    for(let i=0;i<3;i++){
      const x=L+(((t*130+i*420)%1100));
      vehicle(i===1?'truck':'car', x, bot-4, i===1?0.95:0.9,{depth:0.1, squash:0.3, t});
    }
    deck(L,R,bot,{depth:0.1, thick:10, rail:false});
    // members coloured by force, switched on progressively
    const step=clamp(shot.p*1.7);
    drawMembers(T.members,{depth:0.05,color:withAlpha(C.steel,0.9),thick:4.5,
      colors:m=>{
        const mid=(m.a[0]+m.b[0])/2;
        const on = clamp((step*R*2 - (mid-L))/(R*1.2)+0.2);
        if (on<0.15) return withAlpha(C.steel,0.18);
        const isDiag = Math.abs(m.a[1]-m.b[1])>8;
        return isDiag ? C.compression : C.tension;
      }});
    label('TENSION', -360, top-40, '#fff', 0.15,14);
    label('COMPRESSION', 340, bot+50, '#fff', 0.15,14);
  }
};

/* ================================ PART 4 - SQUARE VS TRIANGLE ========= */
export const p4Geom = {
  part:'truss', profile:{min:1.8,target:2.6,max:5.0},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:0,zoom:1.2}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    const squash = Math.sin(t*1.6)*0.5+0.5;
    // left: square frame shearing
    const cx1=-280;
    const shear=0.32*squash;
    const Y0=340;
    const sheared=[[cx1-120+(-110)*shear,Y0-110],[cx1+120+(-110)*shear,Y0-110],
                   [cx1+120+110*shear,Y0+110],[cx1-120+110*shear,Y0+110]];
    poly(sheared, withAlpha(C.steelLight,0.35), C.steelDark, 4, 0.2);
    for(let i=0;i<4;i++) circle(...sheared[i], 7, '#fff', C.steelDark, 2.5, 0.2);
    label('SQUARE FRAME - CHANGES SHAPE', cx1, Y0+180, '#fff', 0.2, 12);
    // right: triangle frame, rigid
    const cx2=300;
    const tri=[[cx2-130,Y0+110],[cx2+130,Y0+110],[cx2,Y0-120]];
    poly(tri, withAlpha(C.amberLight,0.45), C.amberDeep, 4.5, 0.2);
    for(let i=0;i<3;i++) circle(...tri[i], 7, '#fff', C.amberDeep, 2.5, 0.2);
    label('TRIANGLE - HOLDS SHAPE', cx2, Y0+180, '#fff', 0.2, 12);
    // load on each
    arrow(cx1, Y0-180, 0, 50, C.inkSoft, 4, 0.25);
    arrow(cx2, Y0-180, 0, 44, C.inkSoft, 4, 0.25);
    // tick / cross
    if (shot.p>0.35){
      ctx.save(); ctx.globalAlpha=clamp((shot.p-0.35)/0.25);
      D.textScreen('X', D.WIDTH/2-280, 596, {size:56, color:C.tension, align:'center'});
      D.textScreen('OK', D.WIDTH/2+300, 592, {size:50, color:C.okay, align:'center'});
      ctx.restore();
    }
  }
};

/* ============================================ PART 5 - BEAM BRIDGE ==== */
export const p5Beam = {
  part:'types', profile:{min:2.4,target:3.6,max:7.0},
  framings:[{x:0,y:0,zoom:0.95},{x:-100,y:10,zoom:1.15},{x:90,y:-10,zoom:1.05}],
  draw(ctx,t,shot){
    sky(); clouds(140,-0.6,t,4,0.6);
    D.hills(400,50,3.3,C.hillFar,-0.6,80);
    water(430,t,{depth:0.25, calm:0.7, h:900});
    const dy=380, L=-520,R=520;
    // beam + supports
    const bend = 1.0;
    for (const x of [L+60,-60,60,R-60]){
      pier(x, dy+20, dy+150, 26,{depth:0.15});
      footing(x, dy+152, 110, 30,{depth:0.15});
    }
    deck(L,R,dy,{depth:0.15});
    for(let i=0;i<8;i++) girder(L+ (R-L)*(i+0.5)/8 - 60, L+(R-L)*(i+0.5)/8+60, dy+24,{depth:0.15});
    // trucks
    for(let i=0;i<2;i++){
      const x=L+((t*110+i*520)%1040);
      vehicle(i?'truck':'car', x, dy-12, i?1.0:0.9,{depth:0.15,squash:0.3,t});
    }
    // bending arrows: compression top, tension bottom on the mid span
    const a=clamp((shot.p-0.25)/0.3);
    if(a>0){
      ctx.save(); ctx.globalAlpha=a;
      arrow(-200, dy-30, 150, 0, withAlpha(C.compression,0.9), 5, 0.2);
      arrow(  50, dy-30, -150, 0, withAlpha(C.compression,0.9), 5, 0.2);
      arrow(-200, dy+52, -150, 0, withAlpha(C.tension,0.9), 5, 0.2);
      arrow(  50, dy+52, 150, 0, withAlpha(C.tension,0.9), 5, 0.2);
      label('COMPRESSED', 0, dy-56, '#fff', 0.25, 13);
      label('STRETCHED',  0, dy+80, '#fff', 0.25, 13);
      ctx.restore();
    }
  }
};

/* ============================================ PART 5 - ARCH BRIDGE ==== */
export const p5Arch = {
  part:'types', profile:{min:2.4,target:3.6,max:7.0},
  framings:[{x:0,y:0,zoom:0.95},{x:0,y:20,zoom:1.2},{x:-110,y:-10,zoom:1.05}],
  draw(ctx,t,shot){
    sky('warm');
    D.hills(430,64,7.1,C.hillFar,-0.7,70);
    water(470,t,{depth:0.25,calm:0.9, h:900});
    const dy=380, L=-520,R=520;
    // arch
    const arc=[];
    for(let i=0;i<=40;i++){
      const u=i/40, x=L+(R-L)*u;
      arc.push([x, dy+40 - Math.sin(u*Math.PI)*220]);
    }
    // spandrel fill
    const fillPts=[...arc, [R,dy+40],[L,dy+40]];
    poly(fillPts, withAlpha(C.concreteDark,0.30), null,0, 0.15);
    line(arc, C.concreteDark, 22, 0.2); line(arc, C.concrete, 16, 0.22);
    deck(L,R,dy,{depth:0.15});
    // abutments resisting outward thrust
    for (const s of [-1,1]){
      const x=s*(R+40);
      box(x, dy+70, 90, 150, C.concreteDark,
        {top:shade(C.concreteDark,0.14),side:shade(C.concreteDark,-0.24),sideW:14,sideH:8,
         stroke:withAlpha(C.ink,0.4),lw:1.4,depth:0.15});
      // outward thrust arrow + reaction
      const a=clamp((shot.p-0.2)/0.3);
      if(a>0){
        ctx.save(); ctx.globalAlpha=a;
        arrow(s*(R-40), dy+46, s*120, 0, C.tension, 5.5, 0.25);
        arrow(s*(R+120), dy+46, -s*100, 0, C.okay, 5.5, 0.25);
        ctx.restore();
      }
    }
    if(shot.p>0.2){
      label('THRUST OUT', -R+130, dy+96, '#fff', 0.25, 13);
      label('THRUST OUT',  R-130, dy+96, '#fff', 0.25, 13);
    }
    // traffic
    for(let i=0;i<2;i++){
      const x=L+((t*120+i*440)%1040);
      vehicle(i?'semi':'car', x, dy-12, i?0.95:0.85,{depth:0.15,squash:0.3,t});
    }
  }
};

/* ============================== PART 5 - SUSPENSION + CABLE-STAYED ===== */
export const p5Suspension = {
  part:'types', profile:{min:2.6,target:4.0,max:8.0},
  framings:[{x:0,y:-10,zoom:0.9},{x:-80,y:-40,zoom:1.05},{x:60,y:20,zoom:1.1}],
  draw(ctx,t,shot){
    sky(); clouds(110,-0.7,t,5,0.7);
    D.hills(420,70,1.7,C.hillFar,-0.7,80);
    water(460,t,{depth:0.25,calm:0.8, h:900});
    const dy=400, L=-560,R=560;
    const tw=250; // tower x
    // towers
    for (const s of [-1,1]){
      for (const o of [-26,26]){
        box(s*tw+o, dy-130, 20, 300, C.concreteMid,
          {top:shade(C.concreteMid,0.16),side:shade(C.concreteMid,-0.2),sideW:10,sideH:6,
           stroke:withAlpha(C.ink,0.35),lw:1.2,depth:0.1});
      }
      line([[s*tw-36,dy-292],[s*tw+36,dy-292]], C.concreteMid, 13, 0.1);
      line([[s*tw-36,dy-150],[s*tw+36,dy-150]], C.concreteMid, 9, 0.1);
    }
    // main cables
    const cableY = dy-290;
    const main=[];
    for(let i=0;i<=60;i++){
      const u=i/60, x=L+(R-L)*u;
      const xn = Math.abs(x)/tw;
      const y = xn<1 ? cableY + Math.sin((xn)*Math.PI/2)*0 + (1-Math.cos(xn*Math.PI*0.5))*176
                     : cableY + 176 + (xn-1)*0;
      main.push([x, Math.min(dy+10, y)]);
    }
    line(main, C.steelDark, 4.2, 0.1);
    // suspenders
    const sw=Math.sin(t*1.4)*2;
    for(let i=1;i<34;i++){
      const u=i/34, x=L+(R-L)*u, xn=Math.abs(x)/tw;
      const y = xn<1 ? cableY + (1-Math.cos(Math.min(xn,1)*Math.PI*0.5))*176 : cableY+176;
      if (y<dy-6) line([[x,y],[x+sw*(1-Math.abs(u-0.5)*2),dy-6]], withAlpha(C.steelDark,0.6), 1.3, 0.1);
    }
    deck(L,R,dy,{depth:0.1, thick:16});
    // anchorage blocks
    for (const s of [-1,1]) box(s*(R-30), dy+40, 90, 90, C.concreteDark,
      {top:shade(C.concreteDark,0.12),side:shade(C.concreteDark,-0.25),sideW:12,sideH:7,
       stroke:withAlpha(C.ink,0.4),lw:1.3,depth:0.1});
    // load path highlight
    const a=clamp((shot.p-0.2)/0.35);
    if(a>0){
      ctx.save(); ctx.globalAlpha=a*0.9;
      // deck -> suspender -> cable -> tower
      const x=180;
      line([[x,dy-16],[x,dy-150]], C.amber, 4, 0.12);
      circle(x,dy-150,7,C.amber,null,0,0.12);
      label('TENSION IN CABLES', 0, dy-330, '#fff', 0.12, 14);
      label('COMPRESSION IN TOWERS', tw+90, dy-250, '#fff', 0.12, 13);
      ctx.restore();
    }
    for(let i=0;i<2;i++){
      const x=L+((t*130+i*460)%1100);
      vehicle(i?'car':'truck', x, dy-14, 0.95,{depth:0.1,squash:0.25,t});
    }
  }
};

export const p5CableStayed = {
  part:'types', profile:{min:2.4,target:3.6,max:7.0},
  framings:[{x:0,y:0,zoom:0.95},{x:-60,y:-30,zoom:1.15},{x:70,y:10,zoom:1.05}],
  draw(ctx,t,shot){
    sky('warm'); clouds(120,-0.7,t,4,0.55);
    water(470,t,{depth:0.3,calm:0.8, h:900});
    D.hills(430,50,9.2,C.hillMid,-0.5,80);
    const dy=380,L=-560,R=560, tw=0;
    // single pylon
    box(tw, dy-180, 34, 400, C.concreteMid,
      {top:shade(C.concreteMid,0.16),side:shade(C.concreteMid,-0.22),sideW:14,sideH:8,
       stroke:withAlpha(C.ink,0.38),lw:1.3,depth:0.1});
    deck(L,R,dy,{depth:0.1, thick:16});
    // fan of cables
    const topY=dy-370;
    const N=9;
    for (const s of [-1,1]){
      for (let i=1;i<=N;i++){
        const x=s*(60+i*(470/N));
        const x0=s*22, y0=topY+ i*10;
        line([[x0,y0],[x,dy-14]], withAlpha(C.steelDark,0.85), 1.9, 0.12);
        circle(x, dy-14, 3.4, C.steelDark, null,0,0.12);
      }
    }
    // musical-instrument nod: strings vibrate when a truck passes
    const vib = Math.sin(t*9)*Math.min(1, Math.max(0, Math.sin(t*0.8)))*1.6;
    for (let i=1;i<=N;i++){
      const x=60+i*(470/N);
      line([[22,topY+i*10],[x,dy-14]], withAlpha(C.amberLight,0.5+vib*0.2), 1.2, 0.14);
    }
    for(let i=0;i<2;i++){
      const x=L+((t*140+i*420)%1120);
      vehicle(i?'truck':'car', x, dy-14, 0.9,{depth:0.1,squash:0.25,t});
    }
    label('PYLON', tw, dy-400, '#fff', 0.12, 13);
    label('CABLES IN TENSION', 300, dy-260, '#fff', 0.12, 13);
  }
};

/* ===================================== PART 6 - TRUCK / DYNAMIC ======= */
export const p6Truck = {
  part:'loads', profile:{min:2.0,target:3.2,max:7.0},
  framings:[{x:0,y:0,zoom:1.0},{x:-120,y:10,zoom:1.2},{x:0,y:-40,zoom:1.1}],
  draw(ctx,t,shot){
    sky(); clouds(130,-0.6,t,4,0.6);
    water(500,t,{depth:0.35,calm:0.6, h:900});
    D.hills(470,40,4.4,C.hillMid,-0.5,70);
    const dy=430,L=-620,R=620;
    deck(L,R,dy,{depth:0.1, thick:18});
    for(let i=0;i<5;i++) pier(L+(R-L)*(i+0.5)/5, dy+18, dy+190, 22,{depth:0.1});
    // giant truck rolling across, squashy suspension
    const x = mix(L+80, R-80, (t*0.30)%1);
    const squash = Math.abs(Math.sin(t*9))*0.9;
    vehicle('semi', x, dy-18, 1.5, {depth:0.12, squash, t});
    // deflection of deck under it
    const a=clamp((shot.p-0.10)/0.35);
    if(a>0){
      ctx.save(); ctx.globalAlpha=a;
      ctx.strokeStyle=withAlpha(C.tension,0.75); ctx.lineWidth=3.5; ctx.setLineDash([9,7]);
      ctx.beginPath();
      for(let i=0;i<=50;i++){
        const u=i/50, xx=L+(R-L)*u;
        const d=Math.exp(-Math.pow((xx-x)/220,2))*26;
        const y=dy+34+d;
        i?ctx.lineTo(...D.p(xx,y,0.1)):ctx.moveTo(...D.p(xx,y,0.1));
      }
      ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
      label('DYNAMIC LOAD', x, dy+96, '#fff', 0.15, 14);
    }
    // brake dust puff
    if (squash>0.7){
      for(let i=0;i<3;i++) circle(x-120-i*16, dy-28-i*6, 9-i*2, withAlpha('#ffffff',0.5),null,0,0.3);
    }
  }
};

/* ================================ PART 6 - ALL CARS IN ONE SPOT ======= */
export const p6Uneven = {
  part:'loads', profile:{min:2.0,target:3.0,max:6.0},
  framings:[{x:0,y:0,zoom:1.0},{x:-80,y:0,zoom:1.2}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    const dy=330,L=-540,R=540;
    // plan view of the deck
    poly([[L,dy-100],[R,dy-100],[R,dy+100],[L,dy+100]], C.asphalt, withAlpha(C.ink,0.35),1.6,0.1);
    for(let x=L;x<R;x+=96) line([[x,dy],[x+42,dy]], C.roadLine, 2.2, 0.1, [14,12]);
    // kerbs
    line([[L,dy-100],[R,dy-100]], C.concrete, 5, 0.1);
    line([[L,dy+100],[R,dy+100]], C.concrete, 5, 0.1);
    const showB = clamp((shot.p-0.34)/0.30);
    // A: evenly spread
    ctx.save(); ctx.globalAlpha=1-showB*0.45;
    for(let i=0;i<9;i++){
      const x=L+90+i*(R-L-180)/8;
      roundRect(x, dy-46, 52, 30, 6, '#e6ebf0', C.ink, 1.3, 0.2);
    }
    label('SPREAD EVENLY — FINE', 0, dy-150, '#fff', 0.2, 14);
    ctx.restore();
    // B: all bunched in one place
    if (showB>0){
      ctx.save(); ctx.globalAlpha=showB;
      for(let i=0;i<14;i++){
        const x=-150+(i%4)*56+Math.sin(i*2.3+t)*2.5;
        const y=dy-58+Math.floor(i/4)*32;
        roundRect(x, y, 52, 30, 6, '#ffd9a8', C.tension, 1.8, 0.25);
      }
      ctx.strokeStyle=C.tension; ctx.lineWidth=4; ctx.setLineDash([12,8]);
      ctx.beginPath();
      ctx.moveTo(...D.p(-215,dy-96,0.24)); ctx.lineTo(...D.p(215,dy-96,0.24));
      ctx.lineTo(...D.p(215,dy+84,0.24)); ctx.lineTo(...D.p(-215,dy+84,0.24)); ctx.closePath();
      ctx.stroke(); ctx.setLineDash([]);
      arrow(0, dy+124, 0, 56, C.tension, 6, 0.25);
      ctx.restore();
      label('ALL THE WEIGHT IN ONE PLACE', 0, dy+150, '#fff', 0.25, 15);
    }
  }
}
export const p6SelfWeight = {
  part:'loads', profile:{min:2.2,target:3.4,max:7.0},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:20,zoom:1.18},{x:-90,y:-10,zoom:1.1}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    const dy=470,L=-430,R=430;
    soil(L-70,R+70,dy+150,{depth:0.15,h:130,color:'#c8b295'});
    for (const x of [L+100,-110,120,R-100]) pier(x, dy+16, dy+152, 26,{depth:0.15});
    deck(L,R,dy,{depth:0.15});
    const stages=[
      {lbl:'ITS OWN WEIGHT',   c:C.concreteMid},
      {lbl:'+ CARS',           c:C.amber},
      {lbl:'+ HEAVY TRUCKS',   c:C.amberDeep},
      {lbl:'+ SAFETY MARGIN',  c:C.okay},
    ];
    const reveal = clamp(shot.p*4.2);
    for (let i=0;i<4;i++){
      const a = clamp(reveal-i);
      if (a<=0) continue;
      const bh=48, y=dy-30-i*62;
      const bw=300-i*12;
      const col=stages[i].c;
      ctx.save(); ctx.globalAlpha=easeOut(a);
      box(0, y, bw, bh, col,
        {top:shade(col,0.22),side:shade(col,-0.22),sideW:20,sideH:11,
         stroke:withAlpha(C.ink,0.38),lw:1.4,depth:0.2});
      // label sits inside the block: nothing can ever collide with the frame edge
      const [bx,by]=D.p(0, y, 0.21);
      ctx.fillStyle= i===1 ? 'rgba(30,22,10,0.92)' : 'rgba(255,255,255,0.95)';
      ctx.font='bold 17px "FilmBold"'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText(stages[i].lbl, bx, by);
      ctx.restore();
    }
    if (reveal>1.0) vehicle('car', -250, dy-14, 0.8,{depth:0.15,squash:0.2,t});
    if (reveal>2.0) vehicle('truck', 300, dy-16, 0.95,{depth:0.15,squash:0.3,t});
    text('DESIGN LOAD', 0, 208, {size:24,color:C.inkSoft,depth:0.2});
  }
}
export const p7Wind = {
  part:'nature', profile:{min:2.0,target:3.2,max:6.5},
  framings:[{x:0,y:0,zoom:0.95},{x:-120,y:-20,zoom:1.12},{x:110,y:10,zoom:1.05}],
  draw(ctx,t,shot){
    sky('#e7edf2');
    clouds(120,-0.75,t*3.2,5,0.5);
    D.hills(470,44,6.6,C.hillMid,-0.55,70);
    water(500,t*1.7,{depth:0.3,calm:0.5, h:900});
    const dy=400,L=-540,R=540,tw=210;
    const towerTop=dy-300;
    const sway = Math.sin(t*1.9)*5.5;
    // towers with crossbeams
    for (const s of [-1,1]){
      for (const o of [-22,22]){
        box(s*tw+o+sway*0.35, (towerTop+dy)/2, 18, dy-towerTop, C.concreteMid,
          {top:shade(C.concreteMid,0.16),side:shade(C.concreteMid,-0.22),sideW:9,sideH:5,
           stroke:withAlpha(C.ink,0.35),lw:1.2,depth:0.12});
      }
      line([[s*tw-32+sway*0.3,towerTop+6],[s*tw+32+sway*0.3,towerTop+6]], C.concreteMid, 12, 0.12);
      line([[s*tw-32+sway*0.3,towerTop+96],[s*tw+32+sway*0.3,towerTop+96]], C.concreteMid, 8, 0.12);
    }
    // main cable: true catenary-ish curve, never below the deck
    const sagY = towerTop+146;
    const cyl = x=>{
      const ax=Math.abs(x);
      if (ax<=tw){ const u=x/tw; return towerTop + (sagY-towerTop)*(1-u*u); }
      const u=Math.min(1,(ax-tw)/(Math.abs(L)-tw));
      return towerTop + (dy-60-towerTop)*u;
    };
    const cp=[];
    for(let i=0;i<=64;i++){
      const x=L+(R-L)*i/64;
      cp.push([x + Math.sin(i*0.5+t*3)*3*(1-Math.abs(x)/R), cyl(x) + Math.sin(t*2.2+i*0.4)*4]);
    }
    line(cp, C.steelDark, 4.2, 0.12);
    // hangers
    for (let i=1;i<30;i++){
      const x=-L*0 + (-tw + (2*tw)*i/30);
      const y=cyl(x);
      if (y<dy-10) line([[x,y+3],[x,dy-8]], withAlpha(C.steelDark,0.55), 1.2, 0.12);
    }
    deck(L,R,dy,{depth:0.12, thick:16});
    // deck twist under wind: a dashed guide showing the rotated edge
    const twist = Math.sin(t*2.0)*1.0;
    ctx.save();
    ctx.strokeStyle=withAlpha(C.tension,0.45); ctx.lineWidth=2.5; ctx.setLineDash([8,7]);
    ctx.beginPath();
    for(let i=0;i<=30;i++){
      const u=i/30, x=L+(R-L)*u;
      const y=dy-2 + Math.sin(u*Math.PI*2+t*2)*7*twist;
      i?ctx.lineTo(...D.p(x,y,0.14)):ctx.moveTo(...D.p(x,y,0.14));
    }
    ctx.stroke(); ctx.restore();
    // wind streaks: near layer, fast
    for(let i=0;i<22;i++){
      const yy=60+ (i%11)*52 + Math.sin(i*1.7)*14;
      const xx=((i*271 + t*(420+i*18)) % 2100) - 1050;
      const len=110+(i%4)*70;
      const d = i%3===0 ? 0.75 : -0.35;
      line([[xx,yy],[xx+len,yy]], withAlpha(C.steelDark, 0.08+0.09*(0.5+0.5*Math.sin(i+t*2))), d>0?2.6:1.8, d);
    }
    label('SHAPE + STIFFNESS CONTROL THE MOTION', 0, dy+120, '#fff', 0.15, 13);
  }
}
export const p7Heat = {
  part:'nature', profile:{min:2.2,target:3.4,max:7.0},
  // zoom stays under ~1.25: at 1.45+ the deck halves ran off both sides and the
  // joint - the entire subject of the shot - was the only thing left visible
  framings:[{x:0,y:44,zoom:1.02},{x:0,y:40,zoom:1.20},{x:-52,y:52,zoom:1.10}],
  draw(ctx,t,shot){
    const cycle=(shot.p*1.0)%1;                 // one heat/cold cycle per shot
    const hot = 0.5+0.5*Math.cos(cycle*TAU);
    sky(hot>0.42?'warm':'#e8f0f7');
    const P=D.ctx();
    // ---- landscape. Without this the shot was 70% pale sky and read as washed out
    D.hills(300, 44, 4.4, '#c2d2dd', -0.72, 90);
    D.hills(338, 34, 8.1, '#b2c5d2', -0.54, 80);
    D.hills(372, 24, 2.6, '#a6bac8', -0.38, 70);
    // the bank the bridge spring off, with earth texture
    poly([[-1500,720],[-1500,486],[-520,486],[-520,720]], withAlpha('#cdbca4',0.98), null, 0, 0.08);
    poly([[ 520,720],[ 520,486],[ 1500,486],[1500,720]], withAlpha('#cdbca4',0.98), null, 0, 0.08);
    for (let i=0;i<14;i++){
      const y = 500+i*16;
      line([[-1500+i*10,y],[-520, y+7]], withAlpha('#9d8869',0.22), 1.7, 0.09);
      line([[ 520, y+7],[ 1500-i*10, y]], withAlpha('#9d8869',0.22), 1.7, 0.09);
    }
    // the valley floor, pale so the dark deck reads against it
    poly([[-540,720],[-540,604],[0,588],[540,604],[540,720]], withAlpha('#cbd6dd',0.95), null, 0, -0.1);
    // sun / frost
    if (hot>0.30){
      P.save(); P.globalAlpha=(hot-0.30)/0.70;
      circle(-352,96,58, C.amberLight, withAlpha(C.amber,0.5), 3, 0);
      for(let i=0;i<14;i++){
        const a=i/14*TAU, r1=74,r2=100;
        line([[-352+Math.cos(a)*r1,96+Math.sin(a)*r1],[-352+Math.cos(a)*r2,96+Math.sin(a)*r2]],
          withAlpha(C.amber,0.75),3,0);
      }
      P.restore();
    } else {
      P.save(); P.globalAlpha=(0.30-hot)/0.30;
      for(let i=0;i<70;i++) circle((i*211)%1500-750,(i*137)%560-40,2.6,'#ffffff',null,0,0);
      // snow caps on the banks
      for (const sgn of [-1,1]){
        poly([[sgn*1500,470],[sgn*470,470],[sgn*470,486],[sgn*1500,482]], withAlpha('#ffffff',0.55*(0.30-hot)/0.30), null, 0, 0.10);
      }
      P.restore();
    }
    const dy=452,L=-580,R=580;
    // two deck halves with a joint that opens in the heat and closes in the cold
    const gap = 12 + hot*116;
    deck(L, -gap, dy, {depth:0.1, rail:false});
    deck( gap,  R, dy, {depth:0.1, rail:false});
    // a darker wearing course on each half so the joint reads as a road
    for (const s of [-1,1]){
      const x0 = s<0 ? L : gap, x1 = s<0 ? -gap : R;
      box((x0+x1)/2, dy-7, Math.abs(x1-x0), 9, C.asphaltDark,
        {top:'#5f656e', side:C.asphaltDark, depth:0.12});
    }
    // bearings and piers below, so the deck is supported by something
    for (const x of [L+96, -gap-150, gap+150, R-96]){
      const bx = Math.abs(x) > Math.abs(gap)+100 ? x : x;
      box(bx, dy+34, 40, 26, C.steelDark,
        {top:shade(C.steelLight,0.1), side:shade(C.steelDark,-0.24), sideW:9, sideH:6,
         stroke:withAlpha(C.ink,0.4), lw:1.2, depth:0.1});
      const pierTop = dy+46;
      S.pier(bx, pierTop, 640, 44, {depth:0.08, color:C.concreteMid});
    }
    D.groundShadow(0, 646, 520, 22, 0.14, 0.06);
    for (const s of [-1,1]) box(s*(R-46), dy+38, 44, 30, C.steelDark,
      {top:shade(C.steelDark,0.2),side:shade(C.steelDark,-0.22),sideW:10,sideH:6,
       stroke:withAlpha(C.ink,0.4),lw:1.2,depth:0.1});
    // interlocking finger joint: an end plate on each half, with a comb of teeth
    // reaching across. Closed, the teeth mesh; open, they bare their gaps.
    const plateW = 16, plateH = 44;
    const reach = Math.min(34, gap*0.5 + 8);
    // dark slot behind, so the opening reads as a hole and not a seam
    box(0, dy+22, gap+6, plateH, '#1e2228', {depth:0.09});
    for (const side of [-1,1]){
      box(side*(gap*0.5+plateW*0.5), dy+22, plateW, plateH, C.steelDark,
        {top:shade(C.steelDark,0.22), side:shade(C.steelDark,-0.24), sideW:7, sideH:5,
         stroke:withAlpha(C.ink,0.45), lw:1.3, depth:0.12});
      for (let i=0;i<4;i++){
        const y = dy+6+i*11;
        const tw2 = 7;
        const tlen = reach + (i%2 ? 4 : 0);
        box(side*(gap*0.5 - tlen*0.5), y, tlen, tw2, C.steelLight,
          {top:shade(C.steelLight,0.18), side:shade(C.steelLight,-0.26), sideW:5, sideH:3,
           stroke:withAlpha(C.ink,0.4), lw:1.1, depth:0.13});
      }
      // bolt heads on the end plate
      for (let i=0;i<3;i++) circle(side*(gap*0.5+plateW*0.5), dy+10+i*13, 2.6, withAlpha(C.ink,0.55), null, 0, 0.14);
    }
    // movement arrows scaled by the gap
    const m=clamp(gap/96);
    arrow(-gap*0.5-30-m*30, dy+70, -34-m*46, 0, hot>0.5?C.tension:C.compression, 5, 0.2);
    arrow( gap*0.5+30+m*30, dy+70,  34+m*46, 0, hot>0.5?C.tension:C.compression, 5, 0.2);
    // thermometer: the whole point, in one glance
    {
      const tx = D.WIDTH-118, ty = 108, th = 176, tw = 26;
      const fill = 0.10 + hot*0.90;
      ctx.save();
      ctx.fillStyle = withAlpha('#ffffff', 0.82);
      ctx.strokeStyle = withAlpha(C.ink, 0.30); ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(tx-tw/2, ty, tw, th, tw/2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(tx, ty+th+16, 24, 0, TAU); ctx.fill(); ctx.stroke();
      const fh = (th-10)*fill;
      const g = ctx.createLinearGradient(0, ty+th, 0, ty);
      g.addColorStop(0, '#4f8fc0'); g.addColorStop(0.5, C.amberLight); g.addColorStop(1, C.tension);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.roundRect(tx-tw/2+5, ty+th-5-fh, tw-10, fh, (tw-10)/2); ctx.fill();
      ctx.beginPath(); ctx.arc(tx, ty+th+16, 17, 0, TAU); ctx.fill();
      for (let i=0;i<=6;i++){
        const y2 = ty+10 + i*(th-24)/6;
        ctx.strokeStyle = withAlpha(C.ink, 0.34); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(tx+tw/2+2, y2); ctx.lineTo(tx+tw/2+10, y2); ctx.stroke();
      }
      ctx.restore();
      D.textScreen((hot>0.5?'+':'−')+Math.round(2+hot*34)+'°C', tx, ty+th+62, {size:20, color:C.inkSoft});
    }
    D.textScreen(hot>0.5?'HEAT — THE DECK GROWS':'COLD — THE DECK SHRINKS', D.WIDTH/2, 168,
      {size:30, color:C.ink});
    D.textScreen(hot>0.5?`joint open  ${(gap*1.4).toFixed(0)} mm`:'joint closed', D.WIDTH/2, 212,
      {size:19, color:C.inkSoft});
    label('EXPANSION JOINT', 0, dy+132, '#fff', 0.2, 13);
    // heat shimmer
    if (hot>0.55){
      P.save(); P.globalAlpha=(hot-0.55)*0.9;
      for(let i=0;i<9;i++){
        const x=-320+i*80;
        line([[x, dy-16],[x+Math.sin(t*3+i)*14, dy-96]], withAlpha(C.tension,0.5), 3, 0.12);
      }
      P.restore();
    }
  }
}
export const p7Quake = {
  part:'nature', profile:{min:2.0,target:3.0,max:6.0},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:10,zoom:1.18}],
  draw(ctx,t,shot){
    sky('#e6eaef');
    D.hills(390,46,8.8,C.hillFar,-0.6,70);
    const env = clamp(Math.min(shot.p*3.0, (1-shot.p)*2.4));   // ramp, hold, settle
    const dy=380,L=-500,R=500;
    const P=D.ctx();
    // everything rooted in the ground shakes together; the deck rides its bearings
    const gx = Math.sin(t*29)*11*env, gy=Math.cos(t*24)*4.5*env;
    P.save(); P.translate(gx, gy);
    soil(L-120,R+120,dy+150,{depth:0.1,h:210,color:'#c3ae92'});
    for (const x of [L+110,-70,70,R-110]){
      const wob=Math.sin(t*21+x*0.01)*4*env;
      pier(x+wob, dy+18, dy+154, 26,{depth:0.1});
      footing(x+wob, dy+156, 96, 26,{depth:0.1});
    }
    P.restore();
    // deck + bearings move less: that difference is the whole point
    P.save(); P.translate(gx*0.35, gy*0.25);
    deck(L,R,dy,{depth:0.1, thick:16});
    for (const x of [-70,70]) roundRect(x, dy+26, 42, 18, 3, C.amberDeep,
      shade(C.amberDeep,-0.35), 2, 0.14);
    P.restore();
    // magnitude trace, screen space
    P.save();
    P.strokeStyle=withAlpha(C.tension,0.8); P.lineWidth=2.6;
    P.beginPath();
    for(let i=0;i<=160;i++){
      const x=760+i*2.6, y=120+Math.sin(i*0.9 + t*26)*(env*26);
      i?P.lineTo(x,y):P.moveTo(x,y);
    }
    P.stroke();
    P.fillStyle=C.inkSoft; P.font='bold 14px "FilmBold"'; P.textAlign='left';
    P.fillText('GROUND ACCELERATION', 760, 92);
    P.restore();
    for(let i=0;i<3;i++){
      const r=(t*110+i*90)%340;
      P.strokeStyle=withAlpha(C.tension, 0.42*(1-r/340));
      P.lineWidth=3.5;
      P.beginPath();
      const [wx,wy]=D.p(-160+i*170, 604, 0.15);
      P.ellipse(wx,wy, D.sc(r*1.5,0.15), D.sc(r*0.42,0.15), 0,0,TAU);
      P.stroke();
    }
    D.textScreen('SEISMIC BEARINGS ABSORB THE MOTION', D.WIDTH/2, 660, {size:19, color:C.inkSoft});
  }
}
export const p8Fatigue = {
  part:'age', profile:{min:2.2,target:3.4,max:7.0},
  framings:[{x:0,y:0,zoom:1.0},{x:-60,y:0,zoom:1.3},{x:60,y:-10,zoom:1.14}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    const dy=400,L=-560,R=560;
    // deck the traffic runs on, seen edge-on, with the girder beneath
    deck(L,R,dy-100,{depth:0.1, thick:14, rail:false});
    for (let i=0;i<4;i++){
      const x=-460+(((t*220+i*250)%1160));
      vehicle(i%2?'truck':'car', x, dy-114, 0.7,{depth:0.12, squash:0.2, t});
    }
    // close girder
    box(0,dy,900,104, C.steelMid,
      {top:shade(C.steelMid,0.18),side:shade(C.steelMid,-0.26),sideW:30,sideH:16,
       stroke:withAlpha(C.ink,0.4),lw:1.4,depth:0.1});
    // weld toe detail the crack starts from
    line([[-190,dy-50],[-190,dy+50]], withAlpha(C.ink,0.22), 2.2, 0.12);
    const grow = clamp(shot.p*1.05);
    const crack=[[-190,dy-50]];
    let cx=-190, cy=dy-50;
    for(let i=1;i<=16*grow;i++){
      cx += 5 + Math.sin(i*2.2)*8;
      cy += 4.4;
      crack.push([cx,cy]);
    }
    line(crack, C.tension, 3.4, 0.15);
    // pulsing stress at the crack tip
    const tip=crack[crack.length-1];
    const pulse=0.5+0.5*Math.sin(t*7);
    circle(tip[0],tip[1], 8+6*pulse, withAlpha(C.tension,0.20), null, 0, 0.16);
    // magnifier
    circle(tip[0]+8,tip[1]-6, 74, withAlpha('#ffffff',0.06), C.ink, 4.5, 0.3);
    line([[tip[0]+58,tip[1]+48],[tip[0]+112,tip[1]+102]], C.ink, 7, 0.3);
    label('FATIGUE CRACK', tip[0]+30, tip[1]-104, '#fff', 0.32, 13);
    // cycle counter on its own plate, in screen space so the camera never moves it
    const cycles=Math.floor(t*23);
    const str = cycles.toLocaleString('en-GB');
    const cw = Math.max(196, D.measure(str, 52) + 70);
    ctx.save();
    ctx.fillStyle = withAlpha('#fffaf0', 0.94);
    ctx.strokeStyle = withAlpha(C.ink, 0.16); ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(44, 40, cw, 112, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = withAlpha(C.ink, 0.07);
    ctx.beginPath(); ctx.roundRect(44, 40, cw, 34, [12,12,0,0]); ctx.fill();
    ctx.restore();
    D.textScreen(str, 44 + cw/2, 100, {size:52, color:C.ink, align:'center'});
    D.textScreen('LOAD CYCLES', 44 + cw/2, 134, {size:15, color:C.inkSoft, align:'center'});
  }
}
export const p8Scour = {
  part:'age', profile:{min:2.2,target:3.4,max:7.0},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:30,zoom:1.24},{x:-60,y:10,zoom:1.12}],
  draw(ctx,t,shot){
    sky();
    const waterY=250, bedY=440;
    // dry riverbed section, so the scour pocket has something to erode
    soil(-620,620,bedY,{depth:0.1,h:250,color:'#c3ae92'});
    // pier and footing
    pier(0, 60, bedY+18, 66,{depth:0.1, color:C.concreteMid});
    footing(0, bedY+18, 210, 44,{depth:0.1});
    const grow = clamp((shot.p-0.08)/0.60);
    // scour pocket: a wedge cut out of the bed on both sides of the footing
    const hole = 26 + grow*104;
    const P=D.ctx();
    poly([[-hole,bedY+42],[-hole*0.6,bedY+42+hole*0.62],[0,bedY+42+hole*0.82],
          [hole*0.6,bedY+42+hole*0.62],[hole,bedY+42]], '#8a7a62', null,0,0.12);
    // water, translucent so everything under it stays readable
    P.save(); P.globalAlpha=0.66; water(waterY, t, {depth:0.05, calm:1.0, h:320}); P.restore();
    // redraw the bed edge and pocket on top of the water at reduced contrast
    P.save(); P.globalAlpha=0.55;
    poly([[-hole,bedY+42],[-hole*0.6,bedY+42+hole*0.62],[0,bedY+42+hole*0.82],
          [hole*0.6,bedY+42+hole*0.62],[hole,bedY+42]], '#7b6a52', null,0,0.14);
    P.restore();
    // water surface line
    line([[-640,waterY],[640,waterY]], withAlpha(C.waterLight,0.75), 2.6, 0.06);
    // flow arrows sweeping past, deflected down into the pocket
    for(let i=0;i<12;i++){
      const u=(t*0.5+i*0.083)%1;
      const x=-640+u*1280;
      const y=waterY+26+(i%4)*26;
      const near=Math.abs(x)<hole*1.5;
      line([[x,y],[x+44,y + (near? 16:0)]], withAlpha(C.waterLight,0.55), 2.2, 0.07);
    }
    // sediment carried away from the pocket
    for(let i=0;i<10;i++){
      const u=(t*0.62+i*0.1)%1;
      const side=i%2?1:-1;
      const x=side*(30+u*300), y=bedY+30-u*180;
      circle(x,y, 2.6+2*(1-u), withAlpha('#bfa887', 0.85*(1-u*0.7)), null, 0, 0.1);
    }
    // the gap that appears under the footing is the danger
    if (grow>0.35){
      P.save(); P.globalAlpha=clamp((grow-0.35)/0.4);
      line([[-96,bedY+46],[-96,bedY+96]], C.tension, 5, 0.16);
      line([[ 96,bedY+46],[ 96,bedY+96]], C.tension, 5, 0.16);
      arrow(0, bedY+104, 0, 56, C.tension, 6, 0.16);
      label('SUPPORT REMOVED', 0, bedY+186, '#fff', 0.18, 13);
      P.restore();
    }
    label('SCOUR POCKET', -300, bedY+150, '#fff', 0.12, 13);
  }
}
export const p8Inspect = {
  part:'age', profile:{min:2.0,target:3.2,max:7.0},
  framings:[{x:0,y:0,zoom:1.0},{x:80,y:-16,zoom:1.16}],
  draw(ctx,t,shot){
    sky();
    D.hills(440,44,11.3,C.hillFar,-0.6,70);
    water(480,t,{depth:0.3,calm:0.7, h:900});
    const dy=400,L=-560,R=560;
    deck(L,R,dy,{depth:0.1});
    for(let i=0;i<4;i++) pier(L+(R-L)*(i+1)/5, dy+18, dy+220, 26,{depth:0.1});
    // inspection team walking the deck, drawn at a readable size
    const walk=(t*54)%1180;
    for(let i=0;i<3;i++){
      const x=L+((walk+i*62)%1160);
      const bob=Math.abs(Math.sin(t*7.4+i))*5;
      const by=dy-8-bob;
      line([[x-5,by],[x-9,by+15]], C.ink, 3.6, 0.3);
      line([[x+5,by],[x+9,by+15]], C.ink, 3.6, 0.3);
      roundRect(x, by-34, 21, 38, 8, i===0?C.amber:C.navy, C.ink, 1.8, 0.3);
      circle(x, by-50, 12, '#f0d3b4', C.ink, 1.8, 0.3);
      // hard hat
      roundRect(x, by-60, 24, 9, 4, i===0?C.amberLight:C.okay, C.ink, 1.5, 0.31);
    }
    // checklist, pinned to screen coordinates
    const items=['CRACKS','CORROSION','CONNECTIONS','BEARINGS','WATER DAMAGE'];
    items.forEach((s,i)=>{
      const a=clamp(shot.p*4.2-i*0.75);
      if(a<=0) return;
      const xx=966, yy=182+i*52;
      ctx.save(); ctx.globalAlpha=easeOut(a)*0.96;
      ctx.fillStyle='rgba(16,22,32,0.82)';
      ctx.beginPath(); ctx.roundRect(xx, yy, 262, 42, 8); ctx.fill();
      ctx.fillStyle=C.okay; ctx.font='bold 21px "FilmBold"'; ctx.textAlign='left'; ctx.textBaseline='middle';
      ctx.fillText('✓', xx+14, yy+22);
      ctx.fillStyle='#eef3f8'; ctx.font='bold 16px "FilmBold"';
      ctx.fillText(s, xx+44, yy+22);
      ctx.restore();
    });
  }
}
export const p9Recap = {
  part:'reveal', profile:{min:2.6,target:3.8,max:8.0},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-20,zoom:1.1},{x:-70,y:0,zoom:1.05}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    const cx=0, cy=330;
    // five nodes around the hero bridge, lighting up in sequence
    const items=[
      {lbl:'SHAPE DISTRIBUTES', a:-2.4},
      {lbl:'TRUSSES TRANSFER', a:-1.2},
      {lbl:'TENSION + COMPRESSION', a:0.1},
      {lbl:'FOUNDATIONS', a:1.4},
      {lbl:'CONNECTIONS', a:2.5},
    ];
    // central bridge, small
    heroBridge(0, 470, 300, {depth:0.1, towers:false, t});
    const R=200;
    items.forEach((it,i)=>{
      const a=clamp(shot.p*5.4-i*0.9);
      if(a<=0) return;
      const x=cx+Math.cos(it.a)*R*1.7, y=cy+Math.sin(it.a)*R*0.72;
      ctx.save(); ctx.globalAlpha=a;
      line([[x,y],[cx+Math.cos(it.a)*R*0.5, 460+Math.sin(it.a)*30]], withAlpha(C.amberDeep,0.5),2,0.1,[7,6]);
      circle(x,y,11,C.amber,null,0,0.2);
      label(it.lbl, x, y-38, '#fff', 0.22, 13);
      ctx.restore();
    });
    // the road stays above the river
    text('ABOVE THE RIVER', 0, 130, {size:26, color:C.ink, depth:0.15});
    text('NOT INSIDE IT', 0, 588, {size:26, color:C.inkSoft, depth:0.15});
  }
};

/* ================================================== ENDING - SUNSET === */
export const endCard = {
  part:'reveal', profile:{min:3.0,target:4.0,max:9.0},
  framings:[{x:0,y:0,zoom:1.0},{x:-40,y:-14,zoom:1.08},{x:30,y:6,zoom:1.02}],
  draw(ctx,t,shot){
    // warm dusk
    const P=D.ctx();
    const g=P.createLinearGradient(0,0,0,D.HEIGHT);
    g.addColorStop(0,'#2a3a5c'); g.addColorStop(0.45,'#7a5f76'); g.addColorStop(0.78,'#e8a05c'); g.addColorStop(1,'#f4c98a');
    P.fillStyle=g; P.fillRect(0,0,3000,3000);
    // sun disc
    circle(140, 300, 46, '#ffd79a', null, 0, -0.4);
    // city + bridge silhouette
    for(let i=0;i<16;i++){
      const x=-620+i*84, h=40+((i*97)%120);
      poly([[x-34,470],[x-34,470-h],[x+34,470-h],[x+34,470]], withAlpha('#22314d',0.85),null,0,-0.3);
    }
    const dy=470;
    deck(-640,640,dy,{depth:-0.2, thick:16, rail:true, edge:'#2b3a55'});
    for (const s of [-1,1]){
      box(s*300+24, dy-120, 18, 260, withAlpha('#22314d',0.95),
        {top:'#2b3a55',side:'#1a2740',sideW:8,sideH:5,stroke:null,lw:0,depth:-0.2});
    }
    // cable
    const cp=[];
    for(let i=0;i<=40;i++){
      const u=i/40,x=-640+1280*u, xn=Math.abs(x)/300;
      cp.push([x, dy-250+(1-Math.cos(Math.min(xn,1)*Math.PI*0.5))*170]);
    }
    line(cp, withAlpha('#22314d',0.95), 4, -0.2);
    // traffic lights
    for(let i=0;i<9;i++){
      const x=-580+ i*146 + ((t*60)%146);
      circle(x, dy-8, 3.4, i%2?'#ffe2a8':'#fff3cf', null,0,-0.18);
    }
    water(560, t, {depth:-0.1, calm:0.7, color:'#43637f', h:900});
    // end badge
    const a=clamp((shot.p-0.12)/0.3);
    if(a>0){
      ctx.save(); ctx.globalAlpha=easeOut(a);
      D.textScreen('MR. SYN', D.WIDTH/2, 92, {size:30, color:'#ffe6bf', align:'center'});
      D.textScreen('see you in the next one', D.WIDTH/2, 130, {size:19, color:'#e7d3bb', align:'center'});
      ctx.restore();
    }
    // logo bug slides in bottom-right
    const la=clamp((shot.p-0.25)/0.3);
    if(la>0 && shot.logo){
      const s=112, pad=34;
      ctx.save();
      ctx.globalAlpha=easeOut(la)*0.97;
      const slide=(1-easeOut(la))*70;
      ctx.drawImage(shot.logo, D.WIDTH-pad-s+slide, D.HEIGHT-186-s+slide, s, s);
      ctx.restore();
    }
  }
};

/* ================== pacing utilities: freeze, drift, dolly, step, fade == */
/** Freeze the last scene at time tf without drawing it again. */
export const HOLD = (inner, fadeLen=0) => ({
  part:inner.part, silent:true, profile:inner.profile, framings:inner.framings,
  draw(ctx,t,shot,env){
    if (env && env.tf != null) { inner.draw(ctx, env.tf, {...shot, p:shot.pfLast ?? 1}); }
  }
});
export const freezeAt = (o,tf) => ({...o, tf});
/** Slow differential drift - parallax without a camera move. */
export function addDrift(scene, ax=30, ay=6, per='part'){
  const frames = scene.framings.map(f=>({...f}));
  return {...scene,
    draw(ctx,t,shot,env={}){
      const back={x:env.cam?.x??0,y:env.cam?.y??0,zoom:env.cam?.zoom??1};
      const base = scene.framings[shot.framing];
      env.cam.x = base.x + Math.sin((env.t ?? t)*0.55)*ax;
      env.cam.y = base.y + Math.cos((env.t ?? t)*0.41)*ay;
      scene._draw(ctx,t,shot,env);
      Object.assign(env.cam, back);
    },
    _draw: scene.draw,
  };
}
/** Slow push along z - the 2.5D "breathing" move. */
export function addDolly(scene, amt=0.06){
  return {...scene,
    draw(ctx,t,shot,env={}){
      const base = scene.framings[shot.framing];
      const u = shot.frac;
      env.cam.zoom = base.zoom * (1 + amt*easeInOut(u));
      scene._draw(ctx,t,shot,env);
    },
    _draw: scene.draw,
  };
}
/** Number / key-word cards drawn over the current shot. */
export function stepCard(items, opts={}){
  return (ctx, shot, idx)=>{
    const {x=120,y=110,w=430, accent=C.amber}={...opts};
    const shown = opts.always ? items.length : Math.min(items.length, Math.floor(shot.p*items.length*1.9)+1);
    items.forEach((it,i)=>{
      if (i>=shown) return;
      const a = opts.always?1:clamp((shot.p*items.length*1.9 - i)/0.6);
      const yy = y + i*58 + (1-easeOut(a))*10;
      ctx.save(); ctx.globalAlpha=a*0.96;
      D.roundRect(x-w/2, yy, w, 46, 9, 'rgba(16,22,32,0.80)', null, 0, 0);
      ctx.fillStyle=accent; ctx.fillRect(x-w/2+0.5, yy+9, 4.5, 28);
      ctx.fillStyle='#eef3f8'; ctx.font='bold 19px FilmBold'; ctx.textAlign='left'; ctx.textBaseline='middle';
      ctx.fillText(it, x-w/2+20, yy+24);
      ctx.restore();
    });
  };
}

/* ============================================ OPENING - CAR DETAIL ==== */
export const openCarPass = {
  part:'open', profile:{min:1.6,target:2.4,max:4.5},
  framings:[{x:0,y:60,zoom:1.35},{x:-50,y:70,zoom:1.55},{x:40,y:50,zoom:1.45}],
  draw(ctx,t,shot){
    sky(); clouds(150,-0.6,t,3,0.55);
    D.hills(360,40,3.1,C.hillFar,-0.6,80);
    const dy=330,L=-700,R=700;
    water(430,t,{depth:0.25,calm:0.6, h:900});
    for (let i=0;i<3;i++) pier(L-40+(R-L+80)*(i+1)/4, dy+18, dy+150, 30,{depth:0.15});
    deck(L,R,dy,{depth:0.15, thick:20});
    girder(L+30,R-30, dy+30,{depth:0.15});
    const cycle=(t*0.55)%1;
    const x=mix(-330, 330, cycle);
    vehicle('car', x, dy-22, 1.9, {depth:0.2, squash:0.5, t});
    // speed streaks trail the car
    for (let i=0;i<5;i++) line([[x-190-i*40, dy-40-i*9],[x-110-i*40, dy-40-i*9]],
      withAlpha(C.ink,0.12), 3.4, 0.2);
    // the load the car puts into the deck
    arrow(x, dy+72, 0, 58, withAlpha(C.compression,0.9), 7, 0.25);
    label('THE CAR PUSHES DOWN', x, dy+168, '#fff', 0.28, 14);
  }
}
export const openPlatform = {
  part:'open', profile:{min:2.0,target:2.8,max:5.5},
  framings:[{x:0,y:0,zoom:0.98},{x:-140,y:30,zoom:1.12},{x:110,y:-20,zoom:1.06}],
  draw(ctx,t,shot){
    sky(); clouds(120,-0.7,t,4,0.6);
    D.hills(400,54,3.9,C.hillFar,-0.7,74);
    water(420, t, {depth:0.2, calm:0.85, h:900});
    const dy=300, L=-640,R=640;
    // a very deep deck section: this is the platform
    box(0, dy+50, R-L, 100, C.concreteMid,
      {top:shade(C.asphalt,0.05), side:shade(C.concreteDark,-0.1), sideW:36, sideH:20,
       stroke:withAlpha(C.ink,0.35), lw:1.4, depth:0.12});
    deck(L,R,dy,{depth:0.12, thick:8, rail:true});
    for (let i=0;i<5;i++) pier(L+(R-L)*(i+0.5)/5, dy+100, dy+300, 30,{depth:0.12});
    for (let i=0;i<4;i++){
      const x=((i*340 + t*120) % 1300)-650;
      vehicle(i%2?'car':'truck', x, dy-14, 0.95, {depth:0.12, squash:0.3, t});
    }
    // measurement callout: the platform is thin relative to what it carries
    if (shot.p>0.25){
      const a=clamp((shot.p-0.25)/0.3);
      ctx.save(); ctx.globalAlpha=a;
      line([[-470,dy-40],[-470,dy+100]], C.tension, 2.5, 0.14, [8,6]);
      line([[470,dy-40],[470,dy+100]], C.tension, 2.5, 0.14, [8,6]);
      label('THE PLATFORM', 0, dy+150, '#fff', 0.2, 14);
      ctx.restore();
    }
  }
};

/* ====================================== OPENING - ALL THE VEHICLES ==== */
export const openPressure = {
  part:'open', profile:{min:1.5,target:2.2,max:4.0},
  framings:[{x:0,y:0,zoom:1.02},{x:-70,y:0,zoom:1.18},{x:80,y:10,zoom:1.1}],
  draw(ctx,t,shot){
    sky(); clouds(110,-0.7,t,4,0.65);
    water(490,t,{depth:0.35,calm:0.7, h:900});
    const dy=420,L=-600,R=600;
    deck(L,R,dy,{depth:0.1, thick:18});
    for (let i=0;i<4;i++) pier(L+(R-L)*(i+0.5)/4, dy+18, dy+190, 28,{depth:0.1});
    // full traffic, bumper to bumper
    const lanes=[['car',-8],['truck',-40]];
    for (let i=0;i<7;i++){
      for (let l=0;l<lanes.length;l++){
        const [k,off]=lanes[l];
        const x=L+ ((i*190 + t*(60+l*28) + l*96) % (R-L));
        vehicle(k, x, dy+off, k==='truck'?0.95:0.85, {depth:0.1, squash:0.25, t});
      }
    }
    // a train far behind, on the horizon
    const trainY=498;
    for (let i=0;i<9;i++) roundRect(-620+i*96+((t*140)%96), trainY, 84, 26, 6, C.steelLight, C.ink, 1.2, 0.3);
    label('AND SOMETIMES A TRAIN', 0, trainY-46, '#fff', 0.3, 13);
    // sag exaggeration under density
    ctx.save();
    ctx.strokeStyle=withAlpha(C.tension,0.5); ctx.lineWidth=4; ctx.setLineDash([10,8]);
    ctx.beginPath();
    for (let i=0;i<=40;i++){
      const u=i/40, xx=L+(R-L)*u;
      const y=dy+34+Math.sin(u*Math.PI)*26*(0.6+0.4*Math.sin(t*1.4));
      i?ctx.lineTo(...D.p(xx,y,0.1)):ctx.moveTo(...D.p(xx,y,0.1));
    }
    ctx.stroke(); ctx.restore();
  }
};

/* ================================== OPENING - SUPERHERO METAL (gag) === */
export const openHeroMetal = {
  part:'open', profile:{min:1.6,target:2.4,max:4.5},
  framings:[{x:0,y:-30,zoom:1.05},{x:0,y:-40,zoom:1.2}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    // cape + mask over a bridge, and a flexing metal girder
    const flex = Math.sin(t*3.4)*0.12;
    // masked bridge
    const dy=280;
    heroBridge(0, dy+40, 330, {depth:0.15, towers:false, t});
    // cape
    const P=D.ctx();
    P.save();
    const [cx,cy]=D.p(-320, dy+30, 0.2);
    P.beginPath();
    P.moveTo(cx, cy);
    P.quadraticCurveTo(cx-150+Math.sin(t*3)*18, cy+60, cx-70+Math.sin(t*2)*10, cy+150);
    P.lineTo(cx+70, cy+130); P.quadraticCurveTo(cx+50, cy+50, cx+30, cy);
    P.fillStyle=C.tension; P.fill();
    P.strokeStyle=shade(C.tension,-0.3); P.lineWidth=3; P.stroke();
    P.restore();
    // mask
    D.roundRect(-336, dy-14, 168, 62, 28, C.navy, C.ink, 2.5, 0.22);
    circle(-382, dy+14, 11, C.white, null, 0, 0.24);
    circle(-292, dy+14, 11, C.white, null, 0, 0.24);
    // flexing arm / girder
    const gx=330, gy=dy+40;
    P.save();
    const [ax,ay]=D.p(gx,gy,0.2);
    P.translate(ax,ay); P.rotate(flex);
    P.fillStyle=C.steelMid; P.strokeStyle=shade(C.steelDark,-0.1); P.lineWidth=3;
    P.beginPath(); P.roundRect(-40,-16,150,32,14); P.fill(); P.stroke();
    // muscle bulge
    P.beginPath(); P.ellipse(30,-4,44,26,0,0,TAU); P.fillStyle=C.steelLight; P.fill(); P.stroke();
    P.restore();
    // sweat drops
    for (let i=0;i<3;i++){
      const u=(t*0.7+i*0.33)%1;
      circle(-200+i*40, dy+90+u*60, 5, withAlpha(C.compression,0.8),null,0,0.3);
    }
    // strike-through, clear of the caption band
    const a=clamp((shot.p-0.2)/0.3);
    if(a>0){
      ctx.save(); ctx.globalAlpha=a;
      D.textScreen('SUPERHERO METAL?', D.WIDTH/2, 505, {size:36, color:C.inkSoft, align:'center'});
      ctx.strokeStyle=C.tension; ctx.lineWidth=8;
      ctx.beginPath(); ctx.moveTo(D.WIDTH/2-228,505); ctx.lineTo(D.WIDTH/2+228,505); ctx.stroke();
      ctx.restore();
    }
  }
};

/* ===================================== OPENING - SECRET MUSCLES (gag) == */
export const openMuscles = {
  part:'open', profile:{min:1.6,target:2.4,max:4.5},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:0,zoom:1.16}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    // cutaway of a pier, x-ray, with muscles inside
    const dy=0;
    const x=0, top=180, bot=560;
    pier(x, top, bot, 120, {depth:0.15, flare:0.10, color:withAlpha(C.concreteMid,0.35)});
    // muscle fibres pulsing
    const pump = 1+Math.sin(t*4.2)*0.12;
    const P=D.ctx();
    for (let i=0;i<4;i++){
      const yy=top+50+i*48;
      const [px,py]=D.p(x, yy, 0.2);
      P.save();
      P.translate(px,py);
      P.beginPath();
      P.ellipse(0,0,42*pump,16*pump,0,0,TAU);
      const g=P.createLinearGradient(-40,0,40,0);
      g.addColorStop(0,shade(C.tension,-0.2)); g.addColorStop(0.5,shade(C.tension,0.22)); g.addColorStop(1,shade(C.tension,-0.2));
      P.fillStyle=g; P.fill();
      P.strokeStyle=shade(C.tension,-0.4); P.lineWidth=2; P.stroke();
      P.restore();
    }
    // scan line
    // scan line sweeps the whole pier, drawn after it
    const sy=top+((t*90)%(bot-top));
    line([[-124,sy],[124,sy]], withAlpha(C.compression,0.55), 2.4, 0.25, [7,7]);
    label('X-RAY', 0, bot+56, '#fff', 0.25, 14);
    // magnifier ring
    circle(190, 400, 78, null, C.ink, 4, 0.3);
    const a=clamp((shot.p-0.2)/0.3);
    if(a>0){ ctx.save(); ctx.globalAlpha=a;
      D.textScreen('SECRET MUSCLES?', D.WIDTH/2, 470, {size:36, color:C.inkSoft, align:'center'});
      ctx.restore(); }
  }
};

/* ================================= OPENING - CONVINCING GRAVITY (gag) == */
export const openGravity = {
  part:'open', profile:{min:1.8,target:2.6,max:5.0},
  framings:[{x:0,y:0,zoom:1.0},{x:-40,y:-10,zoom:1.14}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    // Gravity: a small round creature being politely talked down.
    const bounce = Math.abs(Math.sin(t*1.9))*16;
    const gy = 330-bounce;
    // the weight it is supposed to be pulling
    box(-300, gy+150, 150, 116, C.steelDark,
      {top:shade(C.steelDark,0.22),side:shade(C.steelDark,-0.24),sideW:20,sideH:12,
       stroke:withAlpha(C.ink,0.42),lw:1.5,depth:0.2});
    label('GRAVITY', -300, gy+56, '#fff', 0.24, 15);
    // creature: bean body, big pale head, clustered hair
    const bx=-90, by=gy+90;
    roundRect(bx, by, 92, 96, 26, C.navyMid, C.ink, 2.6, 0.3);
    circle(bx, by-58, 54, '#f2d8bb', C.ink, 2.8, 0.31);
    for (const [hx,hy,hr] of [[-34,-92,26],[0,-104,28],[34,-94,25],[52,-74,20],[-52,-74,20]])
      circle(bx+hx, by+hy-58+58, hr, '#2c3550', null, 0, 0.305);
    // face: two dots and a flat mouth - grumpy
    circle(bx-19, by-66, 6, C.ink, null, 0, 0.33);
    circle(bx+19, by-66, 6, C.ink, null, 0, 0.33);
    line([[bx-16,by-40],[bx+16,by-44]], C.ink, 4, 0.33);
    // arms folded
    line([[bx-34,by+18],[bx-10,by+34]], C.ink, 5.5, 0.32);
    line([[bx+34,by+18],[bx+10,by+34]], C.ink, 5.5, 0.32);
    // speech bubble
    const bw=430, bh=170, bX=190, bY=gy-70;
    roundRect(bX, bY, bw, bh, 24, C.white, C.ink, 3, 0.26);
    poly([[bx+50,by-40],[bX-70,bY+70],[bX-70,bY+34]], C.white, C.ink, 3, 0.26);
    D.ctx().save();
    D.ctx().textAlign='center'; D.ctx().textBaseline='middle';
    const [tx,ty]=D.p(bX, bY, 0.27);
    D.ctx().fillStyle=C.ink; D.ctx().font='bold 27px "FilmBold"';
    D.ctx().fillText('...okay, fine.', tx, ty-16);
    D.ctx().fillStyle=C.inkSoft; D.ctx().font='bold 19px "FilmBold"';
    D.ctx().fillText('I will behave.', tx, ty+26);
    D.ctx().restore();
    // the engineer, orchestrating
    const ex=-520, ey=430;
    line([[ex-11,ey],[ex-18,ey+34]], C.ink, 6, 0.42);
    line([[ex+11,ey],[ex+19,ey+34]], C.ink, 6, 0.42);
    roundRect(ex, ey-34, 52, 74, 16, C.amber, C.ink, 2.2, 0.4);
    circle(ex, ey-76, 31, '#f2d8bb', C.ink, 2.4, 0.41);
    circle(ex-14,ey-96,16,'#2c3550',null,0,0.415);
    circle(ex+6,ey-102,17,'#2c3550',null,0,0.415);
    circle(ex-10,ey-72,4.5,C.ink,null,0,0.42);
    circle(ex+10,ey-72,4.5,C.ink,null,0,0.42);
    line([[ex+24,ey-14],[ex+72+Math.sin(t*3)*10, ey-52]], C.ink, 6, 0.4);
    line([[ex+72,ey-52],[ex+96+Math.sin(t*3)*10, ey-40]], '#f2d8bb', 9, 0.4);
  }
}
export const p1Layers = {
  part:'system', profile:{min:2.2,target:3.4,max:7.0},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:40,zoom:1.16},{x:-60,y:-30,zoom:1.05}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    // the requested cutaway: layers separate and float
    const sep = easeInOut(clamp(shot.p*2.2-0.35));
    const dy=340;
    const gap = sep*62;
    const L=-460,R=460;
    // foundations
    box(0, dy+210, 520, 60, C.concreteDark,
      {top:shade(C.concreteDark,0.14),side:shade(C.concreteDark,-0.24),sideW:22,sideH:12,
       stroke:withAlpha(C.ink,0.4),lw:1.3,depth:0.12});
    // piers
    for (const x of [-160,160]){
      pier(x, dy+40+gap*1.5, dy+182, 44,{depth:0.12});
    }
    // girders
    box(0, dy+34+gap, 760, 26, C.steelMid,
      {top:shade(C.steelMid,0.2),side:shade(C.steelMid,-0.22),sideW:16,sideH:9,
       stroke:withAlpha(C.ink,0.4),lw:1.3,depth:0.12});
    // deck
    box(0, dy-gap*0.7, 860, 22, C.asphalt,
      {top:shade(C.asphalt,0.14),side:C.concreteDark,sideW:18,sideH:10,
       stroke:withAlpha(C.ink,0.4),lw:1.3,depth:0.12});
    // vehicles on the deck
    for (let i=0;i<3;i++){
      const x=-260+i*250;
      vehicle(i===1?'truck':'car', x, dy-gap*0.7-18, i===1?0.9:0.85,{depth:0.14,squash:0.3,t});
    }
    if (sep>0.15){
      const a=clamp((sep-0.15)/0.5);
      ctx.save(); ctx.globalAlpha=a;
      // exploded-view tick marks
      for (const [x,label1] of [[-430,'DECK'],[-430,'GIRDER'],[-430,'PIER'],[-430,'FOOTING']]) {}
      label('DECK',    -430, dy-gap*0.7-34, '#fff', 0.16, 14);
      label('GIRDERS', -430, dy+34+gap-34,  '#fff', 0.16, 14);
      label('PIERS',   -430, dy+108,        '#fff', 0.16, 14);
      label('FOOTINGS',-430, dy+186,        '#fff', 0.16, 14);
      // exploded-view leader lines from each label to its part
      for (const [yy] of [[dy-gap*0.7-34],[dy+34+gap-34],[dy+108],[dy+186]])
        circle(-352, yy, 3.2, C.paper, null, 0, 0.16);
      ctx.restore();
    }
  }
};

/* ================================= PART 2 - TEAMWORK FOOTBALL GAG ==== */
export const p2Teamwork = {
  part:'spread', profile:{min:1.8,target:2.6,max:5.0},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-10,zoom:1.2}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    // four girder "players" passing a ton-weight ball
    const cx=0, cy=330, R=150;
    const u=(t*0.55)%1;
    const ang=i=>-Math.PI/2 + i*TAU/4;
    const pos=i=>[cx+Math.cos(ang(i))*R*1.55, cy+Math.sin(ang(i))*R*0.62];
    for (let i=0;i<4;i++){
      const [x,y]=pos(i);
      // a blob character: girder torso
      roundRect(x, y, 74, 54, 11, C.steelMid, shade(C.steelDark,-0.05), 2.6, 0.35);
      circle(x, y-48, 23, '#f2d8bb', C.ink, 2.2, 0.36);
      circle(x-9,y-60,13, C.navyMid, null,0,0.37); circle(x+10,y-63,12,C.navyMid,null,0,0.37);
      circle(x+2,y-72,11,C.navyMid,null,0,0.37);
      circle(x-7,y-47,3.2,C.ink,null,0,0.38); circle(x+8,y-47,3.2,C.ink,null,0,0.38);
      line([[x-6,y-34],[x+6,y-34]], C.ink, 2.6, 0.38);
    }
    const seg=Math.floor(u*4), f=u*4-seg;
    const A=pos(seg%4),B=pos((seg+1)%4);
    const bx=mix(A[0],B[0],easeInOut(f)), by=mix(A[1],B[1],easeInOut(f))-Math.sin(f*Math.PI)*46;
    box(bx,by,62,44,C.steelDark,
      {top:shade(C.steelDark,0.22),side:shade(C.steelDark,-0.24),sideW:14,sideH:9,
       stroke:withAlpha(C.ink,0.45),lw:1.5,depth:0.42});
    text('1000t', bx, by+2, {size:16,color:'#fff',depth:0.43});
    label('SEVERAL THOUSAND TONS', 0, 180, '#fff', 0.4, 14);
  }
};

// playful scenes live in their own module and are re-exported here
export * from './extra.js';
