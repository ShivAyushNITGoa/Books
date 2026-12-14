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
const {hatch, stipple, grain: paperGrain} = D;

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
    const r = D.sc(46, depth);
    const seed = i*3.7;
    // a cloud is a cluster of lobes, not one ellipse: three rows of them
    const lobes = [];
    for (let k=0;k<7;k++){
      const u = (k-3)/3;
      lobes.push([px + u*r*1.9, py - Math.cos(u*1.5)*r*0.30 + Math.sin(seed+k)*r*0.10,
                  r*(0.44 + 0.30*Math.cos(u*1.6))]);
    }
    c.save(); c.globalAlpha = alpha;
    // shaded body
    c.fillStyle = '#dfe8f2';
    for (const [lx,ly,lr] of lobes){ c.beginPath(); c.ellipse(lx, ly+r*0.10, lr, lr*0.72, 0, 0, TAU); c.fill(); }
    // lit tops
    c.fillStyle = '#ffffff';
    for (const [lx,ly,lr] of lobes){ c.beginPath(); c.ellipse(lx, ly-r*0.06, lr*0.94, lr*0.62, 0, 0, TAU); c.fill(); }
    // warm rim on the sun side
    c.globalAlpha = alpha*0.5; c.fillStyle = '#fff3d8';
    for (const [lx,ly,lr] of lobes){ c.beginPath(); c.ellipse(lx-lr*0.22, ly-r*0.16, lr*0.62, lr*0.38, 0, 0, TAU); c.fill(); }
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
    sky('day'); clouds(120,-0.75,t,5,0.55);
    // high angle: river with the bridge as a thin ribbon + shadow
    const horizon=268;
    D.hills(258,30,5.4,C.hillFar,-0.78,80);
    water(horizon, t, {depth:-0.2, calm:1.2, h:760});
    // banks each side of the channel: a coastline, a sand lip and grass above it
    const coast = (sx)=>{
      const pts = [[sx*1400, horizon-8]];
      for (let i=0;i<=9;i++){
        const u=i/9;
        pts.push([sx*(1350-u*930), horizon-8 + Math.sin(u*4.2+1)*10 + u*u*250]);
      }
      pts.push([sx*420, 900], [sx*1400, 900]);
      return pts;
    };
    for (const sx of [-1,1]){
      poly(coast(sx), '#9cae84', null, 0, -0.16);
      // mown stripes and a shoreline lip, so the bank is land not a swatch
      for (let i=0;i<9;i++){
        const u=i/8, gx=sx*(1300-u*880), gyv=horizon+Math.sin(u*4.2+1)*10+u*u*240;
        line([[gx,gyv+26],[gx-sx*46,gyv+52]], withAlpha('#8a9d72',0.16), 7, -0.157);
      }
      for (let i=0;i<18;i++){
        const u=i/17, gx=sx*(1330-u*900), gyv=horizon+Math.sin(u*4.2+1)*10+u*u*250-4;
        line([[gx,gyv+4],[gx-sx*3,gyv+9]], withAlpha('#d8c9a4',0.75), 3.4, -0.156);
        if (i%3===0){
          const tr = 12+((i*7)%9);
          circle(gx-sx*18, gyv+22, tr, withAlpha('#6f8358',0.85), null, 0, -0.155);
          circle(gx-sx*18+tr*0.4, gyv+16, tr*0.66, withAlpha('#7d9463',0.85), null, 0, -0.154);
        }
      }
    }
    for (let i=0;i<16;i++){
      const yy = horizon+26+((i*61)%250);
      const xx = -700+((i*173+t*10)%1400);
      line([[xx,yy],[xx+70+((i*29)%50),yy+2]], withAlpha('#ffffff',0.10+((i%3)*0.03)), 2.2, -0.17);
    }
    // a barge working the channel, tiny, which is the whole point of the shot
    {
      const bxx = -240+((t*14)%480), byy = horizon+62;
      poly([[bxx-40,byy],[bxx-35,byy-12],[bxx+32,byy-12],[bxx+37,byy]], withAlpha('#41525f',0.92), null, 0, -0.15);
      for (let k=0;k<3;k++)
        poly([[bxx-24+k*18,byy-12],[bxx-24+k*18,byy-22],[bxx-12+k*18,byy-22],[bxx-12+k*18,byy-12]],
             withAlpha(k%2?'#cf6a56':'#3f7a8e',0.9), null, 0, -0.15);
      line([[bxx-64,byy+5],[bxx-38,byy+5]], withAlpha('#ffffff',0.4), 2, -0.15);
      line([[bxx+38,byy+4],[bxx+62,byy+4]], withAlpha('#ffffff',0.3), 2, -0.15);
    }
    // foreground water: a moored dinghy and ripples, so the bottom reads as river
    {
      const dx0 = -150, dy0 = 664;
      poly([[dx0-40,dy0],[dx0+40,dy0],[dx0+27,dy0+16],[dx0-29,dy0+16]],
           withAlpha('#e8eef4',0.92), withAlpha('#41525f',0.7), 2, 0.02);
      line([[dx0-22,dy0+6],[dx0+22,dy0+6]], withAlpha('#41525f',0.5), 2.2, 0.02);
      for (let k=0;k<3;k++)
        line([[dx0-54-k*12,dy0+22+k*7],[dx0+54+k*12,dy0+22+k*7]], withAlpha('#ffffff',0.16-k*0.04), 2, 0.02);
      line([[dx0+4,dy0],[dx0+4,dy0-24]], withAlpha('#8a6740',0.9), 2.6, 0.02);
      // a couple of white sails further up the channel
      for (const [sx0,sy0,sc] of [[240,572,1],[330,596,0.8]]){
        const wob = Math.sin(t*0.8+sy0)*3;
        poly([[sx0-16*sc+wob,sy0],[sx0+16*sc+wob,sy0],[sx0+11*sc+wob,sy0+7*sc],[sx0-12*sc+wob,sy0+7*sc]],
             withAlpha('#ffffff',0.9), null, 0, 0.01);
        line([[sx0+wob,sy0-2],[sx0+wob,sy0-28*sc]], withAlpha('#e8eef4',0.9), 2, 0.01);
        poly([[sx0+wob,sy0-6],[sx0+wob,sy0-26*sc],[sx0+13*sc+wob,sy0-7]], withAlpha('#ffffff',0.85), null, 0, 0.012);
      }
    }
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
    // the viewer's own shadow on the deck, with a ring and a pin so it reads
    groundShadow(150, yR+18, 46, 17, 0.42, 0.05);
    for (let k=0;k<2;k++)
      line([[150-52-k*10, yR+20],[150+52+k*10, yR+20]], withAlpha(C.tension,0.55-k*0.2), 2.6, 0.06);
    line([[150, yR-4],[150, yR-58]], C.tension, 3.4, 0.06);
    circle(150, yR-64, 9, C.tension, null, 0, 0.06);
    label('YOU ARE HERE', 150, yR+82, '#fff', 0.06, 14);
    // ...and a scale bar, so the ribbon has a length
    D.textScreen('2.4 km', D.WIDTH/2, 92, {size:20, color:withAlpha(C.ink,0.55), align:'center'});
    {
      const P1 = D.ctx(); P1.save(); P1.strokeStyle=withAlpha(C.ink,0.4); P1.lineWidth=2;
      P1.beginPath();
      P1.moveTo(D.WIDTH/2-170, 108); P1.lineTo(D.WIDTH/2+170, 108);
      P1.moveTo(D.WIDTH/2-170, 100); P1.lineTo(D.WIDTH/2-170, 116);
      P1.moveTo(D.WIDTH/2+170, 100); P1.lineTo(D.WIDTH/2+170, 116);
      P1.stroke(); P1.restore();
    }
  }
};

/* ================================================= PART 1 - SYSTEM ==== */
export const p1System = {
  part:'system', profile:{min:2.4,target:3.6,max:7.0},
  framings:[
    {x:0,y:30,zoom:0.98},{x:-90,y:20,zoom:1.12},{x:80,y:-6,zoom:1.06},{x:0,y:40,zoom:1.2},
  ],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    const dy=356, L=-520, R=520;
    const groundY = dy+186;

    // ---- ground in section: topsoil, subsoil, rock, with hatching and a water table
    const soilTop = groundY;
    poly([[L-140,soilTop],[R+140,soilTop],[R+140,soilTop+150],[L-140,soilTop+150]],
         '#cdbba0', null, 0, 0.13);
    for (const [y0,h,c] of [[soilTop,34,'#c3ae92'],[soilTop+34,44,'#b7a284'],[soilTop+78,72,'#a3907a']]){
      poly([[L-140,y0],[R+140,y0],[R+140,y0+h],[L-140,y0+h]], c, null, 0, 0.135);
    }
    // strata lines + aggregate specks, so the ground is a material
    for (let i=0;i<5;i++){
      const y = soilTop+6+i*32;
      line([[L-140,y],[R+140,y-4]], withAlpha(C.ink,0.10), 1.3, 0.14);
    }
    for (let i=0;i<26;i++){
      const x = L-120+((i*97)%1200), y = soilTop+18+((i*53)%120);
      circle(x, y, 1.6+((i*7)%3), withAlpha(C.ink,0.16), null, 0, 0.145);
    }
    // water table
    line([[L-140,soilTop+52],[R+140,soilTop+52]], withAlpha('#5b93b8',0.45), 2.4, 0.146);
    D.text('WATER TABLE', R-60, soilTop+66, {size:11, color:withAlpha('#3c6c8c',0.85), depth:0.146, align:'right'});

    // ---- abutments at each end, sunk into the ground
    for (const x of [L-14, R+14]){
      box(x, dy+96, 84, 210, C.concrete,
        {top:shade(C.concrete,0.16), side:shade(C.concreteDark,-0.12), sideW:18, sideH:11,
         stroke:withAlpha(C.ink,0.42), lw:1.6, depth:0.14});
      hatch([[x-40,dy-6],[x+40,dy-6],[x+40,dy+196],[x-40,dy+196]],
            {gap:16, depth:0.15, alpha:0.11, lw:1.0});
      // wing wall, to the outside
      const sgn = x<0?-1:1;
      poly([[x+sgn*42,dy-6],[x+sgn*150,dy+26],[x+sgn*150,dy+96],[x+sgn*42,dy+96]],
           shade(C.concreteMid,-0.04), withAlpha(C.ink,0.35), 1.3, 0.13);
    }

    // ---- piers on pile caps, with visible piles going into the ground
    for (const x of [-180, 180]){
      // pile cap
      box(x, groundY+22, 130, 44, C.concreteDark,
        {top:shade(C.concreteMid,0.06), side:shade(C.concreteDark,-0.24), sideW:16, sideH:9,
         stroke:withAlpha(C.ink,0.45), lw:1.5, depth:0.15});
      // piles
      for (const px of [-44, 0, 44]){
        box(x+px, groundY+96, 22, 116, shade(C.concreteDark,-0.10),
          {stroke:withAlpha(C.ink,0.4), lw:1.2, depth:0.16});
        line([[x+px-8, groundY+140],[x+px+8, groundY+140]], withAlpha(C.ink,0.22), 1.6, 0.165);
      }
      // pier shaft
      poly([[x-30,dy+22],[x+30,dy+22],[x+44,groundY+2],[x-44,groundY+2]],
           C.concreteMid, withAlpha(C.ink,0.42), 1.6, 0.15);
      poly([[x+8,dy+22],[x+30,dy+22],[x+44,groundY+2],[x+14,groundY+2]],
           shade(C.concreteMid,-0.12), null, 0, 0.152);
      // bearings
      box(x, dy+14, 74, 16, C.steelDark,
        {top:shade(C.steelLight,0.1), side:shade(C.steelDark,-0.2), sideW:8, sideH:5,
         stroke:withAlpha(C.ink,0.42), lw:1.3, depth:0.17});
    }

    // ---- deck, girders, parapet, road markings
    deck(L,R,dy,{depth:0.15, thick:18});
    girder(L+20, R-20, dy+30, {depth:0.15, d:18});
    // girder web stiffeners
    for (let x=L+40;x<=R-40;x+=48)
      line([[x, dy+22],[x, dy+40]], withAlpha(C.ink,0.20), 1.4, 0.155);
    // road surface with centre line and kerbs
    const roadY = dy-11;
    for (let x=L+10;x<R-10;x+=46){
      if (Math.abs(x) < 26) continue;                 // leave the expansion joint clear
      line([[x, roadY],[x+26, roadY]], withAlpha('#f0ede4',0.85), 2.6, 0.158);
    }
    for (const sgn of [-1,1]) line([[sgn*L, dy-18],[sgn*R, dy-18]], C.concreteLight||C.concrete, 2.4, 0.157);

    // ---- expansion joint at midspan: two finger plates and a gap
    const jg = 7 + 3*Math.sin(t*1.1);
    for (const sgn of [-1,1]){
      box(sgn*(jg+13), dy+2, 26, 20, C.steelLight,
        {top:shade(C.steelLight,0.16), side:shade(C.steelDark,-0.12), sideW:6, sideH:4,
         stroke:withAlpha(C.ink,0.4), lw:1.2, depth:0.19});
      for (let k=0;k<3;k++) line([[sgn*(jg+20), dy-4+k*6],[sgn*(jg+6), dy-4+k*6]], withAlpha(C.ink,0.3), 1.2, 0.191);
    }
    box(0, dy+6, jg*2, 16, '#20242a', {depth:0.18});

    // ---- load path: pulses running deck -> girder -> bearing -> pier -> pile
    const flow = (t*0.55)%1;
    for (const x of [-180, 180]){
      const path=[[x,dy-14],[x,dy+34],[x,dy+42],[x,groundY],[x,groundY+150]];
      for (let i=0;i<3;i++){
        const u=((flow + i/3)%1);
        const seg = Math.min(path.length-2, Math.floor(u*(path.length-1)));
        const f = u*(path.length-1) - seg;
        const p0=path[seg], p1=path[seg+1];
        const px = mix(p0[0],p1[0],f), py = mix(p0[1],p1[1],f);
        circle(px, py, 7+2*Math.sin(u*6), withAlpha(C.amber, 0.85*(1-u)), null, 0, 0.2);
      }
    }
    // ---- traffic: one truck and two cars, so the load has a source
    for (let i=0;i<3;i++){
      const x = -420 + ((t*95 + i*300) % 840);
      vehicle(i===1?'truck':'car', x, dy-30, i===1?1.0:0.86, {depth:0.19, squash:0.16, t});
    }

    // ---- labels, with leader lines, revealed progressively
    const la=easeOut(clamp((shot.p-0.08)/0.32));
    if (la>0.02){
      ctx.save(); ctx.globalAlpha=la;
      const L1=(txt,wx,wy,tx,ty)=> { line([[wx,wy],[tx,ty]], withAlpha(C.ink,0.45), 1.4, 0.3);
                                     label(txt, tx, ty-16, '#fff', 0.31, 14); };
      L1('DECK',      -300, roadY-2,  -300, 150);
      L1('GIRDER',     160, dy+30,     340, 196);
      L1('BEARING',    180, dy+14,     420, 150);
      L1('PIER',      -180, dy+120,   -398, 232);
      L1('PILE CAP',   180, groundY+22, 430, groundY+8);
      L1('ABUTMENT', L-14, dy+120,  L+96, 300);
      label('EXPANSION JOINT', 0, dy+104, '#fff', 0.31, 13);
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
    // a table under the ring, with a cloth edge and a scattering of packing tape
    poly([[-620,560],[620,560],[620,600],[-620,600]], withAlpha('#d8cbb4',0.8), null, 0, 0.09);
    line([[-620,560],[620,560]], withAlpha(C.ink,0.22), 2.4, 0.095);
    for (let i=0;i<16;i++){
      const x=-560+((i*83)%1120);
      line([[x,566],[x+18+((i*3)%10),562]], withAlpha('#a89477',0.5), 2, 0.09);
    }
    // a motion tick beside each hand, so the ring reads as one mechanism
    for (let i=0;i<4;i++){
      const a=-Math.PI/2 + i*TAU/4;
      const hx=Math.cos(a)*170*1.45, hy=330+Math.sin(a)*170*0.62;
      const tx=-Math.sin(a), ty=Math.cos(a);
      for (const k of [-14,0,14]){
        const ox=hx+tx*k, oy=hy+ty*k*0.62;
        line([[ox+Math.cos(a)*66, oy+Math.sin(a)*40],
              [ox+Math.cos(a)*94, oy+Math.sin(a)*56]], withAlpha(C.ink,0.16), 2.2, 0.33);
      }
    }
    // the circuit the load travels round: a dotted ring with arrows, so the
    // four hands read as one mechanism rather than four floating fists
    {
      const cx0=0, cy0=330;
      for (let k=0;k<72;k++){
        const a0=k/72*TAU, a1=(k+0.55)/72*TAU;
        if (k%2) continue;
        line([[cx0+Math.cos(a0)*247, cy0+Math.sin(a0)*106],
              [cx0+Math.cos(a1)*247, cy0+Math.sin(a1)*106]],
             withAlpha(C.ink,0.16), 2.4, 0.05);
      }
      for (let i=0;i<4;i++){
        const a0=-Math.PI/2 + i*TAU/4 + 0.30;
        const ax=cx0+Math.cos(a0)*247, ay=cy0+Math.sin(a0)*106;
        const dir=a0+Math.PI/2;
        for (const t2 of [-0.16,0.16])
          line([[ax, ay],[ax+Math.cos(dir+t2)*17, ay+Math.sin(dir+t2)*17]],
               withAlpha(C.ink,0.30), 3, 0.052);
      }
    }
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
    label('YOUR CAR', px, py-58, '#fff', 0.46, 12);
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
      D.textScreen('DO NOT DROP', D.WIDTH/2, 654, {size:30, color:C.tension, align:'center'});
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
    label('ONE STICK', -186, ground-64, '#fff', 0.2, 13);
    line([[-186, ground-50],[-96, ground+16]], withAlpha(C.ink,0.32), 1.6, 0.2);
    if (shot.p < 0.52){
      // rides with the box while it falls, then yields to CRACK!
      const lx = -206, ly = Math.max(120, boxY-112);
      label('ONE BOX', lx, ly, '#fff', 0.2, 13);
      line([[lx+46, ly+10],[boxX-44, boxY-38]], withAlpha(C.ink,0.30), 1.6, 0.2);
    }
    // CRACK
    if (breaking && shot.p<0.78){
      const a=clamp(1-(shot.p-0.55)/0.23);
      ctx.save(); ctx.globalAlpha=a; ctx.translate(D.WIDTH/2-96, 356);
      ctx.font='bold 72px FilmBold'; ctx.fillStyle=C.tension; ctx.textAlign='center';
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
        circle(Math.cos(ang)*rr*1.2, 356+Math.sin(ang)*rr*0.8, 5-i*0.4, '#b98b57',null,0,0.4);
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
    // ---- ground in section, so the supports stand on something
    poly([[-700,ground],[-700,ground+150],[700,ground+150],[700,ground]],
         '#cdbba0', null, 0, 0.05);
    for (const [y0,h,c] of [[ground,32,'#c3ae92'],[ground+32,50,'#b7a284'],[ground+82,68,'#a3907a']])
      poly([[-700,y0],[700,y0],[700,y0+h],[-700,y0+h]], c, null, 0, 0.06);
    for (let i=0;i<22;i++){
      const x=-680+((i*97)%1360), y=ground+14+((i*53)%118);
      circle(x, y, 1.6+((i*7)%3), withAlpha(C.ink,0.16), null, 0, 0.07);
    }
    // grass tufts on the surface line
    for (let i=0;i<46;i++){
      const x=-690+((i*61)%1380);
      line([[x,ground],[x+3,ground-9-((i*17)%7)]], withAlpha(C.hillDark,0.35), 1.7, 0.08);
    }
    // ---- three supports + a continuous beam, each on its own footing
    const xs=[-260,0,260];
    xs.forEach((x,i)=>{
      const top=ground-120+Math.sin(i*1.7)*8;
      box(x, (top+ground)/2, 22, ground-top, C.concreteMid,
        {top:shade(C.concreteMid,0.15),side:shade(C.concreteMid,-0.2),sideW:12,sideH:7,
         stroke:withAlpha(C.ink,0.35),lw:1.2,depth:0.15});
      // footing pad, sunk into the ground
      box(x, ground+16, 96, 34, C.concreteDark,
        {top:shade(C.concreteMid,0.06), side:shade(C.concreteDark,-0.24), sideW:12, sideH:7,
         stroke:withAlpha(C.ink,0.4), lw:1.3, depth:0.14});
      for (let k=0;k<3;k++) line([[x-34+k*34, ground+4],[x-34+k*34, ground+30]], withAlpha(C.ink,0.16), 1.2, 0.145);
      groundShadow(x, ground+36, 60, 12, 0.18, 0.15);
    });
    const beamY = ground-128;
    box(0, beamY, 700, 26, C.steelMid,
      {top:shade(C.steelMid,0.2),side:shade(C.steelMid,-0.22),sideW:16,sideH:9,
       stroke:withAlpha(C.ink,0.4),lw:1.3,depth:0.2});
    // web stiffeners and a plank deck on top, so it reads as built, not drawn
    for (let x=-330;x<=330;x+=44) line([[x, beamY-12],[x, beamY+12]], withAlpha(C.ink,0.18), 1.3, 0.21);
    for (let x=-340;x<=340;x+=40)
      box(x, beamY-20, 38, 10, '#c9a06a',
        {top:'#d8b07a', side:'#a8834f', sideW:5, sideH:3, stroke:withAlpha(C.ink,0.28), lw:1.0, depth:0.22});
    // load spread: each block's weight fans out into the two nearest supports,
    // which is the whole idea of the shot
    const spread = clamp((shot.p-0.15)/0.4);
    if (spread>0){
      ctx.save(); ctx.globalAlpha = easeOut(spread);
      for (let i=0;i<3;i++){
        const x = xs[i];
        const targets = [xs[Math.max(0,i-1)], xs[Math.min(2,i+1)]];
        for (const tx of targets){
          const midX = (x+tx)/2, midY = beamY+52;
          ctx.save();
          ctx.strokeStyle = withAlpha(C.amberDeep, 0.55); ctx.lineWidth = 3.4;
          ctx.beginPath();
          for (let k=0;k<=18;k++){
            const u=k/18;
            const px = mix(x, tx, u), py = beamY+8 + Math.sin(u*Math.PI)*44;
            k?ctx.lineTo(...D.p(px,py,0.24)):ctx.moveTo(...D.p(px,py,0.24));
          }
          ctx.stroke(); ctx.restore();
        }
        arrow(x, beamY-96, 0, 58, C.amberDeep, 4.5, 0.25);
      }
      // reaction arrows pushing back up under each support
      for (const x of xs) arrow(x, beamY+96, 0, -34, withAlpha(C.compression,0.8), 4, 0.23);
      ctx.restore();
    }
    // weight blocks on top, strapped and labelled
    for (let i=0;i<3;i++){
      const x=xs[i];
      box(x, beamY-120, 96, 40, C.amber,
        {top:shade(C.amber,0.24),side:shade(C.amber,-0.2),sideW:12,sideH:8,
         stroke:shade(C.amber,-0.35),lw:1.4,depth:0.3});
      line([[x-18, beamY-142],[x-18, beamY-100]], withAlpha('#5c4630',0.5), 3, 0.31);
      line([[x+18, beamY-142],[x+18, beamY-100]], withAlpha('#5c4630',0.5), 3, 0.31);
      D.text('8 t', x, beamY-120, {size:15, color:'#4a3620', depth:0.32});
    }
    // a scale ruler on the right edge, for scale
    line([[420,beamY-190],[420,ground+120]], withAlpha(C.ink,0.35), 2, 0.1);
    for (let i=0;i<=6;i++){
      const y = beamY-190+i*((ground+310-beamY)/6);
      line([[420,y],[436,y]], withAlpha(C.ink,0.35), 1.8, 0.1);
    }
    D.text('10 m', 470, beamY-190, {size:12, color:withAlpha(C.ink,0.5), depth:0.1});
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
    // a side elevation, so the spring has a place in the world
    const gY = 596;
    D.hills ? null : null;
    poly([[-760,gY],[-760,gY-26],[760,gY-26],[760,gY]], withAlpha('#cdbba0',0.55), null, 0, -0.2);
    for (let i=0;i<40;i++){
      const x = -740+((i*97)%1480);
      line([[x,gY-26],[x+8,gY-38-((i*29)%12)]], withAlpha(C.hillDark,0.25), 1.8, -0.2);
    }
    // a column with a load on it, upper left: compression in the wild
    {
      const cxp=-430;
      box(cxp, gY-140, 66, 230, C.concreteMid,
        {top:shade(C.concrete,0.1), side:shade(C.concreteDark,-0.1), sideW:14, sideH:9,
         stroke:withAlpha(C.ink,0.42), lw:1.5, depth:0.05});
      hatch([[cxp-30,gY-250],[cxp+30,gY-250],[cxp+30,gY-30],[cxp-30,gY-30]],
            {gap:20, depth:0.06, alpha:0.12, lw:1.0});
      box(cxp, gY-292, 130, 56, C.steelDark,
        {top:shade(C.steelLight,0.1), side:shade(C.steelDark,-0.24), sideW:14, sideH:9,
         stroke:withAlpha(C.ink,0.42), lw:1.4, depth:0.06});
      arrow(cxp, gY-320, 0, 24, C.tension, 5, 0.07);
      label('COLUMN', cxp, gY-380, '#fff', 0.2, 12);
      // the load squeezing the column from both sides
      for (let k=0;k<3;k++){
        const yy = gY-150+k*46;
        arrow(cxp-96, yy, 46, 0, withAlpha(C.compression,0.9), 4.5, 0.16);
        arrow(cxp+96, yy, -46, 0, withAlpha(C.compression,0.9), 4.5, 0.16);
      }
    }
    // a fistful of arrows and a callout: the same story, smaller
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
    // coil stress lines and a section of the wire
    for (let i=0;i<coils;i++){
      const u=(i+0.5)/coils, x=-halfW+2*halfW*u;
      line([[x, cy-34],[x, cy+34]], withAlpha(C.tension,0.18+0.12*Math.sin(t*3+i)), 2, 0.22);
    }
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
    const cy=300;
    // a suspension hanger in place, on the right: tension doing its actual job
    {
      const hx=330;
      // cable profile: a shallow catenary over this stretch of span
      const cableY = (x)=> 96 + Math.cos((x-hx)/170*1.15)*28;
      ctx.save();
      ctx.strokeStyle=withAlpha(C.ink,0.6); ctx.lineWidth=4.5; ctx.lineCap='round';
      ctx.beginPath();
      for (let i=0;i<=30;i++){
        const x=hx-168+336*i/30;
        i?ctx.lineTo(...D.p(x,cableY(x),0.05)):ctx.moveTo(...D.p(x,cableY(x),0.05));
      }
      ctx.stroke();
      // two towers: a head above the cable and legs that run down past the deck
      for (const sgn of [-1,1]){
        const tx=hx+sgn*172;
        box(tx, 150, 18, 120, C.concreteMid,
          {top:shade(C.concrete,0.14), side:shade(C.concreteDark,-0.12), sideW:8, sideH:5,
           stroke:withAlpha(C.ink,0.4), lw:1.3, depth:0.04});
        for (const ls of [-1,1]){
          box(tx+ls*15, 340, 13, 240, C.concrete,
            {top:shade(C.concrete,0.10), side:shade(C.concreteDark,-0.18), sideW:6, sideH:4,
             stroke:withAlpha(C.ink,0.35), lw:1.1, depth:0.03});
        }
        // cross-braces between the legs, so it reads as a frame not a bundle of sticks
        for (const by of [268, 330, 396])
          line([[tx-22,by],[tx+22,by]], withAlpha(C.concreteDark,-0.1), 4, 0.032);
        // a footing pad at the bottom
        box(tx, 466, 62, 12, C.concreteDark,
          {top:shade(C.concrete,0.06), side:shade(C.concreteDark,-0.24), sideW:8, sideH:5,
           stroke:withAlpha(C.ink,0.35), lw:1.2, depth:0.028});
      }
      ctx.restore();
      // hangers, each stretched a little
      for (let k=0;k<6;k++){
        const x = hx-100+k*40;
        line([[x,cableY(x)],[x,cy+96]], withAlpha(C.steelLight,0.95), 2.6, 0.12);
        // a collar where the hanger grips the cable
        circle(x, cableY(x), 3.4, C.steelDark, null, 0, 0.125);
      }
      // deck under it
      box(hx, cy+100, 300, 16, C.asphalt,
        {top:'#5f656d', side:C.asphaltDark, sideW:12, sideH:8, stroke:withAlpha(C.ink,0.4), lw:1.4, depth:0.14});
      // a load hanging from the deck
      box(hx, cy+150, 90, 54, C.amberDeep,
        {top:shade(C.amber,0.2), side:shade(C.amberDeep,-0.22), sideW:12, sideH:8,
         stroke:shade(C.amberDeep,-0.4), lw:1.4, depth:0.16});
      D.text('LOAD', hx, cy+150, {size:15, color:'#fff', depth:0.17});
      label('SUSPENDER IN TENSION', hx, cy+256, '#fff', 0.2, 12);
      // the tension arrows on this hanger set
      for (let k=1;k<5;k++){
        const x = hx-100+k*40 + 20;
        arrow(x, cy+40, 0, -26, withAlpha(C.tension,0.55), 3, 0.18);
      }
    }
    const stretch = 0.5+0.5*Math.sin(t*2.0+1);
    const halfW = mix(140, 215, stretch);
    // rubber band
    ctx.save();
    ctx.strokeStyle=C.tension; ctx.lineWidth=5; ctx.setLineDash([]);
    ctx.beginPath();
    for(let i=0;i<=30;i++){
      const u=i/30, x=-300+(-halfW+2*halfW*u)*0.55;
      const y=cy + Math.sin(u*Math.PI*6)*10*(1.4-stretch*0.8);
      i?ctx.lineTo(...D.p(x,y,0.2)):ctx.moveTo(...D.p(x,y,0.2));
    }
    ctx.stroke(); ctx.restore();
    // rings at the ends
    for (const s of [-1,1]) circle(-300+s*halfW*0.55, cy, 15, '#fff', C.tension, 3.5, 0.25);
    hand(-300-halfW*0.55-96, cy+4, 1.0,{depth:0.35, rot:0.0, flip:1});
    hand(-300+halfW*0.55+96, cy+4, 1.0,{depth:0.35, rot:0.0, flip:-1});
    // outward arrows grow with stretch
    arrow(-300-halfW*0.55-34, cy, -40*stretch-10, 0, C.tension, 5, 0.3);
    arrow(-300+halfW*0.55+34, cy,  40*stretch+10, 0, C.tension, 5, 0.3);
    label('TENSION', -300, cy-104, '#fff', 0.3, 15);
    // a stretched member with necking
    ctx.save(); ctx.globalAlpha=clamp((shot.p-0.42)/0.28);
    const y2=520;
    // a bar necking down as it is pulled
    // one member, necking in the middle as it is pulled: a single silhouette
    {
      // a bar of constant section that necks over a short gauge length
      const half = mix(15, 8, stretch), w = 210, x0 = -210;
      const gauge = 46;
      poly([[x0-w,y2-17],[x0-gauge-90,y2-17],[x0-gauge,y2-half],[x0+gauge,y2-half],
            [x0+gauge+90,y2-17],[x0+w,y2-17],
            [x0+w,y2+17],[x0+gauge+90,y2+17],[x0+gauge,y2+half],[x0-gauge,y2+half],
            [x0-gauge-90,y2+17],[x0-w,y2+17]],
           C.steelLight, shade(C.steelDark,-0.08), 2.2, 0.30);
      line([[x0-w+12,y2-11],[x0+gauge+80,y2-11]], withAlpha('#ffffff',0.5), 2.4, 0.31);
      line([[x0-gauge-80,y2+11],[x0+w-12,y2+11]], withAlpha(C.ink,0.14), 2.2, 0.31);
      for (let k=0;k<5;k++){
        const x=x0-180+k*90;
        if (Math.abs(x-x0) < gauge+30) continue;
        circle(x, y2, 3.4, withAlpha(C.ink,0.28), null, 0, 0.315);
      }
      // measurement ticks either side of the neck
      for (const sgn of [-1,1])
        line([[x0+sgn*(gauge+4), y2-half-10],[x0+sgn*(gauge+4), y2+half+10]],
             withAlpha(C.tension,0.75), 2.2, 0.32);
      // grips at each end: this is a test specimen, not a floating bar
      for (const sgn of [-1,1]){
        const gx = sgn*(Math.abs(x0)+w+34)-sgn*0-0;
        const gxx = x0+sgn*(w+34);
        box(gxx, y2, 54, 52, C.steelDark,
          {top:shade(C.steelLight,-0.05), side:shade(C.steelDark,-0.3), sideW:10, sideH:6,
           stroke:withAlpha(C.ink,0.45), lw:1.4, depth:0.295});
        for (let k=0;k<3;k++)
          line([[gxx-20, y2-14+k*14],[gxx+20, y2-14+k*14]], withAlpha('#ffffff',0.22), 2, 0.296);
        arrow(gxx+sgn*80, y2-38, sgn*52, 0, withAlpha(C.tension,0.85), 4.5, 0.298);
      }
      label('GAUGE LENGTH', x0, y2+52, '#fff', 0.33, 11);
      line([[x0-gauge, y2+40],[x0+gauge, y2+40]], withAlpha(C.ink,0.35), 1.6, 0.325);
    }
    label('NECKING', -210, y2-52, '#fff', 0.4, 12);
    ctx.restore();
  }
};

/* ==================================== PART 3 - CONCRETE + STEEL ======= */
export const p3ConcreteSteel = {
  part:'forces', profile:{min:2.2,target:3.2,max:6.0},
  framings:[{x:0,y:-6,zoom:1.02},{x:0,y:-6,zoom:1.18},{x:40,y:0,zoom:1.08}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#c46a4a'});
    const dy=392, L=-430, R=430;          // fitted to frame: hands stay visible
    const topY=dy-74, botY=dy+74;          // a deep member, so the section reads
    const sag = Math.sin(t*1.5)*3.0;

    // ---- supports
    for (const x of [L+58, R-58]){
      poly([[x-26,dy+82],[x+26,dy+82],[x+50,dy+140],[x-50,dy+140]],
           C.concreteDark, withAlpha(C.ink,0.45), 1.5, 0.1);
      hatch([[x-24,dy+86],[x+24,dy+86],[x+48,dy+136],[x-48,dy+136]],
            {gap:9, depth:0.11, alpha:0.18, lw:0.9});
      D.groundShadow(x, dy+146, 60, 11, 0.16, 0.1);
    }

    // ---- the member. Two tones so it reads as a solid block, not glass.
    poly([[L,topY],[R,topY],[R,botY+sag],[L,botY-sag]],
         shade(C.concreteMid, -0.02), withAlpha(C.ink,0.5), 2, 0.15);
    poly([[L,topY],[R,topY],[R,topY+22],[L,topY+22]],
         shade(C.concrete, 0.04), null, 0, 0.152);
    poly([[L,botY-sag-16],[R,botY+sag-16],[R,botY+sag],[L,botY-sag]],
         shade(C.concreteDark, -0.04), null, 0, 0.152);
    // compression zone at the top fibre, tension zone at the soffit
    poly([[L,topY],[R,topY],[R,topY+26],[L,topY+26]],
         withAlpha(C.compression, 0.30), null, 0, 0.16);
    poly([[L,botY-sag-22],[R,botY+sag-22],[R,botY+sag],[L,botY-sag]],
         withAlpha(C.tension, 0.24), null, 0, 0.16);
    // aggregate, formwork joints, and a chipped corner or two
    for (let i=0;i<5;i++)
      stipple(L+90+i*180, dy, 150, 110, {n:34, depth:0.17, seed:i*5, size:3.2, alpha:0.17});
    for (let i=1;i<8;i++){
      const x = L+(R-L)*i/8;
      line([[x, topY+2],[x, botY-2]], withAlpha(C.ink,0.12), 1.5, 0.17);
    }
    for (let i=0;i<7;i++){
      const x = L-10+i*14;
      poly([[x,botY-sag+4],[x+9,botY-sag+12],[x+2,botY-sag+18]], withAlpha(C.concreteDark,0.5), null, 0, 0.175);
    }

    // ---- reinforcement: two rows of bars with stirrups and tie wire
    for (const yy of [botY-30, botY-16]){
      const pts=[];
      for (let i=0;i<=16;i++){ const u=i/16; pts.push([L+ (R-L)*u, yy + Math.sin(u*Math.PI)*sag]); }
      line(pts, '#c0392b', 5, 0.19);
      for (let k=0;k<8;k++){
        const u=(k+0.5)/8;
        circle(L+(R-L)*u, yy+Math.sin(u*Math.PI)*sag, 5.2, '#8e2f24', withAlpha('#5c1f17',0.8), 1, 0.20);
        circle(L+(R-L)*u-1.4, yy+Math.sin(u*Math.PI)*sag-1.4, 1.6, withAlpha('#ffffff',0.4), null, 0, 0.205);
      }
    }
    for (let k=0;k<8;k++){
      const u=(k+0.08)/8, x=L+(R-L)*u;
      line([[x, topY+6],[x, botY-6]], withAlpha('#8e2f24',0.42), 2.6, 0.185);
      line([[x-14, topY+6],[x+14, topY+6]], withAlpha('#8e2f24',0.3), 2, 0.185);
    }
    // end-on rebar, so the cage reads as three-dimensional
    circle(L+22, topY+44, 7.5, '#b8553f', withAlpha(C.ink,0.55), 1.3, 0.215);
    circle(L+22, botY-26, 7.5, '#b8553f', withAlpha(C.ink,0.55), 1.3, 0.215);
    line([[L+22, botY-26],[L+120, botY-52]], withAlpha(C.ink,0.45), 1.4, 0.214);
    label('REBAR · 16 mm BARS', L+236, botY-58, '#fff', 0.3, 12);
    // cover and bar spacing, so the section reads as a drawing
    line([[R-64, botY+4],[R-64, botY+30]], withAlpha(C.ink,0.35), 1.4, 0.214);
    line([[R-80, botY+30],[R-48, botY+30]], withAlpha(C.ink,0.35), 1.4, 0.214);
    D.text('40 mm COVER', R-64, botY+44, {size:10.5, color:withAlpha(C.ink,0.6), depth:0.214});

    // ---- the load: a block bearing down on the top fibre
    const load = easeOut(clamp((shot.p-0.06)/0.26));
    if (load>0){
      const drop = (1-load)*120;
      box(0, topY-96+drop, 150, 62, C.steelDark,
        {top:shade(C.steelLight,0.09), side:shade(C.steelDark,-0.26), sideW:16, sideH:10,
         stroke:withAlpha(C.ink,0.45), lw:1.6, depth:0.32});
      D.text('LOAD', 0, topY-96+drop, {size:20, color:'#fff', depth:0.34});
      for (let k=0;k<3;k++){
        const lx = -46+k*46;
        arrow(lx, topY-52+drop, 0, 34*(0.6+0.4*Math.sin(t*3+k)), withAlpha(C.tension,0.9), 5, 0.33);
      }
    }

    // a hairline crack at midspan where the soffit is working hardest
    {
      const cu = clamp((shot.p-0.55)/0.35);
      if (cu>0){
        ctx.save(); ctx.globalAlpha = cu;
        line([[0, botY-6],[4, botY+16],[0, botY+34]], withAlpha(C.tension,0.85), 2.6, 0.3);
        line([[0, botY+18],[-9, botY+30]], withAlpha(C.tension,0.7), 1.8, 0.3);
        line([[2, botY+24],[11, botY+38]], withAlpha(C.tension,0.7), 1.8, 0.3);
        ctx.restore();
      }
    }
    // ---- force arrows
    const u2 = clamp((shot.p-0.10)/0.30);
    if (u2>0){
      ctx.save(); ctx.globalAlpha = easeOut(u2);
      for (let k=0;k<3;k++){
        const u = 0.28 + k*0.22, x = L+(R-L)*u;
        const len = 30 + 22*Math.sin(t*2+k);
        arrow(x-len, topY+13,  len, 0, withAlpha(C.compression,0.95), 6, 0.4);
        arrow(x+len, topY+13, -len, 0, withAlpha(C.compression,0.95), 6, 0.4);
        arrow(x-60,  botY+34, -len, 0, withAlpha(C.tension,0.95), 6, 0.4);
        arrow(x+60,  botY+34,  len, 0, withAlpha(C.tension,0.95), 6, 0.4);
      }
      label('CONCRETE · COMPRESSION', -230, topY-52, '#fff', 0.45, 14);
      label('STEEL BARS · TENSION',    210, botY+86, '#fff', 0.45, 14);
      ctx.restore();
    } else {
      // early in the shot the material is just standing there, unloaded
      label('LOAD NOT APPLIED YET', 0, topY-52, '#fff', 0.3, 13);
    }

    // ---- the two hands, squeezing from each end
    const squeeze = 0.5+0.5*Math.sin(t*2.2);
    hand(L-30-squeeze*10, dy+2, 1.0, {depth:0.42, rot:Math.PI/2, tone:'#efd0ae', sleeve:C.navy});
    hand(R+30+squeeze*10, dy+2, 1.0, {depth:0.42, rot:-Math.PI/2, flip:-1, tone:'#e0b992', sleeve:C.navyMid});
    for (let k=0;k<4;k++){
      line([[L+6, dy-22+k*14],[L+22+squeeze*7, dy-22+k*14]], withAlpha(C.ink,0.26), 2.2, 0.41);
      line([[R-6, dy-22+k*14],[R-22-squeeze*7, dy-22+k*14]], withAlpha(C.ink,0.26), 2.2, 0.41);
    }
  }
};

/* ============================================== PART 4 - TRIANGLES ==== */
export const p4Triangles = {
  part:'truss', profile:{min:2.0,target:3.0,max:6.5},
  framings:[{x:0,y:0,zoom:1.0},{x:-120,y:-20,zoom:1.15},{x:100,y:20,zoom:1.05},{x:0,y:-50,zoom:1.25}],
  draw(ctx,t,shot){
    sky(); clouds(150,-0.7,t,5,0.6);
    // a river gorge: far ridge, water, near bank. The truss spans the water.
    D.hills(392,54,5.1,C.hillFar,-0.72,80);
    D.hills(424,38,9.3,C.hillMid,-0.55,70);
    water(470,t,{depth:0.3,calm:0.55,h:900});
    terrain(596,{depth:0.62});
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
        const isWeb = Math.abs(m.a[1]-m.b[1])>8;
        if (isWeb){
          // "some members experience tension, others compression" — web members
          // alternate so both are visibly present
          return (Math.round(mid/120) % 2) ? C.compression : C.tension;
        }
        // chords: the top chord is compressed, the bottom one stretched
        const my=(m.a[1]+m.b[1])/2;
        return my < (top+bot)/2 ? C.compression : C.tension;
      }});
    // piers at each end, so the truss is standing on something
    for (const x of [L-30, R+30])
      S.pier(x, bot, 596, 54, {depth:0.12, color:C.concreteMid});
    // gusset plates at every panel point, and a legend keyed to the member colours
    for (let i=0;i<=10;i++){
      const x=L+(R-L)*i/10;
      circle(x, top, 5.2, C.steelLight, withAlpha(C.ink,0.5), 1.2, 0.13);
      circle(x, bot, 5.2, C.steelLight, withAlpha(C.ink,0.5), 1.2, 0.13);
    }
    // legend keyed to the member colours: chords red, diagonals blue
    {
      const lx = -470, ly = 176;
      box(lx+90, ly+26, 340, 92, withAlpha('#ffffff',0.55),
        {stroke:withAlpha(C.ink,0.22), lw:1.4, depth:0.14});
      line([[lx,ly],[lx+44,ly]], C.compression, 5, 0.15);
      D.text('TOP CHORD  ·  COMPRESSION', lx+54, ly, {size:12.5, color:withAlpha(C.ink,0.8), depth:0.15, align:'left'});
      line([[lx,ly+26],[lx+44,ly+26]], C.tension, 5, 0.15);
      D.text('BOTTOM CHORD  ·  TENSION', lx+54, ly+26, {size:12.5, color:withAlpha(C.ink,0.8), depth:0.15, align:'left'});
      line([[lx,ly+52],[lx+20,ly+52]], C.tension, 5, 0.15);
      line([[lx+24,ly+52],[lx+44,ly+52]], C.compression, 5, 0.15);
      D.text('WEB MEMBERS  ·  BOTH', lx+54, ly+52, {size:12.5, color:withAlpha(C.ink,0.8), depth:0.15, align:'left'});
    }
  }
};

/* ================================ PART 4 - SQUARE VS TRIANGLE ========= */
export const p4Geom = {
  part:'truss', profile:{min:1.8,target:2.6,max:5.0},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:0,zoom:1.2}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    // a workbench surface with a hatched edge, and a ground shadow under each frame
    poly([[-640,470],[640,470],[640,600],[-640,600]], withAlpha('#d9c9ae',0.55), null, 0, 0.09);
    line([[-640,470],[640,470]], withAlpha(C.ink,0.28), 2.6, 0.1);
    for (let x=-640;x<640;x+=26)
      line([[x,470],[x-12,484]], withAlpha(C.ink,0.10), 1.6, 0.1);
    for (const gx of [-280,300]) D.groundShadow(gx, 448, 132, 16, 0.16, 0.1);
    // dimension ticks between the two, so they are being compared
    line([[0,250],[0,430]], withAlpha(C.ink,0.2), 1.6, 0.1);
    D.text('vs', 0, 236, {size:15, color:withAlpha(C.ink,0.5), depth:0.1});
    const squash = Math.sin(t*1.6)*0.5+0.5;
    // left: square frame shearing
    const cx1=-280;
    const shear=0.32*squash;
    const Y0=340;
    const sheared=[[cx1-120+(-110)*shear,Y0-110],[cx1+120+(-110)*shear,Y0-110],
                   [cx1+120+110*shear,Y0+110],[cx1-120+110*shear,Y0+110]];
    poly(sheared, withAlpha(C.steelLight,0.35), C.steelDark, 4, 0.2);
    for(let i=0;i<4;i++) circle(...sheared[i], 7, '#fff', C.steelDark, 2.5, 0.2);
    label('SQUARE FRAME · 4 PINS · CHANGES SHAPE', cx1, Y0+178, '#fff', 0.2, 11.5);
    // right: triangle frame, rigid
    const cx2=300;
    const tri=[[cx2-130,Y0+110],[cx2+130,Y0+110],[cx2,Y0-120]];
    poly(tri, withAlpha(C.amberLight,0.45), C.amberDeep, 4.5, 0.2);
    for(let i=0;i<3;i++) circle(...tri[i], 7, '#fff', C.amberDeep, 2.5, 0.2);
    label('TRIANGLE · 3 PINS · HOLDS SHAPE', cx2, Y0+178, '#fff', 0.2, 11.5);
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
    sky(); clouds(140,-0.6,t,5,0.6);
    // far bank, town and river infrastructure, so the frame is a place not a void
    D.hills(352,58,3.3,C.hillFar,-0.66,80);
    D.hills(380,40,6.7,C.hillMid,-0.52,70);
    {
      const baseY = 366;
      for (let i=0;i<11;i++){
        const x=-520+i*104, h=20+((i*47)%34), w=22+((i*31)%18);
        poly([[x-w/2,baseY],[x-w/2,baseY-h],[x+w/2,baseY-h],[x+w/2,baseY]],
             withAlpha(C.ink, 0.16), null, 0, -0.5);
        // a lit window or two, so the town reads at small size
        if (i%2===0) poly([[x-3,baseY-h+6],[x+3,baseY-h+6],[x+3,baseY-h+12],[x-3,baseY-h+12]],
                          withAlpha('#ffd79a',0.35), null, 0, -0.48);
      }
      // a spire, because every skyline needs one
      poly([[-520+3*104-4,baseY-40],[-520+3*104+4,baseY-40],[-520+3*104,baseY-64]],
           withAlpha(C.ink,0.20), null, 0, -0.49);
    }
    water(430,t,{depth:0.25, calm:0.7, h:900});
    const dy=380, L=-520,R=520;
    // beam + supports
    for (const x of [L+60,-60,60,R-60]){
      pier(x, dy+20, dy+150, 26,{depth:0.15});
      footing(x, dy+152, 110, 30,{depth:0.15});
      // waterline staining and a splash collar on each pier
      box(x, dy+146, 40, 8, withAlpha('#7f9c74',0.55), {depth:0.16});
      for (let k=0;k<7;k++){
        const w = 26+((x+k*31)%18);
        line([[x-w,dy+152],[x-w*0.7,dy+146]], withAlpha('#ffffff',0.30), 1.8, 0.17);
        line([[x+w*0.7,dy+146],[x+w,dy+152]], withAlpha('#ffffff',0.30), 1.8, 0.17);
      }
    }
    deck(L,R,dy,{depth:0.15});
    // parapet, kerb and lamp posts along the deck
    line([[L,dy-18],[R,dy-18]], C.concreteLight||C.concrete, 3, 0.16);
    for (let x=L;x<=R;x+=52) line([[x,dy-18],[x,dy-4]], withAlpha(C.ink,0.30), 1.8, 0.16);
    for (let x=L+120;x<=R-120;x+=230){
      line([[x,dy-18],[x,dy-58]], C.steelDark, 3.2, 0.16);
      line([[x,dy-58],[x+14,dy-58]], C.steelDark, 3, 0.16);
      circle(x+16, dy-56, 3.6, withAlpha(C.amberLight,0.9), null, 0, 0.17);
    }
    for(let i=0;i<8;i++) girder(L+ (R-L)*(i+0.5)/8 - 60, L+(R-L)*(i+0.5)/8+60, dy+24,{depth:0.15});
    // concrete surface texture on the nearest two piers
    for (const x of [-60,60]) D.stipple(x, dy+96, 34, 90, {n:26, depth:0.16, seed:x, size:2.2});
    // trucks
    for(let i=0;i<2;i++){
      const x=L+((t*110+i*520)%1040);
      vehicle(i?'truck':'car', x, dy-12, i?1.0:0.9,{depth:0.15,squash:0.3,t});
    }
    // bending arrows: compression top, tension bottom on the mid span
    const a=clamp((shot.p-0.25)/0.3);
    if(a>0){
      ctx.save(); ctx.globalAlpha=a;
      // deflection is exaggerated while the forces are on: the span visibly sags
      // compression squeezes inward along the top fibre, tension pulls outward
      // along the bottom: drawn as paired arrows on the left span
      const sx = -300, span = 240;
      // top fibre of the beam (just under the road surface): compressed
      arrow(sx,          dy+6,  90, 0, withAlpha(C.compression,0.95), 5.5, 0.2);
      arrow(sx+span,     dy+6, -90, 0, withAlpha(C.compression,0.95), 5.5, 0.2);
      // bottom fibre (soffit, level with the section cut): stretched
      arrow(sx+60,       dy+48, -85, 0, withAlpha(C.tension,0.95), 5.5, 0.2);
      arrow(sx+span-60,  dy+48,  85, 0, withAlpha(C.tension,0.95), 5.5, 0.2);
      // the sag itself: a deflection curve under the span, exaggerated
      {
        const sag = [[sx, dy+70]];
        for (let i=1;i<=14;i++){
          const u=i/14;
          sag.push([sx+span*u, dy+70+Math.sin(u*Math.PI)*22*easeOut(a)]);
        }
        line(sag, withAlpha(C.tension,0.55), 2.4, 0.21);
      }
      // A section cut through the girder on the right-hand span: the deck, then
      // the concrete web below it, with the tendon bundle at the soffit.
      const cx0 = 150, cw = 210;
      const topY = dy+8, botY = dy+46;          // girder depth, under the deck
      ctx.save();
      // the cut face, drawn as a slightly darker block with a hatched interior
      poly([[cx0,topY],[cx0+cw,topY],[cx0+cw,botY],[cx0,botY]],
           withAlpha(C.concrete, 0.96), withAlpha(C.ink,0.42), 1.6, 0.30);
      hatch([[cx0+2,topY+2],[cx0+cw-2,topY+2],[cx0+cw-2,botY-2],[cx0+2,botY-2]],
            {gap:10, depth:0.31, alpha:0.18, lw:1.0});
      // coarse aggregate flecks in the concrete
      stipple((cx0+cw)/2, (topY+botY)/2, cw-10, botY-topY-8,
              {n:40, depth:0.315, seed:7, size:2.4, alpha:0.20});
      // steel tendon bundle at the bottom, in tension
      for (const yy of [botY-9, botY-4]){
        line([[cx0+5,yy],[cx0+cw-5,yy]], '#c0392b', 3.2, 0.33);
        for (let k=0;k<4;k++) circle(cx0+30+k*50, yy, 3.0, '#8e2f24', null, 0, 0.33);
      }
      // leader lines out to the labels, so nothing floats
      line([[cx0+cw*0.35, topY+6],[cx0+cw*0.35, dy-40]], withAlpha(C.ink,0.5), 1.6, 0.29);
      line([[cx0+cw*0.5, botY-2],[cx0+cw*0.5, dy+76]], withAlpha(C.ink,0.5), 1.6, 0.29);
      label('COMPRESSED', cx0+cw*0.35, dy-56, '#fff', 0.25, 13);
      label('STRETCHED',  cx0+cw*0.5,  dy+92, '#fff', 0.25, 13);
      // the bars live inside the cutaway: tag them with a dark chip so they stay legible
      label('STEEL BARS', cx0+cw*0.30, botY-34, '#fff', 0.345, 11);
      line([[cx0+cw*0.30, botY-26],[cx0+cw*0.30, botY-6]], withAlpha('#ffffff',0.85), 1.6, 0.34);
      ctx.restore();
    }
  }
};

/* ============================================ PART 5 - ARCH BRIDGE ==== */
export const p5Arch = {
  part:'types', profile:{min:2.4,target:3.6,max:7.0},
  framings:[{x:0,y:0,zoom:0.95},{x:0,y:20,zoom:1.2},{x:-110,y:-10,zoom:1.05}],
  draw(ctx,t,shot){
    sky('warm'); clouds(130,-0.7,t,4,0.55);
    D.hills(392,60,7.1,C.hillFar,-0.72,80);
    D.hills(424,44,3.3,C.hillMid,-0.55,70);
    // a bank at each end that the arch springs from
    poly([[-900,700],[-900,452],[-470,452],[-470,700]], withAlpha('#c8b49a',0.95), null, 0, 0.06);
    poly([[ 470,700],[ 470,452],[ 900,452],[900,700]], withAlpha('#c8b49a',0.95), null, 0, 0.06);
    for (let i=0;i<10;i++){
      line([[-900+i*8,470+i*16],[-470,478+i*16]], withAlpha('#9d8869',0.18), 1.8, 0.07);
      line([[ 470,478+i*16],[ 900-i*8,470+i*16]], withAlpha('#9d8869',0.18), 1.8, 0.07);
    }
    water(470,t,{depth:0.25,calm:0.9, h:900});
    const dy=380, L=-520,R=520;
    // arch
    const arc=[];
    for(let i=0;i<=40;i++){
      const u=i/40, x=L+(R-L)*u;
      arc.push([x, dy+40 - Math.sin(u*Math.PI)*220]);
    }
    // spandrel fill, with vertical spandrel walls between arch and deck
    const fillPts=[...arc, [R,dy+40],[L,dy+40]];
    poly(fillPts, withAlpha(C.concreteDark,0.34), null,0, 0.15);
    for (let i=1;i<20;i++){
      const u=i/20, x=L+(R-L)*u;
      const yTop = dy+40 - Math.sin(u*Math.PI)*220;
      if (dy-yTop < 16) continue;
      box(x, (yTop+dy)/2, 20, dy-yTop, withAlpha(C.concrete,0.55),
        {stroke:withAlpha(C.ink,0.16), lw:1.0, depth:0.16});
    }
    // the arch ring itself: voussoirs, a keystone and an intrados shadow
    line(arc, C.concreteDark, 24, 0.2);
    line(arc, C.concrete, 18, 0.22);
    for (let i=0;i<=20;i++){
      const u=i/20, x=L+(R-L)*u, y=dy+40 - Math.sin(u*Math.PI)*220;
      const nx = Math.cos(u*Math.PI)*0.35, ny = Math.sin(u*Math.PI);
      line([[x-ny*11, y-nx*11],[x+ny*11, y+nx*11]], withAlpha(C.ink,0.22), 1.8, 0.23);
    }
    // keystone
    poly([[-16, dy+40-220-16],[16, dy+40-220-16],[12, dy+40-220+14],[-12, dy+40-220+14]],
         C.concreteLight||C.concrete, withAlpha(C.ink,0.3), 1.4, 0.24);
    deck(L,R,dy,{depth:0.15});
    // parapet and lamps
    line([[L,dy-18],[R,dy-18]], C.concreteLight||C.concrete, 3, 0.16);
    for (let x=L;x<=R;x+=54) line([[x,dy-18],[x,dy-6]], withAlpha(C.ink,0.28), 1.6, 0.16);
    for (let x=L+130;x<=R-130;x+=240){
      line([[x,dy-18],[x,dy-58]], C.steelDark, 3, 0.16);
      line([[x,dy-58],[x+12,dy-58]], C.steelDark, 2.6, 0.16);
      circle(x+14, dy-56, 3.4, withAlpha(C.amberLight,0.95), null, 0, 0.17);
    }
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
        arrow(s*(R-150), dy+46, s*86, 0, withAlpha(C.compression,0.95), 5.5, 0.25);
        arrow(s*(R+52), dy+46, -s*62, 0, withAlpha(C.compression,0.8), 5.5, 0.25);
        ctx.restore();
      }
    }
    if(shot.p>0.2){
      label('THRUST OUT', -R+180, dy+96, '#fff', 0.25, 13);
      label('WALL PUSHES BACK', R+34, dy+96, '#fff', 0.25, 12);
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
    D.hills(392,64,1.7,C.hillFar,-0.72,90);
    D.hills(420,46,6.4,C.hillMid,-0.55,80);
    // far shore with a town, so the span has somewhere to go
    poly([[-900,436],[-900,404],[-620,404],[-300,412],[-300,436]], '#c2b39c', null, 0, -0.4);
    for (let i=0;i<9;i++){
      const x=-840+i*58, h=16+((i*53)%26), w=18+((i*29)%14);
      poly([[x-w/2,404],[x-w/2,404-h],[x+w/2,404-h],[x+w/2,404]], withAlpha(C.ink,0.16), null, 0, -0.42);
    }
    water(500,t,{depth:0.25,calm:0.8, h:900});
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
      // cross-bracing between the legs, above and below the deck
      for (const [y0,y1] of [[dy-290,dy-150],[dy-150,dy-16]])
        line([[s*tw-26,y0],[s*tw+26,y1]], withAlpha(C.steelDark,0.75), 2.4, 0.105);
      // pier and caisson under the tower
      pier(s*tw, dy+12, 534, 44, {depth:0.09, color:C.concreteDark});
      box(s*tw, 526, 128, 34, C.concreteDark,
        {top:shade(C.concreteMid,0.1), side:shade(C.concreteDark,-0.24), sideW:11, sideH:7,
         stroke:withAlpha(C.ink,0.4), lw:1.2, depth:0.095});
      for (let k=0;k<4;k++)
        line([[s*tw-40,536+k*9],[s*tw+40,536+k*9]], withAlpha('#ffffff',0.18-k*0.03), 1.8, 0.1);
    }
    // main cables
    // cable hangs from the saddles and sags to its lowest point at midspan,
    // then runs down in a straight side span to the anchorage.
    const cableY = dy-290;
    const sag = 212;
    const anchorY = dy+34;
    const slope = (anchorY - cableY) / (R/tw - 1);
    const cableAt = (x)=>{
      const xn = Math.abs(x)/tw;
      const y = xn<1 ? cableY + sag*(1 - xn*xn) : cableY + (xn-1)*slope;
      return Math.min(anchorY, y);
    };
    const main=[];
    for(let i=0;i<=80;i++){
      const x=L+(R-L)*(i/80);
      main.push([x, cableAt(x)]);
    }
    line(main, C.steelDark, 4.4, 0.1);
    line(main, withAlpha('#8fa3b8',0.55), 1.6, 0.102);
    // hangers, vertical, only in the main span
    const sw=Math.sin(t*1.4)*1.6;
    for(let i=1;i<26;i++){
      const u=i/26, x=-tw+2*tw*u;
      const y = cableAt(x);
      if (y<dy-10) line([[x+sw*(1-Math.abs(u-0.5)*2),y],[x+sw*(1-Math.abs(u-0.5)*2),dy-8]],
                        withAlpha(C.steelDark,0.62), 1.3, 0.1);
    }
    deck(L,R,dy,{depth:0.1, thick:16});
    // stiffening truss edge, kerb and lamps along the deck
    line([[L,dy-17],[R,dy-17]], C.concreteLight||C.concrete, 2.6, 0.11);
    for (let x=L;x<=R;x+=52) line([[x,dy-17],[x,dy-5]], withAlpha(C.ink,0.26), 1.6, 0.11);
    for (let x=L+120;x<=R-120;x+=210){
      line([[x,dy-17],[x,dy-52]], C.steelDark, 2.8, 0.11);
      line([[x,dy-52],[x+11,dy-52]], C.steelDark, 2.4, 0.11);
      circle(x+13, dy-50, 3.2, withAlpha(C.amberLight,0.95), null, 0, 0.115);
    }
    for (let i=1;i<34;i++){
      const u=i/34, x=L+(R-L)*u;
      line([[x,dy-16],[x,dy-9]], withAlpha(C.ink,0.3), 2.2, 0.11);
    }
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
      // numbered load path: deck -> hanger -> cable -> tower -> anchor
      const steps=[[x,dy-22,'1'], [x,dy-150,'2'],
                   [-tw,dy-292,'3'], [R-30,dy+40,'4']];
      for (const [px,py,n] of steps){
        circle(px,py,15,'rgba(255,255,255,0.92)', C.amberDeep, 2.2, 0.13);
        const [sx,sy]=D.p(px,py,0.135);
        ctx.save(); ctx.fillStyle='rgba(20,26,34,0.95)'; ctx.font='bold 15px "FilmBold"';
        ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(n, sx, sy+1); ctx.restore();
      }
      label('TENSION IN CABLES', 0, dy-330, '#fff', 0.12, 14);
      label('COMPRESSION IN TOWERS', tw+152, dy-206, '#fff', 0.12, 13);
      label('ANCHORED IN ROCK', R-30, dy+126, '#fff', 0.11, 12);
      ctx.restore();
    }
    // a container ship in the lane below: the reason the deck is up there
    {
      const sx = -500 + ((t*24+300)%1000);
      const sy = 494;
      poly([[sx-88,sy],[sx-80,sy-24],[sx+66,sy-24],[sx+74,sy]], withAlpha('#2f4356',0.96), null, 0, 0.07);
      poly([[sx-80,sy-24],[sx-70,sy-31],[sx+56,sy-31],[sx+66,sy-24]], withAlpha('#e8eef4',0.92), null, 0, 0.072);
      for (let k=0;k<6;k++)
        poly([[sx-64+k*21,sy-31],[sx-64+k*21,sy-45],[sx-50+k*21,sy-45],[sx-50+k*21,sy-31]],
             withAlpha(k%2?'#c8552f':'#2f6f8a',0.94), null, 0, 0.074);
      poly([[sx+58,sy-31],[sx+58,sy-58],[sx+92,sy-58],[sx+92,sy-31]], withAlpha('#dfe8f0',0.96), null, 0, 0.076);
      poly([[sx+58,sy-58],[sx+58,sy-70],[sx+74,sy-70],[sx+74,sy-58]], withAlpha('#c9d6e0',0.96), null, 0, 0.077);
      for (let r=0;r<2;r++) for (let k=0;k<4;k++)
        poly([[sx+62+k*8,sy-52+r*10],[sx+62+k*8,sy-46+r*10],[sx+67+k*8,sy-46+r*10],[sx+67+k*8,sy-52+r*10]],
             withAlpha('#3d566b',0.8), null, 0, 0.078);
      line([[sx+84,sy-70],[sx+84,sy-84]], withAlpha(C.ink,0.45), 2.2, 0.078);
      for (let k=0;k<3;k++)
        line([[sx-112-k*15,sy+3],[sx-86-k*15,sy+3]], withAlpha('#ffffff',0.35-k*0.08), 2, 0.055);
    }
    // gulls circling the tower heads
    for (let i=0;i<5;i++){
      const bx = -180+((i*113+t*17)%520), by = 150+((i*47)%70)+Math.sin(t*1.7+i)*5;
      const w = 7+((i*3)%4);
      line([[bx-w,by],[bx,by-4],[bx+w,by]], withAlpha('#2b3a48',0.42), 1.8, 0.05);
    }
    // two yachts, so the water is a place and the span is big
    for (const [bx,ph] of [[-330,0],[-120,1.9]]){
      const bx2 = bx + Math.sin(t*0.5+ph)*8;
      const wy = 512 + Math.sin(t*1.2+ph)*2;
      poly([[bx2-24,wy],[bx2+24,wy],[bx2+16,wy+9],[bx2-18,wy+9]], withAlpha('#f2f6fa',0.9), null, 0, 0.055);
      line([[bx2,wy-2],[bx2,wy-44]], withAlpha('#dfe8f0',0.85), 2, 0.056);
      poly([[bx2+1,wy-6],[bx2+1,wy-42],[bx2+20,wy-8]], withAlpha('#ffffff',0.85), null, 0, 0.057);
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
    D.hills(386,58,9.2,C.hillFar,-0.72,90);
    D.hills(416,42,4.1,C.hillMid,-0.55,80);
    water(470,t,{depth:0.3,calm:0.8, h:900});
    const dy=380,L=-560,R=560, tw=0;
    // single pylon, on a pier in the water, with a highlight down one edge
    pier(tw, dy+20, 470, 40, {depth:0.09, color:C.concreteDark});
    box(tw, dy-146, 34, 332, C.concreteMid,
      {top:shade(C.concreteMid,0.16),side:shade(C.concreteMid,-0.22),sideW:14,sideH:8,
       stroke:withAlpha(C.ink,0.38),lw:1.3,depth:0.1});
    line([[-12,dy-20],[-12,dy-304]], withAlpha('#ffffff',0.16), 3, 0.105);
    for (let k=0;k<14;k++)
      line([[-14,dy-40-k*24],[-6,dy-40-k*24]], withAlpha(C.ink,0.07), 1.4, 0.104);
    box(tw, 470, 96, 26, C.concreteDark,
      {top:shade(C.concreteMid,0.08), side:shade(C.concreteDark,-0.24), sideW:10, sideH:6,
       stroke:withAlpha(C.ink,0.4), lw:1.2, depth:0.095});
    deck(L,R,dy,{depth:0.1, thick:16});
    // deck detail: kerbs, lamps, and the anchor boxes the stays land in
    line([[L,dy-17],[R,dy-17]], C.concreteLight||C.concrete, 2.6, 0.11);
    for (let x=L;x<=R;x+=52) line([[x,dy-17],[x,dy-5]], withAlpha(C.ink,0.26), 1.6, 0.11);
    for (let x=L+110;x<=R-110;x+=200){
      line([[x,dy-17],[x,dy-52]], C.steelDark, 2.8, 0.11);
      line([[x,dy-52],[x+11,dy-52]], C.steelDark, 2.4, 0.11);
      circle(x+13, dy-50, 3.2, withAlpha(C.amberLight,0.95), null, 0, 0.115);
    }
    girder(L+20,R-20,dy+22,{depth:0.1,d:12});
    for (let x=L+50;x<=R-50;x+=48) line([[x,dy+18],[x,dy+30]], withAlpha(C.ink,0.16), 1.3, 0.105);
    // fan of cables
    const topY=dy-304;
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
    if (vib>0) for (const s of [-1,1]) for (let i=1;i<=N;i++){
      const x=s*(60+i*(470/N));
      const x0=s*22, y0=topY+ i*10;
      line([[x0,y0],[x,dy-14]], withAlpha(C.amberLight,0.16+vib*0.10), 1.4, 0.145);
    }
    for (const bx of [-330,-180]){
      const bx2 = bx + Math.sin(t*0.6+ bx)*7, wy = 486 + Math.sin(t*1.3+bx)*2;
      poly([[bx2-22,wy],[bx2+22,wy],[bx2+14,wy+8],[bx2-16,wy+8]], withAlpha('#f2f6fa',0.88), null, 0, 0.055);
      line([[bx2,wy-2],[bx2,wy-40]], withAlpha('#dfe8f0',0.85), 2, 0.056);
      poly([[bx2+1,wy-6],[bx2+1,wy-38],[bx2+18,wy-8]], withAlpha('#ffffff',0.85), null, 0, 0.057);
    }
    for(let i=0;i<2;i++){
      const x=L+((t*140+i*420)%1120);
      vehicle(i?'truck':'car', x, dy-14, 0.9,{depth:0.1,squash:0.25,t});
    }
    // load runs down the stays, into the pylon, into the pier
    circle(tw, dy-304, 11, 'rgba(255,255,255,0.92)', C.amberDeep, 2, 0.13);
    label('PYLON', tw+92, dy-300, '#fff', 0.12, 13);
    label('STAYS TAKE THE LOAD', 236, dy-214, '#fff', 0.12, 13);
    label('PIER TAKES THE TOTAL', tw, 508, '#fff', 0.11, 12);
  }
};

/* ===================================== PART 6 - TRUCK / DYNAMIC ======= */
export const p6Truck = {
  part:'loads', profile:{min:2.0,target:3.2,max:7.0},
  framings:[{x:0,y:0,zoom:1.0},{x:-120,y:10,zoom:1.2},{x:0,y:-40,zoom:1.1}],
  draw(ctx,t,shot){
    sky(); clouds(130,-0.6,t,5,0.6);
    D.hills(392,54,4.4,C.hillFar,-0.7,80);
    D.hills(424,40,7.7,C.hillMid,-0.52,70);
    // a far bank with a service road and a pylon line
    poly([[-760,470],[-760,430],[760,424],[760,470]], withAlpha('#b9c8c0',0.55), null, 0, -0.45);
    for (let i=0;i<6;i++){
      const x=-620+i*250;
      line([[x,424],[x,352]], withAlpha(C.ink,0.20), 2.4, -0.44);
      line([[x-16,360],[x,352],[x+16,360]], withAlpha(C.ink,0.20), 1.8, -0.44);
    }
    water(500,t,{depth:0.35,calm:0.6, h:900});
    const dy=430,L=-620,R=620;
    deck(L,R,dy,{depth:0.1, thick:18});
    // lane markings, kerb and a gantry sign: this is a motorway, not a plank
    for (let x=L+20;x<R-20;x+=54) line([[x,dy-14],[x+30,dy-14]], withAlpha('#f0ede4',0.75), 2.6, 0.11);
    line([[L,dy-20],[R,dy-20]], C.concreteLight||C.concrete, 2.6, 0.105);
    for (let x=L;x<=R;x+=64) line([[x,dy-20],[x,dy-10]], withAlpha(C.ink,0.24), 1.6, 0.105);
    for(let i=0;i<5;i++){
      const px = L+(R-L)*(i+0.5)/5;
      pier(px, dy+18, dy+190, 22,{depth:0.1});
      box(px, dy+186, 30, 9, withAlpha('#6f8f63',0.5), {depth:0.11});
    }
    // a truck and two cars queued behind it, so the load is a stream
    for (let i=1;i<=2;i++){
      const bx = mix(L+80, R-80, (t*0.30)%1) - i*150;
      if (bx > L+40) vehicle('car', bx, dy-16, 1.0, {depth:0.11, squash:0.2, t});
    }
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
    // a load meter filling with the axle weight
    const load = 0.35+0.55*Math.abs(Math.sin(t*1.3));
    ctx.save();
    ctx.fillStyle='rgba(16,22,32,0.78)';
    ctx.beginPath(); ctx.roundRect(84, 86, 250, 26, 8); ctx.fill();
    ctx.fillStyle = load>0.75 ? C.tension : C.amber;
    ctx.beginPath(); ctx.roundRect(90, 92, 238*load, 14, 6); ctx.fill();
    ctx.restore();
    D.textScreen('AXLE LOAD', 96, 132, {size:13, color:withAlpha(C.ink,0.6), align:'left'});
    D.textScreen((load*44).toFixed(1)+' t', 330, 132, {size:14, color:withAlpha(C.ink,0.75), align:'right'});
  }
};

/* ================================ PART 6 - ALL CARS IN ONE SPOT ======= */
export const p6Uneven = {
  part:'loads', profile:{min:2.0,target:3.0,max:6.0},
  framings:[{x:0,y:0,zoom:1.0},{x:-80,y:0,zoom:1.2}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    const dy=372,L=-540,R=540;
    // plan view of the deck, with a shoulder and a painted edge line
    poly([[L-16,dy-118],[R+16,dy-118],[R+16,dy+118],[L-16,dy+118]], withAlpha('#c8bda6',0.75), null, 0, 0.09);
    poly([[L,dy-100],[R,dy-100],[R,dy+100],[L,dy+100]], C.asphalt, withAlpha(C.ink,0.35),1.6,0.1);
    // lane dashes drawn as segments: setLineDash is unreliable in this canvas build
    for(let x=L;x<R;x+=96) line([[x,dy],[x+42,dy]], C.roadLine, 2.2, 0.1);
    // kerbs, edge lines and drain grates
    line([[L,dy-100],[R,dy-100]], C.concrete, 5, 0.1);
    line([[L,dy+100],[R,dy+100]], C.concrete, 5, 0.1);
    line([[L,dy-88],[R,dy-88]], withAlpha('#ffffff',0.55), 2, 0.105);
    line([[L,dy+88],[R,dy+88]], withAlpha('#ffffff',0.55), 2, 0.105);
    for (let i=0;i<7;i++)
      roundRect(L+60+i*160, dy+108, 34, 10, 3, withAlpha(C.ink,0.25), null, 0, 0.11);
    line([[L-16,dy+118],[R+16,dy+118]], withAlpha(C.ink,0.3), 3, 0.108);
    const showB = clamp((shot.p-0.34)/0.30);
    // A: evenly spread
    ctx.save(); ctx.globalAlpha=1-showB*0.62;
    for(let i=0;i<9;i++){
      const x=L+90+i*(R-L-180)/8;
      roundRect(x, dy-46, 52, 30, 6, '#e6ebf0', C.ink, 1.3, 0.2);
      roundRect(x+6, dy-42, 16, 9, 3, withAlpha('#8fb4cf',0.9), null, 0, 0.21);
      roundRect(x+30, dy-42, 16, 9, 3, withAlpha('#8fb4cf',0.9), null, 0, 0.21);
    }
    label('SPREAD EVENLY · FINE', 0, dy-150, '#fff', 0.2, 14);
    ctx.restore();
    // B: all bunched in one place
    if (showB>0){
      ctx.save(); ctx.globalAlpha=showB;
      for(let i=0;i<14;i++){
        const x=-150+(i%4)*56+Math.sin(i*2.3+t)*2.5;
        const y=dy-58+Math.floor(i/4)*32;
        roundRect(x, y, 52, 30, 6, '#ffd9a8', C.tension, 1.8, 0.25);
        roundRect(x+6, y+4, 16, 9, 3, withAlpha('#c98f10',0.8), null, 0, 0.255);
        roundRect(x+30, y+4, 16, 9, 3, withAlpha('#c98f10',0.8), null, 0, 0.255);
      }
      // dashed box, drawn as segments
      for (let k=0;k<26;k++){
        const u=k/26;
        line([[-215+u*430, dy-96],[-215+u*430+9, dy-96]], C.tension, 4, 0.24);
        line([[-215+u*430, dy+84],[-215+u*430+9, dy+84]], C.tension, 4, 0.24);
      }
      for (let k=0;k<11;k++){
        const v=k/11*180;
        line([[-215, dy-96+v],[-215, dy-96+v+9]], C.tension, 4, 0.24);
        line([[ 215, dy-96+v],[ 215, dy-96+v+9]], C.tension, 4, 0.24);
      }
      arrow(0, dy+124, 0, 56, C.tension, 6, 0.25);
      ctx.restore();
      label('ALL THE WEIGHT IN ONE PLACE', 0, dy+196, '#fff', 0.25, 15);
    }
  }
}
export const p6SelfWeight = {
  part:'loads', profile:{min:2.2,target:3.4,max:7.0},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:20,zoom:1.18},{x:-90,y:-10,zoom:1.1}],
  draw(ctx,t,shot){
    BD.paperPlate({tint:'#f8a72b'});
    const dy=498,L=-430,R=430;
    // ground in section, so the piers land on something
    soil(L-70,R+70,dy+150,{depth:0.15,h:150,color:'#c8b295'});
    for (const [y0,h,c] of [[dy+186,44,'#bda887'],[dy+230,70,'#ab9578']])
      poly([[L-70,y0],[R+70,y0],[R+70,y0+h],[L-70,y0+h]], c, null, 0, 0.16);
    for (let i=0;i<20;i++){
      const x=L-60+((i*89)%900), y=dy+164+((i*47)%98);
      circle(x, y, 1.7+((i*7)%3), withAlpha(C.ink,0.15), null, 0, 0.165);
    }
    for (const x of [L+100,-110,120,R-100]){
      pier(x, dy+16, dy+152, 26,{depth:0.15});
      box(x, dy+152, 62, 20, C.concreteDark,
        {top:shade(C.concreteMid,0.05), side:shade(C.concreteDark,-0.22), sideW:9, sideH:6,
         stroke:withAlpha(C.ink,0.4), lw:1.2, depth:0.155});
    }
    deck(L,R,dy,{depth:0.15});
    // parapet, kerbs, lamps: a real deck to carry
    line([[L,dy-18],[R,dy-18]], C.concreteLight||C.concrete, 2.8, 0.16);
    for (let x=L;x<=R;x+=50) line([[x,dy-18],[x,dy-6]], withAlpha(C.ink,0.26), 1.6, 0.16);
    for (let x=L+110;x<=R-110;x+=230){
      line([[x,dy-18],[x,dy-56]], C.steelDark, 3, 0.16);
      line([[x,dy-56],[x+12,dy-56]], C.steelDark, 2.6, 0.16);
      circle(x+14, dy-54, 3.4, withAlpha(C.amberLight,0.95), null, 0, 0.17);
    }
    // the girder carrying all of it, with stiffeners
    girder(L+20,R-20,dy+26,{depth:0.15,d:18});
    for (let x=L+50;x<=R-50;x+=46) line([[x,dy+20],[x,dy+34]], withAlpha(C.ink,0.18), 1.3, 0.155);
    const stages=[
      {lbl:'ITS OWN WEIGHT',   c:C.concreteMid},
      {lbl:'+ CARS',           c:C.amber},
      {lbl:'+ HEAVY TRUCKS',   c:C.amberDeep},
      {lbl:'+ SAFETY MARGIN',  c:C.okay},
    ];
    // NB: clamp() saturates at 1, so this must not be clamped before the loop -
    // that bug meant the load stack only ever showed its first block.
    const reveal = shot.p*4.2;
    for (let i=0;i<4;i++){
      const a = Math.min(Math.max(reveal-i,0),1);
      if (a<=0) continue;
      const bh=48, y=dy-30-i*62;
      const bw=300-i*12;
      const col=stages[i].c;
      ctx.save(); ctx.globalAlpha=easeOut(a);
      box(-300, y, bw, bh, col,
        {top:shade(col,0.22),side:shade(col,-0.22),sideW:20,sideH:11,
         stroke:withAlpha(C.ink,0.38),lw:1.4,depth:0.2});
      // label sits inside the block: nothing can ever collide with the frame edge
      const [bx,by]=D.p(-300, y, 0.21);
      ctx.fillStyle= i===1 ? 'rgba(30,22,10,0.92)' : 'rgba(255,255,255,0.95)';
      ctx.font='bold 17px "FilmBold"'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText(stages[i].lbl, bx, by);
      ctx.restore();
    }
    if (reveal>1.0) vehicle('car', -120, dy-14, 0.8,{depth:0.15,squash:0.2,t});
    if (reveal>2.0) vehicle('truck', 240, dy-16, 0.95,{depth:0.15,squash:0.3,t});
    // running total, and the safety margin as a bracket on the right
    const total = Math.min(reveal,4)/4;
    const tn = Math.round(980 + total*1420);
    ctx.save();
    ctx.fillStyle='rgba(16,22,32,0.84)';
    ctx.beginPath(); ctx.roundRect(150, 120, 260, 54, 10); ctx.fill();
    ctx.fillStyle='#eef3f8'; ctx.font='bold 22px "FilmBold"'; ctx.textAlign='left'; ctx.textBaseline='middle';
    ctx.fillText((tn).toLocaleString('en-GB')+' t', 168, 140);
    ctx.font='bold 13px "FilmBold"'; ctx.fillStyle='rgba(238,243,248,0.7)';
    ctx.fillText('TOTAL DESIGN LOAD', 168, 162);
    ctx.restore();
    // the margin as a hatched bracket beside the stack
    const bm = Math.min(Math.max(reveal-3,0),1);
    if (bm>0){
      ctx.save(); ctx.globalAlpha = easeOut(bm);
      const bx0 = 150, by0 = dy-30-3*62-24, by1 = dy-30;
      line([[bx0,by0],[bx0,by1]], C.okay, 3.4, 0.2);
      line([[bx0-8,by0],[bx0+8,by0]], C.okay, 3.4, 0.2);
      line([[bx0-8,by1],[bx0+8,by1]], C.okay, 3.4, 0.2);
      label('SAFETY MARGIN', bx0+96, (by0+by1)/2, '#fff', 0.2, 12);
      ctx.restore();
    }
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
    // two deck halves: metal EXPANDS when heated, so the halves grow toward
    // each other and the joint gap CLOSES in the heat, opens in the cold
    const gap = 12 + (1-hot)*116;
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
    // movement arrows scaled by the gap: heat makes the halves grow TOGETHER
    // (inward), cold pulls them apart (outward) — matches the fixed gap
    const m=clamp(gap/96);
    const dir = hot>0.5 ? 1 : -1;
    arrow(-gap*0.5-30-m*30, dy+70, dir*(34+m*46), 0, hot>0.5?C.tension:C.compression, 5, 0.2);
    arrow( gap*0.5+30+m*30, dy+70, -dir*(34+m*46), 0, hot>0.5?C.tension:C.compression, 5, 0.2);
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
    // expansion: heat closes the joint (halves grow together), cold opens it
    D.textScreen(hot>0.5
      ? `joint closes · ${gap.toFixed(0)} mm gap`
      : `joint opens · ${gap.toFixed(0)} mm gap`, D.WIDTH/2, 212,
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
    sky('#e6eaef'); clouds(120,-0.7,t,4,0.5);
    D.hills(360,50,8.8,C.hillFar,-0.66,80);
    D.hills(398,38,2.4,C.hillMid,-0.5,70);
    // a shoreline village, because earthquakes are a thing that happens to places
    for (let i=0;i<12;i++){
      const x=-560+i*98, h=22+((i*67)%38), w=26+((i*41)%20);
      poly([[x-w/2,400],[x-w/2,400-h],[x+w/2,400-h],[x+w/2,400]], withAlpha(C.ink,0.13), null, 0, -0.52);
      if (i%3===0) poly([[x-2,400-h],[x+2,400-h],[x+2,400-h+8],[x-2,400-h+8]],
                        withAlpha('#ffd79a',0.30), null, 0, -0.5);
    }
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
    // stiffeners, rust streaks and rivets, so the girder reads as steel plate
    for (let x=-420;x<=420;x+=120)
      line([[x,dy-46],[x,dy+46]], withAlpha(C.ink,0.14), 2.4, 0.115);
    for (const [rx,rh] of [[-330,26],[120,34],[330,22]])
      poly([[rx-7,dy-48],[rx+7,dy-48],[rx+5,dy-48+rh],[rx-5,dy-48+rh]],
           withAlpha('#a4642a',0.22), null, 0, 0.118);
    for (let x=-460;x<=460;x+=40){
      circle(x, dy-44, 1.8, withAlpha(C.ink,0.25), null, 0, 0.12);
      circle(x, dy+44, 1.8, withAlpha(C.ink,0.25), null, 0, 0.12);
    }
    // a bearing pad at each end
    for (const x of [L+40,R-40])
      box(x, dy+70, 56, 22, C.steelDark,
        {top:shade(C.steelMid,0.1), side:shade(C.steelDark,-0.2), sideW:8, sideH:5,
         stroke:withAlpha(C.ink,0.35), lw:1.1, depth:0.12});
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
    label('FATIGUE CRACK', tip[0]+150, dy+186, '#fff', 0.2, 13);
    // the bearing carries the girder, and the pier carries the bearing
    for (const x of [L+40,R-40]){
      box(x, dy+180, 74, 200, C.concreteMid,
        {top:shade(C.concreteLight||C.concreteMid,0.1), side:shade(C.concreteMid,-0.26), sideW:16, sideH:9,
         stroke:withAlpha(C.ink,0.32), lw:1.2, depth:0.12});
      for (let k=0;k<4;k++)
        line([[x-31,dy+120+k*22],[x+31,dy+120+k*22]], withAlpha(C.ink,0.08), 1.6, 0.121);
    }
    // a dimension line for the crack, so the growth is measurable
    if (crack.length>3){
      line([[-250,dy+132],[tip[0],dy+132]], withAlpha(C.tension,0.55), 1.8, 0.2);
      line([[-250,dy+124],[-250,dy+140]], withAlpha(C.tension,0.55), 1.8, 0.2);
      line([[tip[0],dy+124],[tip[0],dy+140]], withAlpha(C.tension,0.55), 1.8, 0.2);
      D.text(Math.round(18+42*grow)+' mm', (tip[0]-250)/2, dy+112,
             {size:13, color:withAlpha(C.tension,0.85), depth:0.2});
    }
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
    sky(); clouds(110,-0.7,t,4,0.45);
    D.hills(228,34,6.3,C.hillFar,-0.75,80);
    const waterY=250, bedY=440;
    // bed strata: gravel, sand, clay, then bedrock
    soil(-620,620,bedY,{depth:0.1,h:250,color:'#c3ae92'});
    for (const [y0,h,c] of [[bedY+46,54,'#b7a284'],[bedY+100,66,'#a89377'],[bedY+166,84,'#8e7c66']])
      poly([[-620,y0],[620,y0],[620,y0+h],[-620,y0+h]], c, null, 0, 0.105);
    for (let i=0;i<30;i++){
      const x=-600+((i*97)%1200), y=bedY+56+((i*53)%180);
      circle(x, y, 1.8+((i*11)%4), withAlpha(C.ink,0.14), null, 0, 0.11);
    }
    // the deck the pier carries, with traffic, so this is a bridge not a post
    const dy=196;
    deck(-620,620,dy,{depth:0.12, thick:16, rail:false});
    line([[-620,dy-18],[620,dy-18]], C.concreteLight||C.concrete, 2.6, 0.13);
    for (let x=-600;x<600;x+=56) line([[x,dy-18],[x,dy-6]], withAlpha(C.ink,0.24), 1.6, 0.13);
    for (let i=0;i<3;i++){
      const x = -520 + ((t*120 + i*380)%1000);
      vehicle(i===1?'truck':'car', x, dy-26, 0.85, {depth:0.14, squash:0.14, t});
    }
    // pier and footing, standing in the flow
    pier(0, dy+8, bedY+18, 66,{depth:0.1, color:C.concreteMid});
    footing(0, bedY+18, 210, 44,{depth:0.1});
    D.groundShadow(0, bedY+60, 130, 16, 0.12, 0.115);
    const grow = clamp((shot.p-0.08)/0.60);
    // scour pocket: a wedge cut out of the bed on both sides of the footing
    const hole = 26 + grow*104;
    const P=D.ctx();
    poly([[-hole,bedY+42],[-hole*0.6,bedY+42+hole*0.62],[0,bedY+42+hole*0.82],
          [hole*0.6,bedY+42+hole*0.62],[hole,bedY+42]], '#8a7a62', null,0,0.12);
    // water, translucent so everything under it stays readable
    P.save(); P.globalAlpha=0.52; water(waterY, t, {depth:0.05, calm:1.0, h:520}); P.restore();
    // re-assert the bed stratification under the water
    P.save(); P.globalAlpha=0.42;
    for (const [y0,c] of [[bedY+46,'#b7a284'],[bedY+100,'#a89377'],[bedY+166,'#8e7c66']])
      line([[-640,y0],[640,y0]], withAlpha(c,0.9), 2.2, 0.112);
    for (let i=0;i<26;i++){
      const x=-600+((i*97)%1200), y=bedY+56+((i*53)%180);
      circle(x, y, 1.8+((i*11)%4), withAlpha(C.ink,0.4), null, 0, 0.113);
    }
    P.restore();
    // redraw the bed edge and pocket on top of the water at reduced contrast
    P.save(); P.globalAlpha=0.55;
    poly([[-hole,bedY+42],[-hole*0.6,bedY+42+hole*0.62],[0,bedY+42+hole*0.82],
          [hole*0.6,bedY+42+hole*0.62],[hole,bedY+42]], '#7b6a52', null,0,0.14);
    P.restore();
    // water surface line, floating debris and a foam collar round the pier
    line([[-640,waterY],[640,waterY]], withAlpha(C.waterLight,0.85), 2.8, 0.06);
    for (let i=0;i<7;i++){
      const x = -520 + ((t*46 + i*170)%1040);
      const w = 12+((i*7)%14);
      poly([[x,waterY-2],[x+w,waterY-3],[x+w,waterY+2],[x,waterY+3]],
           withAlpha('#8a6a48',0.6), null, 0, 0.065);
    }
    for (let k=0;k<5;k++){
      const rr = 40+k*9+Math.sin(t*3+k)*3;
      line([[-rr,waterY+4],[rr,waterY+4]], withAlpha('#ffffff',0.30-k*0.05), 2.2, 0.07);
    }
    // a depth scale on the left, so the section reads as a measurement
    line([[-560,waterY],[-560,bedY+20]], withAlpha(C.ink,0.3), 1.8, 0.1);
    for (let i=0;i<=5;i++){
      const y = waterY + i*(bedY+20-waterY)/5;
      line([[-560,y],[-542,y]], withAlpha(C.ink,0.35), 1.6, 0.1);
    }
    D.text('WATER', -560, waterY-16, {size:11, color:withAlpha(C.ink,0.6), depth:0.1});
    D.text('BED', -560, bedY+36, {size:11, color:withAlpha(C.ink,0.6), depth:0.1});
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
    // far bank town, so the horizon is not an empty band
    for (let i=0;i<9;i++){
      const x=-460+i*118, h=16+((i*61)%30), w=20+((i*37)%14);
      poly([[x-w/2,392],[x-w/2,392-h],[x+w/2,392-h],[x+w/2,392]], withAlpha(C.ink,0.14), null, 0, -0.55);
    }
    water(480,t,{depth:0.3,calm:0.7, h:900});
    const dy=400,L=-560,R=560;
    deck(L,R,dy,{depth:0.1, thick:18});
    girder(L+20,R-20,dy+26,{depth:0.1,d:14});
    // deck furniture: parapet, lamps, and a sign
    line([[L,dy-16],[R,dy-16]], C.concreteLight||C.concrete, 2.6, 0.12);
    for (let x=L;x<=R;x+=58) line([[x,dy-16],[x,dy-6]], withAlpha(C.ink,0.26), 1.6, 0.12);
    for (let x=L+90;x<=R-90;x+=190){
      line([[x,dy-16],[x,dy-56]], C.steelDark, 3, 0.12);
      line([[x,dy-56],[x+12,dy-56]], C.steelDark, 2.6, 0.12);
      circle(x+14, dy-54, 3.4, withAlpha(C.amberLight,0.95), null, 0, 0.13);
    }
    for(let i=0;i<4;i++){
      const px = L+(R-L)*(i+1)/5;
      pier(px, dy+18, dy+220, 26,{depth:0.1});
      // waterline mark on the pier: the evidence for "water damage"
      box(px, dy+206, 34, 10, withAlpha('#6f8f63',0.55), {depth:0.11});
      line([[px-17,dy+200],[px+17,dy+200]], withAlpha('#5c7a52',0.5), 1.6, 0.115);
    }
    // an inspection boat under the deck, with a spotlight on a pier
    {
      const bx = -250 + Math.sin(t*0.25)*130;
      poly([[bx-46,dy+96],[bx+46,dy+96],[bx+34,dy+112],[bx-34,dy+112]], C.amberDeep,
           withAlpha(C.ink,0.45), 1.4, 0.16);
      poly([[bx-14,dy+96],[bx+14,dy+96],[bx+10,dy+84],[bx-10,dy+84]], '#fdf8ec', withAlpha(C.ink,0.4), 1.2, 0.165);
      circle(bx+30, dy+88, 3, C.tension, null, 0, 0.17);
      // spotlight cone onto the nearest pier
      poly([[bx+34,dy+94],[bx+120,dy+150],[bx+36,dy+190]], withAlpha('#ffe9a8',0.16), null, 0, 0.155);
      for (let k=0;k<3;k++){
        const u=(t*0.7+k/3)%1;
        circle(bx-60+Math.sin(u*6)*12, dy+112+u*20, 3.4, withAlpha('#ffffff',0.4*(1-u)), null, 0, 0.17);
      }
    }
    // inspection team walking the deck, drawn at a readable size
    const walk=(t*54)%1180;
    // findings, marked where they actually are: a crack at the soffit, rust at a
    // bearing, a loose bolt on a connection, and scour at a pier base
    const finds = [
      {u:0.32, y:dy+16,  kind:'crack', label:'CRACK',      d:0},
      {u:0.52, y:dy+18,  kind:'rust',  label:'CORROSION',  d:1},
      {u:0.70, y:dy+18,  kind:'bolt',  label:'CONNECTION', d:2},
      {u:0.50, y:470, kind:'scour', label:'SCOUR AT THE BASE', d:3},
    ];
    for (const f of finds){
      const a = clamp((shot.p*4.2 - f.d*0.75)/0.5);
      if (a<=0) continue;
      const x = L+(R-L)*f.u;
      ctx.save(); ctx.globalAlpha = easeOut(a);
      if (f.kind==='crack'){
        line([[x-14,f.y],[x-6,f.y+10],[x-12,f.y+18],[x-2,f.y+26]],
             C.tension, 2.6, 0.2);
      } else if (f.kind==='rust'){
        for (let k=0;k<4;k++) circle(x-6+k*5, f.y+2+((k*7)%6), 3.6, withAlpha('#b4623a',0.55), null, 0, 0.2);
      } else if (f.kind==='bolt'){
        circle(x, f.y, 4.4, C.steelLight, withAlpha(C.ink,0.5), 1.2, 0.2);
        line([[x-8,f.y-8],[x-1,f.y-1]], C.tension, 2.2, 0.2);
      } else {
        // scour pocket: the bed washed out from around the footing
        poly([[x-42,f.y],[x-16,f.y+26],[x+16,f.y+26],[x+42,f.y]],
             withAlpha('#7c6a52',0.5), withAlpha(C.ink,0.25), 1.2, 0.14);
        circle(x-24, f.y+14, 3, withAlpha('#ffffff',0.35), null, 0, 0.15);
      }
      // a pulsing ring so the eye lands on it
      const pr = 12 + 8*Math.sin(t*4 + f.d);
      circle(x, f.y+8, pr, null, withAlpha(C.tension, 0.55*(1-Math.sin(t*4+f.d)*0.3)), 2.2, 0.205);
      const labY = f.kind==='scour' ? f.y+52 : f.y-40;
      label(f.label, f.kind==='scour' ? x+120 : x, labY, '#fff', 0.22, f.kind==='scour'?10.5:11);
      ctx.restore();
    }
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
    D.textScreen('INSPECTION CHECKLIST', D.WIDTH-176, 96, {size:13, color:withAlpha(C.ink,0.55), align:'center'});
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
    // a river valley behind, so "above the river" is describing a place
    D.hills(520, 34, 3.7, '#a8bcc7', -0.42, 70);
    poly([[-760,760],[-760,548],[760,548],[760,760]], withAlpha('#5f93b8',0.66), null, 0, -0.2);
    for (let i=0;i<13;i++){
      const x=-740+i*120, y=566+Math.sin(i*1.7)*5;
      line([[x,y],[x+84,y]], withAlpha('#ffffff',0.16), 2.2, -0.19);
    }
    // the bridge itself: deck, piers, parapet, lamps, traffic
    heroBridge(0, 468, 430, {depth:0.1, towers:false, t});
    for (const px of [-250,-60,150,320]){
      line([[px,470],[px,548]], C.concreteMid, 15, 0.11);
      D.groundShadow(px, 552, 34, 7, 0.16, 0.11);
    }
    line([[-430,450],[430,450]], C.concreteLight||C.concrete, 2.6, 0.12);
    for (let x=-420;x<=420;x+=60) line([[x,450],[x,462]], withAlpha(C.ink,0.26), 1.6, 0.12);
    for (const lx of [-330,-110,110,330]){
      line([[lx,450],[lx,412]], C.steelDark, 2.6, 0.12);
      line([[lx,412],[lx+11,412]], C.steelDark, 2.2, 0.12);
      circle(lx+13, 410, 3, withAlpha(C.amberLight,0.95), null, 0, 0.125);
    }
    for (let i=0;i<3;i++)
      vehicle(i===1?'truck':'car', -300+i*300+((t*70)%120), 456, 0.8,
              {depth:0.115, squash:0.18, t});
    // a barge slipping under the deck, to sell "above the river"
    {
      const bx=-30+Math.sin(t*0.4)*70;
      poly([[bx-66,562],[bx-58,542],[bx+52,542],[bx+60,562]], '#7d94a4',
           withAlpha('#2c4453',0.7), 1.6, 0.06);
      poly([[bx-58,542],[bx-52,534],[bx+46,534],[bx+52,542]], withAlpha('#e8eef4',0.9), null, 0, 0.062);
      for (let k=0;k<3;k++)
        poly([[bx-44+k*32,534],[bx-44+k*32,514],[bx-22+k*32,514],[bx-22+k*32,534]],
             withAlpha(k%2?'#cf6a56':'#2f6f8a',0.92), null, 0, 0.064);
      poly([[bx+6,534],[bx+6,508],[bx+30,508],[bx+30,534]], withAlpha('#dfe8f0',0.92), null, 0, 0.066);
      line([[bx+18,508],[bx+18,494]], withAlpha(C.ink,0.5), 2, 0.066);
      for (let k=0;k<3;k++)
        line([[bx-96-k*16,566],[bx-68-k*16,566]], withAlpha('#ffffff',0.34-k*0.08), 2, 0.055);
      D.groundShadow(bx, 566, 66, 8, 0.18, 0.058);
    }
    // five callouts in a shallow fan, each pointing at the part it names
    const items=[
      {lbl:'SHAPE DISTRIBUTES',    x:-436, y:258, ax:-320, ay:452},
      {lbl:'CONNECTIONS',          x:-218, y:196, ax:-150, ay:452},
      {lbl:'TRUSSES TRANSFER',     x:   0, y:186, ax:  20, ay:452},
      {lbl:'TENSION + COMPRESSION',x: 238, y:206, ax: 180, ay:452},
      {lbl:'FOUNDATIONS',          x: 442, y:268, ax: 330, ay:534},
      {lbl:'INSPECTIONS',          x:-104, y:318, ax: -60, ay:452},
    ];
    items.forEach((it,i)=>{
      const a=clamp(shot.p*5.4-i*0.9);
      if(a<=0) return;
      ctx.save(); ctx.globalAlpha=a;
      line([[it.x,it.y+16],[it.ax,it.ay]], withAlpha(C.amberDeep,0.65), 2.2, 0.12);
      circle(it.ax,it.ay,5.5,C.amberDeep,withAlpha('#ffffff',0.6),1.4,0.13);
      circle(it.x,it.y,20, withAlpha(C.amber,0.16), null, 0, 0.19);
      circle(it.x,it.y,11,C.amber,C.ink,1.6,0.2);
      circle(it.x-3,it.y-3,3, withAlpha('#ffffff',0.7), null, 0, 0.21);
      label(it.lbl, it.x, it.y-38, '#fff', 0.22, 12.5);
      ctx.restore();
    });
    // the road stays above the river
    text('ABOVE THE RIVER', 0, 64, {size:23, color:C.ink, depth:0.15});
    text('NOT INSIDE IT', 0, 660, {size:24, color:'#f7fbfe', depth:0.15});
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
    // the far half of the card was an empty blue band: fill it with the city's
    // reflection, a moored boat and the chop off the embankment
    for(let i=0;i<16;i++){
      const x=-620+i*84, h=40+((i*97)%120);
      const w=22+((i*31)%16);
      for(let k=0;k<4;k++){
        const yy=566+k*15+((i*7+k*5)%7);
        const wob=Math.sin(t*1.6+i*0.7+k)*3;
        line([[x-w+wob,yy],[x+w+wob,yy]], withAlpha('#22314d',0.20-k*0.035), 3.4, -0.09);
      }
    }
    // embankment edge and its shadow on the water
    line([[-660,562],[660,562]], withAlpha('#f0dcb4',0.5), 3, -0.12);
    line([[-660,570],[660,570]], withAlpha('#1b2a44',0.30), 5, -0.11);
    // a moored boat with a mast, plus its reflection
    {
      const bx=-250+Math.sin(t*0.3)*14, by=632+Math.sin(t*0.9)*2;
      poly([[bx-58,by],[bx-42,by+18],[bx+46,by+18],[bx+58,by]], '#2f4560',
           withAlpha('#16233b',0.8), 1.6, -0.06);
      poly([[bx-38,by],[bx-38,by-8],[bx+34,by-8],[bx+34,by]], '#3d5a78', null, 0, -0.058);
      line([[bx-2,by-8],[bx-2,by-96]], withAlpha('#22314d',0.9), 3, -0.058);
      poly([[bx,by-92],[bx,by-34],[bx+40,by-38]], withAlpha('#f2e4c8',0.72), null, 0, -0.057);
      for(let k=0;k<3;k++)
        line([[bx-52-k*6,by+24+k*10],[bx+52+k*6,by+24+k*10]], withAlpha('#1b2a44',0.16-k*0.03), 2.4, -0.055);
    }
    // chop lines drifting across the open water
    for(let i=0;i<7;i++){
      const yy=590+i*20, ph=(t*0.35+i*0.13)%1;
      const x0=-680+ph*1360;
      line([[x0,yy],[x0+120,yy]], withAlpha('#dcebf6',0.16), 3, -0.07);
    }
    // warm rim light under the sun, feathered by hand so it has no hard edge
    for(let k=0;k<9;k++){
      const w=190-k*17;
      poly([[270-w,566],[270+w,566],[270+w*0.55,700],[270-w*0.55,700]],
           withAlpha('#f4c98a',0.030), null, 0, -0.075+k*0.0004);
    }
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
      const s=104, pad=26;
      const bx=D.WIDTH-pad-s+(1-easeOut(la))*70, by=D.HEIGHT-pad-s+(1-easeOut(la))*70;
      ctx.save();
      ctx.globalAlpha=easeOut(la)*0.97;
      // soft shadow, so the bug reads on the water as well as on the skyline
      ctx.shadowColor='rgba(8,14,26,0.45)'; ctx.shadowBlur=14; ctx.shadowOffsetY=3;
      ctx.drawImage(shot.logo, bx, by, s, s);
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
  framings:[{x:0,y:10,zoom:1.02},{x:-60,y:20,zoom:1.14},{x:50,y:0,zoom:1.06}],
  draw(ctx,t,shot){
    sky(); clouds(150,-0.6,t,3,0.55);
    D.hills(330,42,3.1,C.hillFar,-0.72,86);
    D.hills(362,30,7.4,C.hillMid,-0.55,76);
    const dy=330,L=-1300,R=1300;
    water(430,t,{depth:0.25,calm:0.6, h:900});
    // a moored barge off to one side, and a few gulls
    {
      const bx0=-560, by0=478;
      poly([[bx0-70,by0],[bx0-62,by0-18],[bx0+56,by0-18],[bx0+64,by0]], withAlpha('#41525f',0.92), null, 0, 0.13);
      for (let k=0;k<3;k++)
        poly([[bx0-46+k*34,by0-18],[bx0-46+k*34,by0-38],[bx0-24+k*34,by0-38],[bx0-24+k*34,by0-18]],
             withAlpha(k%2?'#cf6a56':'#3f7a8e',0.9), null, 0, 0.135);
      for (let i=0;i<3;i++){
        const gx=-240+i*90+Math.sin(t*1.5+i)*12, gy=250+i*16;
        line([[gx-8,gy],[gx,gy-5],[gx+8,gy]], withAlpha(C.ink,0.35), 1.8, 0.1);
      }
    }
    // the girder and deck the car is loading, in section
    for (let i=0;i<5;i++) pier(-1040+i*520, dy+18, dy+150, 30,{depth:0.15});
    for (let i=0;i<6;i++)
      line([[L+i*230, dy+96],[L+i*230+140, dy+96]], withAlpha('#ffffff',0.18), 2.4, 0.14);
    deck(-1300,1300,dy,{depth:0.15, thick:20});
    girder(-1270,1270, dy+30,{depth:0.15});
    const cycle=(t*0.55)%1;
    const x=mix(-330, 330, cycle);
    vehicle('car', x, dy-22, 1.9, {depth:0.2, squash:0.5, t});
    // "then another": a second car enters as the first leaves
    const cycle2=(cycle+0.55)%1;
    vehicle('suv', mix(-330, 330, cycle2), dy-22, 1.75, {depth:0.2, squash:0.5, t});
    // lane markings and kerb ticks, so the deck reads as a road
    for (let i2=0;i2<26;i2++)
      line([[-1300+i2*104, dy-4],[-1300+i2*104+52, dy-4]], withAlpha('#ffffff',0.3), 3, 0.17);
    for (let i2=0;i2<33;i2++)
      line([[-1300+i2*80, dy-30],[-1300+i2*80, dy-14]], withAlpha(C.ink,0.18), 2, 0.16);
    // speed streaks trail the car
    for (let i=0;i<5;i++) line([[x-190-i*40, dy-40-i*9],[x-110-i*40, dy-40-i*9]],
      withAlpha(C.ink,0.12), 3.4, 0.2);
    // Force arrows and labels only on the closing revisit (t0 > 560 s): at the
    // opening the narrator has not introduced forces yet — "a car drives past"
    // should just be a car driving past.
    if (shot.t0 > 560){
      arrow(x, dy+72, 0, 58, withAlpha(C.compression,0.9), 7, 0.25);
      label('THE CAR PUSHES DOWN', x, dy+120, '#fff', 0.28, 13);
      for (let i=0;i<5;i++){
        const px = -1040+i*520;
        arrow(px, dy+150, 0, -76, withAlpha(C.okay,0.95), 9, 0.26);
      }
      label('THE PIERS PUSH BACK UP', -430, dy+186, '#fff', 0.26, 13);
    }
    for (let i=0;i<11;i++){
      const rx = -1200+i*240, ry = dy+90+((i*37)%40);
      line([[rx,ry],[rx+120,ry]], withAlpha('#ffffff',0.20), 2.4, 0.14);
    }
    // ripples across the whole lower frame, so the water is not a flat wash
    for (let i=0;i<13;i++){
      const ry = 470+i*40, off = (i*97+t*8)%180;
      for (let k=0;k<7;k++)
        line([[-1300+k*260+off, ry],[-1300+k*260+off+90, ry]], withAlpha('#ffffff',0.10+((i%3)*0.02)), 2.2, -0.05);
    }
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
    for (let i=0;i<5;i++){
      const px = L+(R-L)*(i+0.5)/5;
      pier(px, dy+100, dy+300, 30,{depth:0.12});
      // pier caps, and reflection streaks on the water
      box(px, dy+152, 48, 16, C.concreteDark,
        {top:shade(C.concreteMid,0.08), side:shade(C.concreteDark,-0.2), sideW:8, sideH:5,
         stroke:withAlpha(C.ink,0.32), lw:1.1, depth:0.122});
      for (let k=0;k<5;k++)
        line([[px-14,dy+232+k*12],[px+14,dy+232+k*12]], withAlpha('#ffffff',0.16-k*0.025), 3, 0.118);
      D.groundShadow(px, 432, 46, 9, 0.16, 0.118);
    }
    for (let i=0;i<7;i++)
      line([[L+i*190,dy-30],[L+i*190+90,dy-30]], withAlpha('#ffffff',0.22), 2, 0.115);
    for (let i=0;i<4;i++){
      const x=((i*340 + t*120) % 1300)-650;
      vehicle(i%2?'car':'truck', x, dy-14, 0.95, {depth:0.12, squash:0.3, t});
    }
    // measurement callout: the platform is thin relative to what it carries
    if (shot.p>0.25){
      const a=clamp((shot.p-0.25)/0.3);
      ctx.save(); ctx.globalAlpha=a;
      // dashes drawn as short segments: setLineDash crashes this canvas build
      for (let k=0;k<8;k++){
        const yy = dy-40+k*18;
        for (const xx of [-470,470])
          line([[xx,yy],[xx,yy+10]], C.tension, 2.5, 0.14);
      }
      for (const xx of [-470,470]){
        line([[xx,dy-40],[xx+34,dy-40]], C.tension, 2.5, 0.14);
        line([[xx,dy+100],[xx+34,dy+100]], C.tension, 2.5, 0.14);
      }
      D.text('2.4 m DEEP', -470+112, dy+96, {size:13, color:withAlpha(C.tension,0.95), depth:0.14});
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
    // a slow freight on the far side of the deck: drawn at a nearer depth than
    // the road traffic, so the cars and lorries pass in front of it
    {
      line([[-700,dy-12],[700,dy-12]], withAlpha(C.ink,0.5), 3, 0.086);
      for (let i=0;i<50;i++)
        line([[-700+i*28,dy-12],[-700+i*28,dy-6]], withAlpha(C.ink,0.26), 2, 0.0865);
      const span=1320, run=((t*88)%span);
      const x0=-span/2 - 260 + run;
      const ty=dy-46;                        // far lane of the same deck
      const cars=[{x:0,w:112,kind:'engine'},{x:126,w:104},{x:238,w:104},{x:350,w:104}];
      for (const c of cars){
        const cx4=x0+c.x;
        if (cx4<-720||cx4>720) continue;
        // body
        roundRect(cx4+c.w/2, ty-18, c.w, 36, 4, c.kind==='engine'?'#3c4a58':'#c6cfd8',
                  withAlpha(C.ink,0.7), 1.5, 0.088);
        // a slightly domed roof, so it is a carriage and not a crate
        poly([[cx4+6,ty-36],[cx4+c.w-6,ty-36],[cx4+c.w-14,ty-42],[cx4+14,ty-42]],
             shade(c.kind==='engine'?'#3c4a58':'#b9c3cd',-0.12), null, 0, 0.0875);
        // roof stripe and window band
        line([[cx4+6, ty-30],[cx4+c.w-6, ty-30]], withAlpha('#ffffff',0.28), 2, 0.089);
        for (let w=0;w<5;w++)
          roundRect(cx4+14+w*19, ty-26, 12, 11, 2, withAlpha('#2f3b4d',0.7), null, 0, 0.09);
        // underframe and wheels on the rail head
        line([[cx4+4, ty+2],[cx4+c.w-4, ty+2]], withAlpha(C.ink,0.5), 3, 0.0905);
        for (const wx of [0.22,0.78])
          circle(cx4+wx*c.w, ty+10, 6, withAlpha(C.ink,0.9), null, 0, 0.091);
        if (c.kind==='engine'){
          roundRect(cx4+8, ty-58, 24, 18, 3, '#39485a', withAlpha(C.ink,0.55), 1.4, 0.092);
          circle(cx4+20, ty-64, 4.5, withAlpha('#ffe4a8',0.95), null, 0, 0.093);
          for (let k=0;k<4;k++){
            const u=(t*0.5+k/4)%1;
            circle(cx4+18-u*70, ty-72-u*26, 4+u*10, withAlpha('#ffffff',0.24*(1-u)), null, 0, 0.094);
          }
        }
      }
    }
    label('AND SOMETIMES A TRAIN', -420, 296, '#fff', 0.3, 13);
    line([[-388, 310],[-430, 350]], withAlpha(C.ink,0.4), 1.8, 0.31);
    // a barge working the river, well below the crossing
    {
      const bx3=-150+Math.sin(t*0.35)*110;
      poly([[bx3-58,576],[bx3-46,554],[bx3+46,554],[bx3+58,576]], '#7d94a4',
           withAlpha('#2c4453',0.75), 1.6, 0.4);
      poly([[bx3-46,554],[bx3-40,548],[bx3+40,548],[bx3+46,554]], '#e8eef4', null, 0, 0.41);
      for (let k=0;k<3;k++)
        poly([[bx3-34+k*26,548],[bx3-34+k*26,528],[bx3-16+k*26,528],[bx3-16+k*26,548]],
             withAlpha(k%2?'#cf6a56':'#2f6f8a',0.9), null, 0, 0.42);
      for (let k=0;k<3;k++)
        line([[bx3-74-k*14,582],[bx3-50-k*14,582]], withAlpha('#ffffff',0.32-k*0.08), 2.4, 0.43);
    }
    // sag exaggeration under density
    // sag curve, dashed by hand (setLineDash crashes this canvas build)
    for (let i=0;i<40;i+=2){
      const pts=[];
      for (let k=0;k<=2;k++){
        const u=(i+k)/40, xx=L+(R-L)*u;
        const y=dy+34+Math.sin(u*Math.PI)*26*(0.6+0.4*Math.sin(t*1.4));
        pts.push([xx,y]);
      }
      line(pts, withAlpha(C.tension,0.55), 4, 0.1);
    }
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
      D.textScreen('SUPERHERO METAL?', D.WIDTH/2, 640, {size:34, color:C.inkSoft, align:'center'});
      ctx.strokeStyle=C.tension; ctx.lineWidth=8;
      ctx.beginPath(); ctx.moveTo(D.WIDTH/2-228,640); ctx.lineTo(D.WIDTH/2+228,640); ctx.stroke();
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
    for (let k=0;k<14;k++)
      line([[-124+k*19,sy],[-124+k*19+11,sy]], withAlpha(C.compression,0.6), 2.6, 0.25);
    // a glowing band behind the scan, so the sweep reads at small size
    poly([[-128,sy-4],[128,sy-4],[128,sy+4],[-128,sy+4]], withAlpha(C.compression,0.16), null, 0, 0.24);
    label('X-RAY', -206, bot-132, '#fff', 0.25, 14);
    // the pier needed a base and something above it to be a pier
    box(x, top-30, 190, 34, C.concreteDark,
      {top:shade(C.concreteMid,0.1), side:shade(C.concreteDark,-0.24), sideW:16, sideH:9,
       stroke:withAlpha(C.ink,0.4), lw:1.4, depth:0.14});
    deck(-520, 520, top-52, {depth:0.13, thick:14});
    for (let i=0;i<4;i++)
      vehicle(i%2?'truck':'car', -400+i*260+((t*70)%120), top-70, 0.82, {depth:0.135, squash:0.2, t});
    box(x, bot+22, 220, 40, C.concreteDark,
      {top:shade(C.concreteMid,0.08), side:shade(C.concreteDark,-0.26), sideW:18, sideH:10,
       stroke:withAlpha(C.ink,0.4), lw:1.4, depth:0.13});
    for (let i=0;i<5;i++)
      line([[-108+i*54, bot-10],[ -108+i*54, bot+8]], withAlpha(C.ink,0.14), 1.8, 0.16);
    // magnified fibre inside the ring, clipped to the lens
    {
      const P3=D.ctx(); const [lx0,ly0]=D.p(190,400,0.3); const RR=D.sc(78,0.3);
      P3.save(); P3.beginPath(); P3.arc(lx0,ly0,RR,0,TAU); P3.clip();
      P3.fillStyle='rgba(255,255,255,0.55)'; P3.fillRect(lx0-RR,ly0-RR,RR*2,RR*2);
      for (let i=-1;i<=1;i++){
        const g2=P3.createLinearGradient(lx0-RR,0,lx0+RR,0);
        g2.addColorStop(0,shade(C.tension,-0.28)); g2.addColorStop(0.5,shade(C.tension,0.24)); g2.addColorStop(1,shade(C.tension,-0.28));
        P3.fillStyle=g2;
        P3.beginPath(); P3.ellipse(lx0, ly0+i*46*pump, RR*0.86, 17*pump, 0, 0, TAU); P3.fill();
        P3.strokeStyle=shade(C.tension,-0.45); P3.lineWidth=1.8; P3.stroke();
      }
      P3.strokeStyle='rgba(40,32,20,0.20)'; P3.lineWidth=2;
      for (let i=0;i<4;i++){
        P3.beginPath(); P3.moveTo(lx0-RR, ly0-18+i*13); P3.lineTo(lx0+RR, ly0-18+i*13); P3.stroke();
      }
      P3.restore();
    }
    // magnifier ring, with a highlight arc so it reads as glass
    circle(190, 400, 78, withAlpha('#ffffff',0.10), C.ink, 4, 0.3);
    line([[190-52,400-50],[190-34,400-62]], withAlpha('#ffffff',0.7), 4, 0.305);
    line([[190-62,400-16],[190-58,400-38]], withAlpha('#ffffff',0.5), 3, 0.305);
    // a leader from the ring to the fibres it is magnifying
    D.leader([190-78, 400-30], [64, 300], withAlpha(C.ink,0.5), 0.3);
    const a=clamp((shot.p-0.2)/0.3);
    if(a>0){ ctx.save(); ctx.globalAlpha=a;
      D.textScreen('SECRET MUSCLES?', D.WIDTH/2, 640, {size:34, color:C.inkSoft, align:'center'});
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
    const deckY=250, groundY=596, L=-520, R=520;
    // the ground, in a thin section so the piers are founded
    poly([[L-90,groundY],[R+90,groundY],[R+90,700],[L-90,700]], withAlpha('#cdbfa5',0.85), null, 0, 0.06);
    line([[L-90,groundY],[R+90,groundY]], withAlpha(C.ink,0.26), 2.6, 0.065);
    for (let i=0;i<26;i++){
      const gx=L-70+((i*61)%1180);
      line([[gx,groundY-4],[gx-4,groundY-16]], withAlpha('#7f9160',0.45), 2, 0.066);
    }
    // deck + traffic: what the four are actually holding
    box(0, deckY, 1240, 24, C.concreteMid,
      {top:shade(C.concreteMid,0.16), side:shade(C.concreteDark,-0.22), sideW:18, sideH:10,
       stroke:withAlpha(C.ink,0.35), lw:1.4, depth:0.1});
    line([[-620,deckY-18],[620,deckY-18]], withAlpha(C.ink,0.3), 2.6, 0.105);
    for (let x=-620;x<=620;x+=40) line([[x,deckY-18],[x,deckY-8]], withAlpha(C.ink,0.22), 1.8, 0.105);
    vehicle('truck', 90, deckY-34, 0.72, {depth:0.11});
    vehicle('car', -390, deckY-32, 0.7, {depth:0.11});
    vehicle('car', 400, deckY-32, 0.7, {depth:0.11});
    // callout in the empty margin, pointing at the deck rather than the piers
    label('THE LOAD THEY CARRY', -436, 172, '#fff', 0.2, 12);
    line([[-436, 186],[-470, deckY-40]], withAlpha(C.ink,0.4), 1.6, 0.115);

    // four supports, each a concrete character, each taking a quarter
    const xs=[-420,-150,150,420];
    const press=1+Math.sin(t*1.7)*0.02;
    xs.forEach((x,i)=>{
      const topY=deckY+26, botY=groundY-6;
      // the column
      box(x, (topY+botY)/2, 62, botY-topY, C.concreteMid,
        {top:shade(C.concreteMid,0.12), side:shade(C.concreteDark,-0.24), sideW:14, sideH:9,
         stroke:withAlpha(C.ink,0.32), lw:1.4, depth:0.2});
      // bearing pad + capital
      box(x, topY+8, 78, 14, C.concreteDark,
        {top:shade(C.concreteMid,0.22), side:shade(C.concreteDark,-0.2), sideW:10, sideH:6,
         stroke:withAlpha(C.ink,0.3), lw:1.2, depth:0.21});
      // footing
      box(x, botY+6, 96, 18, C.concreteDark,
        {top:shade(C.concreteMid,0.1), side:shade(C.concreteDark,-0.26), sideW:12, sideH:7,
         stroke:withAlpha(C.ink,0.3), lw:1.2, depth:0.19});
      D.groundShadow(x, groundY+12, 62, 10, 0.14, 0.15);
      // a face in the middle of the shaft, plus arms braced against the deck
      const fy=topY+140;
      circle(x-11, fy-6, 4, C.ink, null, 0, 0.22);
      circle(x+11, fy-6, 4, C.ink, null, 0, 0.22);
      // a straining mouth, and a sweat bead on the ends
      const grit=0.5+0.5*Math.sin(t*3+i);
      line([[x-13, fy+16],[x-4, fy+10+grit*3],[x+5, fy+16],[x+14, fy+10-grit*3]], C.ink, 2.6, 0.22);
      for (const sgn of [-1,1]){
        line([[x+sgn*31, fy+34],[x+sgn*58, fy-26]], withAlpha(C.steelDark,0.9), 9, 0.215);
        circle(x+sgn*61, fy-32, 7, '#f2d8bb', withAlpha(C.ink,0.35), 1.2, 0.216);
      }
      // the share it is taking, as a counter over its head
      const share=1000;
      label(`${share} t`, x, fy-96, '#fff', 0.23, 13);
      // a load arrow running up the shaft
      for (let k=0;k<3;k++){
        const ay=botY-40-k*52;
        arrow(x, ay, 0, -22, withAlpha(C.tension,0.4), 3, 0.205);
      }
    });
    // the sum, stated once
    D.textScreen('SHARED LOAD: 4,000 t', D.WIDTH/2, 664, {size:18, color:C.inkSoft, align:'center'});
    line([[D.WIDTH/2-190, 632],[D.WIDTH/2+190, 632]], withAlpha(C.ink,0.2), 1.8, 0.12);
    // "instead of passing a football" — they pass one anyway, hand to hand
    {
      const hop = (t*0.62) % 4;              // four hops across four piers
      const i0 = Math.min(3, Math.floor(hop)), f = hop - i0;
      const i1 = Math.min(3, i0+1);
      const hx0 = xs[i0] + (i1>i0 ? 61 : -61), hx1 = xs[i1] - (i1>i0 ? 61 : -61);
      const fy = 250 + 26 + 140;              // deckY + capital + face height
      const bx = mix(hx0, hx1, f), by = (fy-32) - Math.sin(f*Math.PI)*96;
      // little arc trail so the pass reads as a throw
      for (let k=1;k<=4;k++){
        const fk = Math.max(0, f-k*0.09);
        const tx0 = mix(hx0, hx1, fk), ty0 = (fy-32) - Math.sin(fk*Math.PI)*96;
        circle(tx0, ty0, 11-k*1.6, withAlpha(C.ink, 0.16-k*0.03), null, 0, 0.3);
      }
      circle(bx, by, 13, '#f5f1e6', withAlpha(C.ink,0.75), 2, 0.31);
      for (let k=0;k<5;k++){
        const a = k/5*TAU + t*6;
        circle(bx+Math.cos(a)*6, by+Math.sin(a)*6, 3.2, withAlpha(C.ink,0.85), null, 0, 0.312);
      }
    }
  }
};

// playful scenes live in their own module and are re-exported here
export * from './extra.js';
export * from './extra2.js';
