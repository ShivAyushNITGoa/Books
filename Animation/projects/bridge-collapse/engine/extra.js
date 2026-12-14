// Playful scenes. One per joke or aside in the script. Keeping them in their own
// module makes the gag reel easy to audit: every entry below answers a specific
// line of narration, and the beat table is the only place that maps line -> scene.
import {C} from './palette.js';
import {clamp, mix, easeOut, easeInOut} from './camera.js';
import * as D from './draw.js';
import * as S from './shapes.js';
import * as BD from './backdrop.js';

const {poly, line, circle, box, roundRect, text, label, shade, withAlpha, arrow, vehicle, hand, water, deck, pier} = S;
const TAU = Math.PI*2;
const plate = (tint='#f8a72b') => BD.paperPlate({tint});

/* ---------------------------------------------------------------- a car on a road in the sky */
export const openCliffs = {
  part:'open', profile:{min:2.2,target:3.2,max:6.0},
  framings:[{x:0,y:-14,zoom:1.0},{x:-90,y:-30,zoom:1.12},{x:80,y:-6,zoom:1.05}],
  draw(ctx,t,shot){
    D.skyGradient('#c4daef', '#f0f4ee');
    // ---- the valley floor, seen between the two cliffs. Lifted into frame so
    // the gap reads as a real gorge with a river far below (parallax depths
    // keep the layers sliding at different rates under the camera drift).
    D.hills(496, 58, 4.1, '#c8d9e3', -0.5, 150);      // far haze ridge
    D.hills(548, 46, 7.3, '#aec3d0', -0.36, 130);     // mid ridge
    water(596, t, {depth:-0.2, calm:0.4, h:520, color:'#6d95b3'});
    D.hills(648, 40, 9.9, '#93aebd', -0.06, 110);     // near bank closes the bottom
    D.hills(706, 46, 12.7, '#7f9aab', 0.06, 130);      // foreground bank, so the river never ends in a line
    // a tiny boat far below, for scale (and a smile)
    {
      const bx = -40 + Math.sin(t*0.24)*60;
      poly([[bx-26,616],[bx-18,626],[bx+18,626],[bx+26,616]], '#43596e',
           withAlpha('#26384a',0.8), 1.4, -0.18);
      line([[bx,616],[bx,600]], withAlpha('#26384a',0.9), 2, -0.18);
      poly([[bx,600],[bx+14,608],[bx,608]], '#f2e4c8', null, 0, -0.178);
      for (let k=0;k<2;k++)
        line([[bx-40-k*12,632+k*7],[bx+40+k*12,632+k*7]], withAlpha('#ffffff',0.22-k*0.07), 2.2, -0.17);
    }

    // ---- the two cliff walls
    const cliff = (side)=>{          // side = -1 (left cliff) or +1 (right cliff)
      const outer = side*1500;        // runs off the edge of frame
      const inner = side*352;         // the cliff face that looks over the gap
      const face  = -side;            // toward the middle of the shot
      const pts = [[outer,800],[outer,300],[inner,300],
                   [inner+face*14,346],[inner-face*6,420],[inner+face*20,500],
                   [inner-face*2,570],[inner+face*26,660],[inner-face*4,800]];
      poly(pts, C.hillMid, withAlpha(C.ink,0.34), 1.8, 0.12);
      // sunlit lip of the plateau
      poly([[outer,300],[inner,300],[inner+face*74,336],[inner+face*260,332],[outer,332]],
           withAlpha('#ffffff',0.26), null, 0, 0.12);
      // shadowed strata down the face
      for (let i=0;i<11;i++){
        const yy = 330 + i*42;
        const wob = 14 + ((i*37)%23);
        poly([[inner+face*wob,yy],[inner,yy],[inner-face*6,yy+30],[inner+face*wob,yy+30]],
             withAlpha(C.hillNear, i%2?0.30:0.15), null, 0, 0.13);
      }
      // boulders at the foot and scrub on the lip
      for (let i=0;i<4;i++)
        circle(inner+face*(64+i*70), 760-i*10, 26-i*3, withAlpha(C.hillNear,0.55), null, 0, 0.14);
      for (let i=0;i<7;i++){
        const x = inner - face*(66+i*92);
        line([[x,300],[x+4,270]], C.hillDark, 3, 0.14);
        circle(x+6, 266, 13, withAlpha(C.hillDark,0.92), null, 0, 0.14);
      }
    };
    cliff(-1); cliff(1);

    // ---- a road that runs out at the edge
    const roadY = 296, deckY = 300;
    for (const sgn of [-1,1]){
      const cx = sgn*880;
      box(cx, roadY, 1060, 26, C.asphalt,
        {top:'#5f656d', side:C.asphaltDark, sideW:26, sideH:14, depth:0.16});
      // kerb
      line([[cx-530, deckY-14],[cx+530, deckY-14]], withAlpha('#ffffff',0.35), 3, 0.16);
      for (let x=cx-520; x<cx+520; x+=56) line([[x,roadY-3],[x+30,roadY-3]], C.roadLine, 3.4, 0.165);
      // chevrons where the tarmac ends
      for (let i=0;i<3;i++)
        line([[sgn*350, roadY-20-i*11],[sgn*398, roadY-36-i*11]], C.tension, 5.5, 0.17);
    }

    // ---- one car that thinks better of it
    const creep = 0.5 + 0.5*Math.sin(t*0.9);
    vehicle('car', -430 - creep*36, roadY-28, 1.0, {depth:0.2, squash:0.2, t});
    for (let i=0;i<3;i++){
      const u=(t*0.8+i*0.33)%1;
      circle(-472+u*38, roadY-62+u*46, 4.2, withAlpha(C.compression,0.7), null, 0, 0.3);
    }
    label('A ROAD IN THE AIR', 0, 152, '#fff', 0.1, 15);
  }
};

/* ------------------------------------------------------------- the bridge gives up and quits */
export const openQuit = {
  part:'open', profile:{min:2.0,target:2.8,max:5.0},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-10,zoom:1.14}],
  draw(ctx,t,shot){
    plate('#d94f45');
    const dy=372, waterY=566, L=-500, R=500;
    const give = easeInOut(clamp((shot.p-0.12)/0.5));   // 0..1 as it gives up
    // the river it has decided it no longer wants to span
    water(waterY, t, {depth:0.2, calm:0.8, h:900});
    line([[-660,waterY],[660,waterY]], withAlpha('#ffffff',0.26), 2.4, 0.05);
    for (let i=0;i<6;i++){
      const u=(t*0.3+i*0.17)%1;
      line([[-620+u*1240, waterY+26+i*22],[-560+u*1240, waterY+26+i*22]],
           withAlpha('#dcebf6',0.13), 3, 0.052);
    }
    // the deck bows: centre-line of the span, sagging more as it gives up
    const TH=34;
    const midY=(x)=> dy + give*26*(1-Math.pow(Math.abs(x)/R,2));
    const pierXs=[-400,-140,140,400];
    // piers, planted in the river, each carrying a bearing under the deck
    for (const x of pierXs){
      const topY = midY(x)+TH/2+12;
      box(x, (topY+700)/2, 38, 700-topY, C.concreteMid,
        {top:shade(C.concreteMid,0.14), side:shade(C.concreteMid,-0.26), sideW:13, sideH:8,
         stroke:withAlpha(C.ink,0.35), lw:1.4, depth:0.09});
      box(x, topY, 58, 14, C.concreteDark,
        {top:shade(C.concreteMid,0.2), side:shade(C.concreteDark,-0.22), sideW:9, sideH:6,
         stroke:withAlpha(C.ink,0.3), lw:1.2, depth:0.1});
      // splash where the pier meets the river
      for (let k=0;k<2;k++)
        circle(x, waterY+2, 28+k*11, null, withAlpha('#ffffff',0.20-k*0.07), 2, 0.055);
    }
    // the span itself: a polygon so the bow is real, not a rotated straight box
    {
      const pts=[];
      for (let i=0;i<=24;i++){
        const x=L+(R-L)*i/24;
        pts.push([x, midY(x)-TH/2]);
      }
      for (let i=24;i>=0;i--){
        const x=L+(R-L)*i/24;
        pts.push([x, midY(x)+TH/2]);
      }
      poly(pts, C.concreteMid, withAlpha(C.ink,0.4), 1.8, 0.1);
      // asphalt running surface on top, with a kerb line each side
      const top=[];
      for (let i=0;i<=24;i++){
        const x=L+(R-L)*i/24;
        top.push([x, midY(x)-TH/2]);
      }
      // asphalt band as a thick stroke along the bowed centre-line top
      for (let i=0;i<24;i++){
        const x=L+(R-L)*i/24, x2=L+(R-L)*(i+1)/24;
        line([[x,midY(x)-TH/2-6],[x2,midY(x2)-TH/2-6]], '#5f656d', 13, 0.101);
      }
      for (let i=0;i<24;i++){
        const x=L+(R-L)*i/24, x2=L+(R-L)*(i+1)/24;
        line([[x,midY(x)-TH/2-13],[x2,midY(x2)-TH/2-13]], withAlpha('#ffffff',0.36), 2.2, 0.102);
      }
      // a fascia joint every few metres
      for (let x=-460;x<=460;x+=92)
        line([[x, midY(x)+4],[x, midY(x)+TH/2]], withAlpha(C.ink,0.16), 1.6, 0.103);
    }
    // face on the fascia: eyes straddling the top edge, mouth below
    for (const ex of [-64,64]){
      circle(ex, midY(ex)+6, 26, '#f6ece0', C.ink, 3.2, 0.22);
      circle(ex-7, midY(ex)+9, 9, C.ink, null, 0, 0.23);
      line([[ex-25, midY(ex)-2],[ex+22, midY(ex)-10]], C.ink, 5, 0.231);
    }
    // flat mouth, kinked down at one corner
    {
      const p0=[-52, midY(-52)+46], p1=[4, midY(4)+42], p2=[52, midY(52)+50];
      line([p0,p1,p2], C.ink, 6, 0.225);
    }
    // speech bubble, well inside the frame
    const a = clamp((shot.p-0.30)/0.24);
    if (a>0){
      ctx.save(); ctx.globalAlpha = easeOut(a);
      const bx=120, by=176;
      roundRect(bx, by, 400, 140, 24, '#fffdf6', C.ink, 3.2, 0.3);
      poly([[bx-150,by+92],[bx-96,by+84],[bx-124,by+158]], '#fffdf6', C.ink, 3.2, 0.3);
      poly([[bx-148,by+88],[bx-100,by+82],[bx-108,by+94]], '#fffdf6', null, 0, 0.301);
      const [tx,ty] = D.p(bx, by, 0.31);
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillStyle=C.ink; ctx.font='29px "CaptionHeavy"';
      ctx.fillText("You know what?", tx, ty-24);
      ctx.fillStyle=C.tension; ctx.font='31px "CaptionHeavy"';
      ctx.fillText("I'm done.", tx, ty+28);
      ctx.restore();
    }
    // plaster dust shaking off the fascia, and a couple of splinters
    if (shot.p>0.66){
      const u = clamp((shot.p-0.66)/0.34);
      for (let k=0;k<10;k++){
        const sx=-460+k*100, sy=midY(sx)+40+u*u*120+((k*37)%20);
        circle(sx+Math.sin(t*3+k)*3, sy, 2.2, withAlpha(C.concreteDark,0.4*(1-u)), null, 0, 0.24);
      }
      for (let k=0;k<3;k++){
        const yy = midY(-470)-40+k*24;
        line([[-492-u*10, yy],[-470-u*16, yy+12],[-448-u*12, yy-2]],
             withAlpha(C.ink,0.45), 2.4, 0.24);
      }
    }
  }
};

/* --------------------------------------------------------------- "is it superhero metal?" */
export const openSuperMetal = {
  part:'open', profile:{min:1.8,target:2.6,max:4.6},
  framings:[{x:0,y:-20,zoom:1.06},{x:0,y:-30,zoom:1.2}],
  draw(ctx,t,shot){
    plate('#3d7bbf');
    // girder in a hero costume: cape, mask, and a flex-off
    const flex = Math.sin(t*3.2);
    const dy = 380;
    // cape behind
    const P = D.ctx();
    const [cx,cy] = D.p(-260, dy, 0.1);
    P.save();
    P.beginPath();
    P.moveTo(cx, cy-40);
    P.quadraticCurveTo(cx-190 + flex*26, cy+120, cx-90 + flex*16, cy+260);
    P.lineTo(cx+120, cy+230);
    P.quadraticCurveTo(cx+70, cy+90, cx+40, cy-40);
    P.closePath();
    P.fillStyle = '#b83c34'; P.fill();
    P.strokeStyle='rgba(40,20,18,0.55)'; P.lineWidth=3; P.stroke();
    P.restore();
    // the girder as a torso with a mask
    box(0, dy, 520, 96, C.steelMid,
      {top:shade(C.steelMid,0.22), side:shade(C.steelMid,-0.26), sideW:30, sideH:16,
       stroke:withAlpha(C.ink,0.42), lw:1.6, depth:0.1});
    roundRect(-30, dy-34, 190, 56, 24, '#22304d', C.ink, 3, 0.2);
    for (const ex of [-8, 62]) circle(-30+ex, dy-8, 13, '#fff', null, 0, 0.21);
    // flexing bolt arms
    for (const sgn of [-1,1]){
      const [ax,ay] = D.p(sgn*300, dy-10, 0.2);
      P.save(); P.translate(ax,ay); P.rotate(sgn*(flex*0.16));
      P.fillStyle=C.steelLight; P.strokeStyle='rgba(30,36,46,0.5)'; P.lineWidth=3;
      P.beginPath(); P.roundRect(sgn>0?0:-120, -18, 120, 36, 16); P.fill(); P.stroke();
      P.beginPath(); P.ellipse(sgn*30, -6, 40, 26, 0, 0, TAU); P.fillStyle=C.steel; P.fill(); P.stroke();
      P.restore();
    }
    // "HEAVY METAL HERO" comic caption
    BD.starburst(-470, 250, 78, {color:'#f8a72b', spikes:13, rot:t*0.15});
    D.ctx().save();
    const [sx,sy] = D.p(-470,250,0.05);
    D.ctx().fillStyle=C.ink; D.ctx().font='20px "CaptionHeavy"'; D.ctx().textAlign='center';
    D.ctx().fillText('HEAVY', sx, sy-12);
    D.ctx().fillText('METAL', sx, sy+14);
    D.ctx().restore();
    // The joke has to land in order: ask the question, then cross it out,
    // then answer. One alpha fade would show it pre-crossed.
    const askA = clamp((shot.p-0.24)/0.18);
    if (askA>0){
      ctx.save(); ctx.globalAlpha = easeOut(askA);
      D.textScreen('SUPERHERO METAL?', D.WIDTH/2, 96, {size:44, color:C.inkSoft, font:'CaptionHeavy'});
      ctx.restore();
    }
    const strike = clamp((shot.p-0.5)/0.16);   // sweeps left to right
    if (strike>0){
      ctx.save();
      ctx.strokeStyle = C.tension; ctx.lineWidth = 10; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(D.WIDTH/2-260,96);
      ctx.lineTo(D.WIDTH/2-260+520*easeOut(strike),96); ctx.stroke();
      ctx.restore();
    }
    const noA = clamp((shot.p-0.68)/0.14);
    if (noA>0){
      ctx.save(); ctx.globalAlpha = easeOut(noA);
      ctx.fillStyle = C.tension; ctx.font='32px "CaptionHeavy"'; ctx.textAlign='center';
      ctx.fillText('...no', D.WIDTH/2, 146);
      ctx.restore();
    }
  }
};

/* ------------------------------------------------------------- "does it have secret muscles?" */
export const openSecretMuscles = {
  part:'open', profile:{min:1.8,target:2.6,max:4.6},
  framings:[{x:0,y:20,zoom:1.1},{x:0,y:30,zoom:1.26}],
  draw(ctx,t,shot){
    plate('#3d7bbf');
    const top=250, bot=506, x=-150;
    // the river the pier stands in, so the x-ray has a footing to be founded on
    poly([[-660,bot],[660,bot],[660,700],[-660,700]], withAlpha('#5f86a8',0.34), null, 0, 0.05);
    line([[-660,bot],[660,bot]], withAlpha(C.ink,0.22), 2.4, 0.055);
    for(let k=0;k<5;k++)
      line([[-320+k*160,bot+18+k*6],[-220+k*160,bot+18+k*6]], withAlpha('#ffffff',0.16), 2.4, 0.056);
    box(x, bot+16, 214, 30, withAlpha(C.concreteDark,0.55),
      {top:withAlpha(C.concreteMid,0.6), side:withAlpha(C.concreteDark,0.5), sideW:14, sideH:8,
       stroke:withAlpha(C.ink,0.3), lw:1.4, depth:0.06});
    // pier as an x-ray
    S.pier(x, top, bot, 150, {depth:0.1, flare:0.06, color:withAlpha(C.concreteMid,0.30)});
    // muscles inside, flexing out of sync
    const P=D.ctx();
    for (let i=0;i<4;i++){
      const yy = top+54+i*58;
      const pump = 1 + Math.sin(t*4.4+i*0.9)*0.16;
      const [px,py] = D.p(x, yy, 0.2);
      P.save(); P.translate(px,py); P.rotate(Math.sin(t*1.6+i)*0.10);
      P.beginPath(); P.ellipse(0,0, 52*pump, 22*pump, 0, 0, TAU);
      const g = P.createLinearGradient(-46,0,46,0);
      g.addColorStop(0,'#a83c36'); g.addColorStop(0.45,'#e0685f'); g.addColorStop(1,'#a83c36');
      P.fillStyle=g; P.fill();
      P.strokeStyle='rgba(60,24,22,0.6)'; P.lineWidth=2.4; P.stroke();
      // tendon lines
      for (let k=-1;k<=1;k++){
        P.beginPath(); P.moveTo(k*26, -16*pump); P.quadraticCurveTo(k*30, 0, k*26, 16*pump);
        P.strokeStyle='rgba(90,30,28,0.35)'; P.lineWidth=1.6; P.stroke();
      }
      P.restore();
    }
    // scan line sweeping the pier
    const sy = top + ((t*110)%(bot-top));
    for (let k=0;k<9;k++)
      line([[-86+k*20,sy],[-86+k*20+11,sy]], withAlpha('#7fe3ff',0.8), 3, 0.25);
    line([[-86,sy],[86,sy]], withAlpha('#7fe3ff',0.20), 9, 0.25);
    // the deck the pier holds up, with traffic, so this is a pier and not a jar
    deck(-560, 560, top-24, {depth:0.09, thick:14});
    for (let i=0;i<4;i++)
      vehicle(i%2?'truck':'car', -400+i*250+((t*80)%120), top-42, 0.8, {depth:0.095, squash:0.2, t});
    box(x, top-42, 210, 26, C.concreteDark,
      {top:shade(C.concreteMid,0.1), side:shade(C.concreteDark,-0.24), sideW:14, sideH:8,
       stroke:withAlpha(C.ink,0.4), lw:1.4, depth:0.09});
    // x-ray frame + label
    label('X-RAY', x-190, bot+76, '#fff', 0.22, 14);
    // scanned annotation: what the x-ray actually shows
    label('CONCRETE, NOT MUSCLE', 96, bot+76, '#fff', 0.22, 12);
    // magnifier with magnified fibre inside the lens
    {
      const P4=D.ctx(); const [lx0,ly0]=D.p(230,470,0.3); const RR=D.sc(86,0.3);
      P4.save(); P4.beginPath(); P4.arc(lx0,ly0,RR,0,TAU); P4.clip();
      P4.fillStyle='rgba(255,255,255,0.62)'; P4.fillRect(lx0-RR,ly0-RR,RR*2,RR*2);
      for (let i=-1;i<=1;i++){
        const g3=P4.createLinearGradient(lx0-RR,0,lx0+RR,0);
        g3.addColorStop(0,'#a83c36'); g3.addColorStop(0.45,'#e0685f'); g3.addColorStop(1,'#a83c36');
        P4.fillStyle=g3;
        P4.beginPath(); P4.ellipse(lx0, ly0+i*50, RR*0.88, 20, 0, 0, TAU); P4.fill();
        P4.strokeStyle='rgba(60,24,22,0.6)'; P4.lineWidth=2; P4.stroke();
      }
      P4.restore();
    }
    circle(230, 470, 86, withAlpha('#ffffff',0.05), C.ink, 6, 0.3);
    line([[292,530],[352,590]], C.ink, 11, 0.3);
    D.leader([230-70, 470-40], [x+60, 330], withAlpha(C.ink,0.5), 0.3);
    const a = clamp((shot.p-0.24)/0.26);
    if (a>0){
      ctx.save(); ctx.globalAlpha = easeOut(a);
      D.textScreen('SECRET MUSCLES?', D.WIDTH/2, 664, {size:37, color:C.ink, font:'CaptionHeavy'});
      ctx.fillStyle = C.tension; ctx.font='25px "CaptionHeavy"'; ctx.textAlign='center';
      ctx.fillText('...also no', D.WIDTH/2, 696);
      ctx.restore();
    }
  }
};

/* --------------------------------------------------- "convincing gravity to behave" */
export const openGravityBribe = {
  part:'open', profile:{min:1.8,target:2.6,max:4.8},
  framings:[{x:0,y:0,zoom:1.0},{x:-40,y:-10,zoom:1.12}],
  draw(ctx,t,shot){
    plate('#e8873a');
    // gravity as a boulder with a face, being offered a sandwich
    const bob = Math.sin(t*1.6)*4;
    const gy = 414 + bob;
    // boulder
    const P=D.ctx();
    const [bx,by] = D.p(120, gy, 0.12);
    P.save();
    P.beginPath();
    P.moveTo(bx-96, by+70);
    P.quadraticCurveTo(bx-120, by-30, bx-40, by-78);
    P.quadraticCurveTo(bx+50, by-104, bx+96, by-40);
    P.quadraticCurveTo(bx+130, by+40, bx+96, by+72);
    P.closePath();
    P.fillStyle = '#4b5563'; P.fill();
    P.strokeStyle='rgba(24,28,34,0.55)'; P.lineWidth=3; P.stroke();
    P.restore();
    // sleepy eyes + a small smile
    for (const ex of [-40, 24]) { circle(120+ex, gy-40, 13, '#fff', null, 0, 0.16); circle(120+ex+2, gy-38, 6, C.ink, null, 0, 0.17); }
    line([[96, gy+4],[146, gy+2]], C.ink, 4.4, 0.17);
    // museum-style placard, because that is what a boulder with a face deserves
    box(120, 546, 184, 32, '#f7f2e6',
      {top:'#fffdf8', side:'#ded6c4', sideW:9, sideH:5, stroke:withAlpha('#4a2f1c',0.5), lw:1.4, depth:0.2});
    D.text('GRAVITY', 120, 546, {size:15, color:C.ink, depth:0.21});
    // the engineer, holding out a sandwich on a plate
    const ex = -330, ey = 446;
    line([[ex-12,ey],[ex-20,ey+40]], C.ink, 7, 0.3);
    line([[ex+12,ey],[ex+20,ey+40]], C.ink, 7, 0.3);
    roundRect(ex, ey-40, 56, 84, 18, C.amber, C.ink, 2.6, 0.3);
    circle(ex, ey-88, 34, '#f2d8bb', C.ink, 2.6, 0.31);
    for (const [hx,hy,hr] of [[-20,-40,17],[4,-46,18],[26,-38,15]])
      circle(ex+hx, ey-88+hy-58+58, hr, '#2c3550', null, 0, 0.315);
    circle(ex-11, ey-84, 5, C.ink, null, 0, 0.32);
    circle(ex+11, ey-84, 5, C.ink, null, 0, 0.32);
    // arm out with the offering
    const bobArm = Math.sin(t*2.2)*5;
    line([[ex+28,ey-24],[ex+140, ey-58+bobArm]], C.ink, 7, 0.3);
    // sandwich
    const sx0 = ex+180, sy0 = ey-64+bobArm;
    box(sx0, sy0, 78, 14, '#e8c98f', {top:'#f3dcaa', side:'#c9a86a', sideW:8, sideH:5, depth:0.33});
    box(sx0, sy0-9, 74, 7, '#8fbf6a', {top:'#a6d47f', depth:0.335});
    box(sx0, sy0-16, 78, 12, '#e8c98f', {top:'#f3dcae', side:'#c9a86a', sideW:8, sideH:5, depth:0.34});
    // little hearts, because bribery works
    const a = clamp((shot.p-0.3)/0.4);
    if (a>0){
      ctx.save(); ctx.globalAlpha = a;
      for (let i=0;i<4;i++){
        const u = ((t*0.5+i*0.25)%1);
        const [hx,hy] = D.p(sx0-40+i*34, sy0-40-u*90, 0.4);
        ctx.fillStyle = `rgba(217,79,69,${(1-u)*0.8})`;
        ctx.beginPath();
        ctx.arc(hx-6, hy-4, 7, 0, TAU); ctx.arc(hx+6, hy-4, 7, 0, TAU);
        ctx.moveTo(hx-13,hy); ctx.lineTo(hx, hy+16); ctx.lineTo(hx+13,hy);
        ctx.fill();
      }
      ctx.restore();
    }
    label('BEHAVE', -60, 190, '#fff', 0.1, 15);
    // the negotiation needs a room: a floor at foot level, shadows, and a lamp
    poly([[-700,486],[700,486],[700,700],[-700,700]], withAlpha('#c99a63',0.30), null, 0, 0.04);
    line([[-700,486],[700,486]], withAlpha('#4a2f1c',0.4), 2.6, 0.045);
    D.groundShadow(ex, 472, 58, 11, 0.18, 0.05);
    D.groundShadow(120, gy+70, 100, 18, 0.22, 0.16);
    {
      const lx = 20;
      line([[lx,-60],[lx,168]], withAlpha(C.ink,0.5), 2.2, 0.26);
      poly([[lx-38,168],[lx+38,168],[lx+22,200],[lx-22,200]], '#c8552f',
           withAlpha('#4a2f1c',0.4), 1.4, 0.265);
      circle(lx, 202, 7, withAlpha('#ffe9b0',0.95), null, 0, 0.266);
    }
  }
};

/* ------------------------------------------------- the spider the size of a bus */
export const p4Spider = {
  part:'truss', profile:{min:1.9,target:2.8,max:5.0},
  framings:[{x:0,y:40,zoom:1.0},{x:-60,y:50,zoom:1.12}],
  draw(ctx,t,shot){
    D.skyGradient(C.skyTop, C.skyBot);
    // low cloud bank, drawn inline: clouds() lives in scenes.js
    for (let i=0;i<4;i++){
      const bx = -560+i*380 + Math.sin(t*0.12+i)*40, by = 176 + (i%2)*26;
      for (let k=0;k<4;k++){
        const lx=bx+(k-1.5)*54, ly=by-Math.sin(k)*12;
        circle(lx, ly, 30+((k*7)%10), withAlpha('#ffffff',0.55), null, 0, -0.7);
      }
    }
    D.hills(392,56,5.5,C.hillFar,-0.72,86);
    D.hills(430,42,2.6,C.hillMid,-0.56,76);
    water(452,t,{depth:0.12,calm:0.7,h:900});
    const dy=470, L=-560, R=560, top=dy-190, bot=dy-10;
    // the truss stands on two piers, over water, in a valley
    for (const px of [L+120, R-120]){
      pier(px, bot+16, 560, 34, {depth:0.04, color:C.concreteMid});
      D.groundShadow(px, 456, 44, 9, 0.16, 0.045);
    }
    const T = S.trussMembers(L,R,top,bot,12,{depth:0.05});
    S.drawMembers(T.members, {depth:0.05, color:withAlpha(C.steel,0.92), thick:5});
    S.deck(L,R,bot,{depth:0.05, thick:10, rail:false});
    // web strands strung through the truss
    const P=D.ctx();
    P.save();
    for (let i=0;i<10;i++){
      const x0 = L+ (R-L)*(i/10);
      line([[x0,top+8],[x0+90, bot-6]], withAlpha('#ffffff',0.36), 1.5, 0.06);
      line([[x0+90,top+8],[x0, bot-6]], withAlpha('#ffffff',0.28), 1.2, 0.06);
    }
    P.restore();
    // the offender: a bus-sized spider hanging under the deck
    const sway = Math.sin(t*1.1)*0.16;
    const [ax,ay] = D.p(150, bot, 0.12);
    P.save();
    P.strokeStyle = 'rgba(240,246,252,0.85)'; P.lineWidth = 2.6;
    P.beginPath(); P.moveTo(ax,ay); P.lineTo(ax + sway*90, ay+96); P.stroke();
    P.restore();
    // web anchored from the deck down to the spider
    for (const dx of [-64,-22,22,64])
      line([[150+dx*0.7, bot+2],[150+sway*30+dx, bot+96]], withAlpha('#ffffff',0.42), 1.6, 0.11);
    BD.critter(150 + sway*30, bot+126, 3.1, {kind:'spider', depth:0.3, t});
    // a lamp on the deck, and a few birds getting out of the way
    for (const lx2 of [-260, 300]){
      line([[lx2, bot-16],[lx2, bot-64]], C.steelDark, 3, 0.11);
      line([[lx2, bot-64],[lx2+14, bot-64]], C.steelDark, 2.6, 0.11);
      circle(lx2+16, bot-62, 3.4, withAlpha(C.amberLight,0.95), null, 0, 0.115);
    }
    for (let i=0;i<3;i++){
      const bx = -120+i*130+t*14, by = 176+i*22+Math.sin(t*2+i)*4;
      line([[bx-7,by],[bx,by-4],[bx+7,by]], withAlpha(C.ink,0.4), 1.8, 0.08);
    }
    // COMIC label
    BD.kapow('BIG SPIDER', -330, 596, {size:34, color:'#f8a72b', rot:-0.05, alpha:0.95});
    // tiny cars that will not cross
    for (let i=0;i<4;i++){
      const x=-420+i*120;
      vehicle('car', x, bot-22, 0.8, {depth:0.1, squash:0.1, t});
      // hazard lights blinking in a panic
      if (Math.sin(t*8+i) > 0.3) circle(x-26, bot-30, 4.5, C.amberLight, null, 0, 0.12);
    }
    label('TRUSS BRIDGE · NOW OCCUPIED', 0, top-52, '#fff', 0.13, 13);
  }
};

/* ------------------------------------------------ the world's worst music lesson */
export const p5Music = {
  part:'types', profile:{min:2.0,target:3.0,max:6.0},
  framings:[{x:0,y:0,zoom:1.0},{x:-80,y:-20,zoom:1.14},{x:70,y:0,zoom:1.08}],
  draw(ctx,t,shot){
    D.skyGradient('#e9e2d2', '#f6f1e4');
    const dy=430, L=-560, R=560;
    // a cable-stayed bridge drawn as a harp
    box(0, dy-150, 46, 300, C.concreteMid,
      {top:shade(C.concreteMid,0.16), side:shade(C.concreteMid,-0.24), sideW:16, sideH:9,
       stroke:withAlpha(C.ink,0.4), lw:1.6, depth:0.1});
    // mast cap, so the top reads as an end rather than a crop
    box(0, dy-302, 74, 12, shade(C.concreteMid,0.10),
      {top:shade(C.concreteMid,0.22), side:shade(C.concreteMid,-0.2), sideW:9, sideH:5,
       stroke:withAlpha(C.ink,0.4), lw:1.4, depth:0.098});
    S.deck(L,R,dy,{depth:0.1, thick:18});
    const P = D.ctx();
    const notes = [];
    for (const sgn of [-1,1]){
      for (let i=1;i<=7;i++){
        const x = sgn*(120+i*(380/7));
        const y = dy-300 + i*30;
        line([[sgn*24,y],[x, dy-16]], withAlpha(C.steelDark, 0.82), 2.4, 0.12);
        circle(x, dy-16, 3.4, C.steelDark, null, 0, 0.13);
        notes.push([x,y]);
      }
    }
    // strings vibrate when a truck rolls past
    const gate = clamp((shot.p-0.12)/0.4);
    for (let i=0;i<notes.length;i++){
      const [x,y] = notes[i];
      const vib = Math.sin(t*18 + i*0.7) * 7 * gate;
      line([[Math.sign(x)*20, y],[x+ Math.sin(t*14+i)*vib, dy-14]], withAlpha(C.amberLight, 0.55), 1.5, 0.14);
    }
    // a truck that is badly, badly out of time
    const tx = mix(-380, 380, (t*0.35)%1);
    vehicle('truck', tx, dy-26, 1.1, {depth:0.14, squash:Math.abs(Math.sin(t*7))*0.7, t});
    // floating crotchets
    for (let i=0;i<7;i++){
      const u = (t*0.4 + i*0.19)%1;
      const [px,py] = D.p(-420 + i*140, dy-40 - u*230, 0.3);
      P.save(); P.globalAlpha = 0.55*(1-u);
      P.fillStyle = C.inkSoft;
      P.beginPath(); P.ellipse(px, py, 12, 9, -0.35, 0, TAU); P.fill();
      P.fillRect(px+9, py-38, 3.2, 38);
      P.restore();
    }
    BD.kapow('NOBODY PLAY THIS', 0, 62, {size:31, color:'#d94f45', rot:-0.03});
    label('CABLE-STAYED (NOT A HARP)', 0, dy+112, '#fff', 0.16, 14);
  }
};

/* ----------------------------------------------- the wardrobe that will not cope */
export const p7Wardrobe = {
  part:'nature', profile:{min:1.9,target:2.8,max:5.0},
  framings:[{x:0,y:0,zoom:1.02},{x:0,y:-10,zoom:1.16}],
  draw(ctx,t,shot){
    plate('#3d7bbf');
    const creep = clamp((shot.p-0.05)/0.7);
    // bedroom floor, a skirting board and a rug, so the joke has a room
    poly([[-660,600],[660,600],[660,700],[-660,700]], withAlpha('#8d6a44',0.5), null, 0, 0.06);
    line([[-660,600],[660,600]], withAlpha('#3d2a18',0.45), 3, 0.065);
    line([[-660,586],[660,586]], withAlpha('#3d2a18',0.22), 2, 0.065);
    poly([[-60,612],[380,612],[380,690],[-100,690]], withAlpha('#c8552f',0.28), null, 0, 0.062);
    for (let i=0;i<10;i++)
      line([[-50+i*42,612],[-70+i*42,690]], withAlpha('#e8b04a',0.16), 3, 0.0625);
    D.groundShadow(-180, 604, 118, 14, 0.24, 0.13);
    D.groundShadow(150, 604, 62, 12, 0.24, 0.31);
    // a wall with a picture rail and a tiny framed photo
    line([[-660,300],[660,300]], withAlpha('#26456b',0.30), 3, 0.055);
    box(-470, 380, 96, 74, '#f2e4c8',
      {top:'#fbf1dd', side:'#cbb894', sideW:8, sideH:5,
       stroke:withAlpha('#22303f',0.5), lw:2, depth:0.056});
    circle(-470, 386, 18, withAlpha('#5b7fa8',0.8), null, 0, 0.057);
    // a wardrobe and a shirt that no longer fit the person
    const P=D.ctx();
    const wx=-180, wy=430;
    box(wx, wy, 220, 260, '#b98b57',
      {top:'#cda271', side:'#9a7043', sideW:30, sideH:16,
       stroke:'rgba(70,50,30,0.5)', lw:2, depth:0.12});
    line([[wx,wy-128],[wx,wy+128]], withAlpha('#6b4a2c',0.6), 3, 0.13);
    circle(wx-24, wy, 5, '#6b4a2c', null, 0, 0.14);
    circle(wx+24, wy, 5, '#6b4a2c', null, 0, 0.14);
    label('WARDROBE', wx, wy+186, '#fff', 0.16, 14);
    // our unfortunate narrator: bean body, big pale head, thin dark limbs
    const growth = 1 + creep*0.55;
    const ex = 150, baseY = 590;
    const legLen = 120*growth, torsoH = 96, headR = 40;
    const hipY = baseY - legLen;
    const torsoTop = hipY - torsoH;
    const headY = torsoTop - headR - 6;
    // legs: thin tubes that end well above the shoes as he grows
    line([[ex-12, hipY],[ex-16, baseY-14]], C.navy, 13, 0.3);
    line([[ex+12, hipY],[ex+16, baseY-14]], C.navy, 13, 0.3);
    // shoes
    roundRect(ex-17, baseY-6, 22, 13, 6, C.ink, null, 0, 0.32);
    roundRect(ex+4, baseY-6, 22, 13, 6, C.ink, null, 0, 0.32);
    // bare ankle once the trousers are left behind
    if (growth > 1.12){
      roundRect(ex-17, baseY-20, 15, 16, 5, '#f2d8bb', null, 0, 0.305);
      roundRect(ex+3, baseY-20, 15, 16, 5, '#f2d8bb', null, 0, 0.305);
    }
    // torso: same shirt, way too high up now
    roundRect(ex, torsoTop + torsoH*0.5, 76, torsoH, 24, C.amber, C.ink, 2.8, 0.3);
    for (let i=0;i<3;i++) circle(ex, torsoTop+22+i*26, 5, '#fff6e6', C.ink, 1.6, 0.31);
    // head
    circle(ex, headY, headR, '#f2d8bb', C.ink, 2.8, 0.31);
    for (const [hx,hy2,hr] of [[-24,-30,18],[0,-38,20],[24,-30,17],[-36,-12,13],[36,-12,13]])
      circle(ex+hx, headY+hy2, hr, '#2c3550', null, 0, 0.315);
    circle(ex-13, headY+4, 6, C.ink, null, 0, 0.32);
    circle(ex+13, headY+4, 6, C.ink, null, 0, 0.32);
    // bewildered mouth
    { const P2=D.ctx(); const [mx,my]=D.p(ex, headY+22, 0.32);
      P2.save(); P2.strokeStyle=C.ink; P2.lineWidth=3.4;
      P2.beginPath(); P2.arc(mx, my, 9, 0.25, Math.PI-0.25); P2.stroke(); P2.restore(); }
    // buttons pinging off in panic
    for (let i=0;i<3;i++){
      const u = clamp(creep*1.5 - i*0.22);
      if (u<=0.03) continue;
      circle(ex + 40 + u*190, torsoTop + 20 - u*150 + u*u*260, 7, '#fff6e6', C.ink, 1.8, 0.44);
    }
    // height ruler, mounted on the wall at 600, with numbers
    line([[-60,214],[-60,600]], C.inkSoft, 3, 0.1);
    for (let i=0;i<=9;i++){
      line([[-60, 600-i*43],[-34, 600-i*43]], C.inkSoft, 2.4, 0.1);
      if (i%2===0) D.text((i*10)+' cm', 22, 600-i*43, {size:10.5, color:withAlpha(C.ink,0.6), depth:0.1, align:'left'});
    }
    label('MORNING PROBLEM', 150, 128, '#fff', 0.1, 14);
    // the "growing" arrow
    arrow(ex+120, 600, 0, -260*creep, C.tension, 6, 0.34);
  }
};

/* ------------------------------------------------- a truck driver and a speed limit sign */
export const p7SpeedLimit = {
  part:'nature', profile:{min:1.8,target:2.6,max:4.6},
  framings:[{x:0,y:0,zoom:1.05},{x:0,y:0,zoom:1.22}],
  draw(ctx,t,shot){
    D.skyGradient('#f6e2c0','#fbf4e4');
    D.hills(392, 46, 3.7, C.hillFar, -0.75, 80);
    D.hills(424, 30, 7.9, C.hillMid, -0.62, 76);
    // verge, hedge and a couple of far cottages: the road is in a place
    const roadY=520, L=-620,R=620;
    poly([[-640,roadY-64],[640,roadY-64],[640,roadY+210],[-640,roadY+210]], '#b9c49a', null, 0, 0.078);
    for (const [hx,hh] of [[-430,54],[300,46]]){
      poly([[hx-32,roadY-66],[hx-32,roadY-66-hh],[hx,roadY-66-hh-22],[hx+32,roadY-66-hh],[hx+32,roadY-66]], '#ded2bd', null, 0, 0.082);
      for (let k=0;k<3;k++) line([[hx-40,roadY-66-hh+k*6],[hx+40,roadY-66-hh+k*6]], withAlpha('#a8632f',0.5), 2, 0.084);
      line([[hx+10,roadY-66-hh-10],[hx+10,roadY-66-hh-30]], '#9a8574', 5, 0.083);
    }
    // hedge, sitting on the far verge above the road
    for (let i=0;i<30;i++){
      const hx=-640+i*44, hh=9+((i*37)%13);
      circle(hx, roadY-64, hh, withAlpha('#7d9660',0.8), null, 0, 0.08);
    }
    for (let i=0;i<40;i++){
      const gx=-620+((i*53)%1240), gy=roadY+96+((i*31)%80);
      line([[gx,gy],[gx-4,gy-9]], withAlpha('#6f8a52',0.55), 2.2, 0.09);
      line([[gx,gy],[gx+4,gy-8]], withAlpha('#6f8a52',0.55), 2.2, 0.09);
    }
    box(0, roadY, 1240, 120, C.asphalt, {top:'#5b6169', side:C.asphaltDark, sideW:0, sideH:0, depth:0.1});
    line([[-620,roadY-6],[620,roadY-6]], withAlpha('#9aa3ad',0.6), 2.4, 0.105);
    for (let x=-620;x<620;x+=110) line([[x,roadY], [x+52,roadY]], C.roadLine, 6, 0.12);
    // guard rail posts along the near edge
    for (let x=-620;x<620;x+=64){
      line([[x,roadY+42],[x,roadY+62]], withAlpha('#cfd6dd',0.8), 4, 0.115);
      circle(x, roadY+40, 3, withAlpha('#cfd6dd',0.9), null, 0, 0.116);
    }
    // speed limit sign it is ignoring
    const sx=-300, sy=roadY-190;
    box(sx, sy+54, 14, 108, '#8d949e', {depth:0.2});
    circle(sx, sy, 54, '#f4f1e8', C.tension, 11, 0.2);
    D.ctx().save();
    const [tx,ty]=D.p(sx,sy,0.21);
    D.ctx().fillStyle=C.ink; D.ctx().font='40px "CaptionHeavy"'; D.ctx().textAlign='center'; D.ctx().textBaseline='middle';
    D.ctx().fillText('30', tx, ty);
    D.ctx().restore();
    // the truck, doing considerably more than thirty
    const u = (t*0.62)%1;
    const x = mix(-780, 780, u);
    // speed lines behind it
    for (let i=0;i<7;i++){
      line([[x-190-i*46, roadY-40-i*7],[x-100-i*46, roadY-40-i*7]],
        withAlpha(C.ink, 0.10+0.05*(7-i)/7), 4, 0.14);
    }
    vehicle('truck', x, roadY-34, 1.35, {depth:0.15, squash:Math.abs(Math.sin(t*11))*1.1, t});
    // the sign wobbling in the slipstream
    BD.kapow('SPEED LIMIT?', 250, 210, {size:34, color:'#d94f45', rot:0.04, alpha:0.9});
    // a speed camera on the verge, which does fire as the truck passes
    {
      const camX = 120, camY = roadY - 96;
      line([[camX,camY+34],[camX,camY+96]], '#5b6470', 7, 0.19);
      box(camX, camY, 54, 34, '#e6ebf0', {top:'#f3f6f9', side:'#b7c0ca', sideW:9, sideH:6,
        stroke:withAlpha(C.ink,0.45), lw:1.4, depth:0.2});
      circle(camX-14, camY, 7, withAlpha('#3a4652',0.9), null, 0, 0.205);
      const near = Math.abs(x-camX) < 210;
      if (near){
        const f = 1 - Math.abs(x-camX)/210;
        circle(camX-14, camY, 16+16*(1-f), withAlpha('#fff6c4',0.55*f), null, 0, 0.21);
        D.textScreen('FLASH!', D.WIDTH/2+camX*0.7+70, 296, {size:16, color:'#c98f10', align:'left'});
      }
    }
    // driver's thought bubble
    if (shot.p>0.25){
      const [bx,by]=D.p(x+150, roadY-150, 0.4);
      D.ctx().save(); D.ctx().globalAlpha=0.92;
      D.ctx().fillStyle='#fff'; D.ctx().strokeStyle=C.ink; D.ctx().lineWidth=3;
      D.ctx().beginPath(); D.ctx().ellipse(bx,by,74,44,0,0,TAU); D.ctx().fill(); D.ctx().stroke();
      D.ctx().fillStyle=C.ink; D.ctx().font='22px "CaptionHeavy"'; D.ctx().textAlign='center';
      D.ctx().fillText('suggestion', bx, by+2);
      D.ctx().restore();
    }
  }
};

/* ----------------------------------------------------------- the giant weighing machine */
export const p6Scale = {
  part:'loads', profile:{min:2.2,target:3.4,max:7.0},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:20,zoom:1.16},{x:-70,y:0,zoom:1.08}],
  draw(ctx,t,shot){
    plate('#4a9d6e');
    // a bridge on the world's biggest bathroom scale
    const dy=440, L=-420,R=420;
    S.deck(L,R,dy,{depth:0.1});
    for (const x of [L+90,-120,120,R-90]) S.pier(x, dy+16, dy+150, 26, {depth:0.1});
    // the scale platform
    box(0, dy+186, 700, 40, '#cfd6dd',
      {top:'#e6ecf1', side:'#9aa5b1', sideW:0, sideH:0,
       stroke:'rgba(40,48,58,0.45)', lw:2, depth:0.14});
    // a dial that swings
    const weight = 0.55 + 0.45*Math.sin(t*1.3);
    const cx=270, cy=dy+120;
    circle(cx, cy, 84, '#f7f3ea', '#5a6472', 7, 0.2);
    for (let i=0;i<=10;i++){
      const a = Math.PI*0.78 + i*(Math.PI*1.44/10);
      const r1=64, r2=i%5===0?50:58;
      line([[cx+Math.cos(a)*r1, cy+Math.sin(a)*r1],
            [cx+Math.cos(a)*r2, cy+Math.sin(a)*r2]], '#5a6472', i%5===0?3.4:2, 0.21);
    }
    // red overload arc on the dial face
    for (let i=8;i<=10;i++){
      const a = Math.PI*0.78 + i*(Math.PI*1.44/10);
      line([[cx+Math.cos(a)*68, cy+Math.sin(a)*68],[cx+Math.cos(a)*80, cy+Math.sin(a)*80]],
           withAlpha(C.tension,0.8), 8, 0.215);
    }
    const na = Math.PI*0.78 + weight*(Math.PI*1.44);
    line([[cx,cy],[cx+Math.cos(na)*58, cy+Math.sin(na)*58]], C.tension, 5, 0.22);
    circle(cx, cy, 8, C.ink, null, 0, 0.22);
    D.text(Math.round(40+weight*70)+' t', cx, cy+46, {size:16, color:withAlpha(C.ink,0.85), depth:0.22});
    D.textScreen('A LOT OF TONNES', D.WIDTH/2, 74, {size:21, color:C.inkSoft, align:'center'});
    D.textScreen('BEFORE IT CARRIES YOU', D.WIDTH/2, 100, {size:13, color:withAlpha(C.ink,0.55), align:'center'});
    // the scale sits on a floor, with a shadow so it has weight of its own
    poly([[-640,dy+230],[640,dy+230],[640,700],[-640,700]], withAlpha('#3f6b52',0.35), null, 0, 0.13);
    line([[-640,dy+230],[640,dy+230]], withAlpha(C.ink,0.3), 2.6, 0.132);
    D.groundShadow(0, dy+212, 380, 22, 0.2, 0.135);
    // the bridge's own weight is one of the weights
    for (let i=0;i<3;i++){
      const a = clamp(shot.p*3-i*0.8);
      if (a<=0) continue;
      ctx.save(); ctx.globalAlpha = a;
      const col = i===2?C.okay:C.amber;
      box(-250+i*70, dy-70-i*56, 120, 40, col,
        {top:shade(col,0.22), side:shade(col,-0.2),
         sideW:14, sideH:8, stroke:withAlpha(C.ink,0.4), lw:1.5, depth:0.18});
      // a weight label on each block
      D.text(['800 t','1,600 t','2,400 t'][i], -250+i*70, dy-70-i*56,
             {size:12, color:withAlpha(C.ink,0.75), depth:0.19});
      ctx.restore();
    }
  }
};

/* ------------------------------------------ "over-prepared" — the calculator with a helmet */
export const p6Safety = {
  part:'loads', profile:{min:1.9,target:2.9,max:5.0},
  framings:[{x:0,y:0,zoom:1.05},{x:0,y:-10,zoom:1.2}],
  draw(ctx,t,shot){
    plate('#4a9d6e');
    // a calculator wearing a hard hat, and a stack of margin
    const cx=-120, cy=380;
    box(cx, cy, 250, 320, '#dfe4ea',
      {top:'#f0f4f8', side:'#a8b2bd', sideW:22, sideH:12,
       stroke:'rgba(40,48,58,0.45)', lw:2.2, depth:0.12});
    // screen
    roundRect(cx, cy-108, 196, 78, 8, '#20303a', null, 0, 0.16);
    D.ctx().save();
    const [sx,sy] = D.p(cx, cy-108, 0.17);
    D.ctx().fillStyle='#7fe3b0'; D.ctx().font='34px "CaptionHeavy"'; D.ctx().textAlign='right';
    D.ctx().fillText('x1.4', sx+86, sy+12);
    D.ctx().restore();
    // keys
    for (let r=0;r<3;r++) for (let c=0;c<3;c++)
      roundRect(cx-66+c*66, cy-20+r*54, 46, 38, 6, '#c3ccd6', '#8e99a5', 1.6, 0.16);
    // hard hat
    const P=D.ctx();
    P.save();
    const [hx,hy]=D.p(cx, cy-150, 0.2);
    P.fillStyle=C.amber;
    P.beginPath(); P.ellipse(hx, hy, 132, 52, 0, Math.PI, TAU); P.fill();
    P.strokeStyle='rgba(90,60,10,0.4)'; P.lineWidth=2.4; P.stroke();
    P.fillStyle=shade(C.amber,-0.14);
    P.beginPath(); P.ellipse(hx, hy, 146, 16, 0, 0, TAU); P.fill();
    P.restore();
    // the margin stack
    const a = clamp((shot.p-0.18)/0.45);
    for (let i=0;i<5;i++){
      if (a*5 <= i) continue;
      const h = clamp(a*5-i);
      box(230, 520-i*42, 240, 34*h, C.okay,
        {top:shade(C.okay,0.2), side:shade(C.okay,-0.22), sideW:14, sideH:8,
         stroke:withAlpha(C.ink,0.35), lw:1.4, depth:0.18});
    }
    // a plinth under the stack and a bracket showing what the margin buys
    box(230, 542, 300, 26, '#c9d3dc',
      {top:'#e2e9ef', side:'#9aa5b1', sideW:14, sideH:8,
       stroke:'rgba(40,48,58,0.4)', lw:1.6, depth:0.17});
    // the same load without the margin: a dotted outline beside the green stack
    for (let i=0;i<3;i++)
      box(230, 520-i*42, 240, 34, withAlpha('#ffffff',0.22),
        {stroke:withAlpha(C.ink,0.30), lw:1.6, depth:0.175});
    D.groundShadow(230, 560, 160, 14, 0.2, 0.17);
    line([[88,300],[88,522]], withAlpha(C.ink,0.35), 2, 0.18);
    line([[80,300],[96,300]], withAlpha(C.ink,0.35), 2, 0.18);
    line([[80,522],[96,522]], withAlpha(C.ink,0.35), 2, 0.18);
    D.text('1.4x', 88, 276, {size:17, color:withAlpha(C.ink,0.75), depth:0.18});
    label('SAFETY MARGIN', 230, 232, '#fff', 0.18, 13);
    BD.kapow('OVER-PREPARED', -60, 132, {size:30, color:'#4a9d6e', rot:-0.04});
  }
};

/* -------------------------------------------- "it's like leaning against a wall" */
export const p5LeanWall = {
  part:'types', profile:{min:1.8,target:2.6,max:4.6},
  framings:[{x:0,y:10,zoom:1.0},{x:-40,y:0,zoom:1.1}],
  draw(ctx,t,shot){
    plate('#d98a3c');
    const ground = 560;
    // a brick wall that is minding its own business
    const wx = 210;
    box(wx, ground-170, 90, 340, '#c9b79c',
      {top:'#d9c8ae', side:'#ab9a80', sideW:16, sideH:10, stroke:withAlpha(C.ink,0.35), lw:1.4, depth:0.1});
    for (let r=0;r<9;r++)
      for (let c2=0;c2<3;c2++){
        const off = (r%2)*15;
        if (wx-45+off+c2*30 > wx+45) continue;
        line([[wx-45+off+c2*30, ground-330+r*36],[wx-45+off+c2*30, ground-296+r*36]], withAlpha(C.ink,0.16), 1.6, 0.11);
      }
    D.groundShadow(wx, ground+6, 90, 14, 0.16, 0.1);
    // an arch rib lying against the wall: voussoirs, not a drawn curve
    const press = 0.55 + 0.45*Math.sin(t*1.6);
    {
      const x0=-352, x1=wx-46, y0=ground-6, y1=ground-306;
      const bow=196;                       // rise of the rib over its chord
      const at=(u)=>{                      // centre-line of the rib
        const x=mix(x0,x1,u), y=mix(y0,y1,u) - Math.sin(u*Math.PI)*bow;
        return [x,y];
      };
      const N=15, TH=30;                   // voussoirs across a 30-unit-deep rib
      for(let i=0;i<N;i++){
        const ua=i/N, ub=(i+1)/N;
        const [xa,ya]=at(ua), [xb,yb]=at(ub);
        const mx=(xa+xb)/2, my=(ya+yb)/2;
        const ang=Math.atan2(yb-ya, xb-xa);
        const nx=Math.sin(ang), ny=-Math.cos(ang);   // rib normal
        const w=Math.hypot(xb-xa,yb-ya)+1.2;
        const P=D.ctx();
        const [px,py]=D.p(mx,my,0.2);
        P.save(); P.translate(px,py); P.rotate(ang);
        const sc=D.sc ? D.sc(1,0.2) : 1;
        P.scale(sc,sc);
        P.beginPath(); P.roundRect(-w/2,-TH/2,w,TH,3);
        P.fillStyle = i%2 ? '#d99a4e' : '#cf8c3f';
        P.fill(); P.strokeStyle=withAlpha('#6b3d14',0.45); P.lineWidth=1.2; P.stroke();
        // the joint between voussoirs
        P.beginPath(); P.moveTo(-w/2,-TH/2); P.lineTo(-w/2,TH/2);
        P.strokeStyle=withAlpha('#5d3410',0.4); P.lineWidth=1.4; P.stroke();
        P.restore();
        // a highlight along the extrados, following the rib
        const [hx1,hy1]=at(ua), [hx2,hy2]=at(ub);
        line([[hx1+nx*TH*0.42, hy1+ny*TH*0.42],[hx2+nx*TH*0.42, hy2+ny*TH*0.42]],
             withAlpha('#ffe0ae',0.5), 2.4, 0.205);
      }
      // springing block on the ground, and the wall's footing
      box(x0-8, ground-16, 68, 34, C.concrete,
        {top:shade(C.concrete,0.12), side:shade(C.concreteDark,-0.2), sideW:12, sideH:7,
         stroke:withAlpha(C.ink,0.35), lw:1.3, depth:0.19});
      box(wx, ground+2, 118, 22, C.concreteDark,
        {top:shade(C.concrete,0.08), side:shade(C.concreteDark,-0.22), sideW:12, sideH:7,
         stroke:withAlpha(C.ink,0.35), lw:1.3, depth:0.12});
      // a plumb line showing the wall is being stood up straight
      for(let k=0;k<11;k++)
        line([[wx+72, ground-330+k*30],[wx+72, ground-330+k*30+18]], withAlpha(C.ink,0.22), 2, 0.15);
      arrow(wx+72, ground-30, 0, -60, withAlpha(C.okay,0.7), 3, 0.16);
      D.text('PLUMB', wx+72, ground-96, {size:12, color:withAlpha(C.ink,0.5), depth:0.16});
    }
    // compression arrows running along the arch into the wall: laid ON the rib,
    // tangent to its curve (they previously floated below it, flat)
    {
      const x0=-352, x1=wx-46;
      for (const u of [0.18,0.5,0.82]){
        const ux = mix(x0, x1, u);
        const yy = (ground-6) - mix(0,300,u) - Math.sin(u*Math.PI)*196;
        const dydu = -300 - 196*Math.PI*Math.cos(u*Math.PI);
        const dxdu = x1 - x0;
        const ang = Math.atan2(dydu, dxdu);
        const L = 40 + press*12;
        const ox = Math.cos(ang)*L*0.5, oy = Math.sin(ang)*L*0.5;
        S.force([ux-ox, yy-oy], [ux+ox, yy+oy], C.compression, {depth:0.21, lw:4.5});
      }
    }
    for (let i=0;i<3;i++)
      S.force([wx-46, ground-250+i*54], [wx-96, ground-250+i*54], C.compression, {depth:0.2, lw:5});
    // the wall's unimpressed face
    const fx = wx-8, fy = ground-236;
    circle(fx-16, fy, 6.5, C.ink, null, 0, 0.31); circle(fx+16, fy, 6.5, C.ink, null, 0, 0.31);
    line([[fx-22,fy+26],[fx,fy+22],[fx+22,fy+26]], C.ink, 3.4, 0.31);
    label('WALL PUSHES BACK', wx+30, ground-330, '#fff', 0.22, 13);
    label('LEANING', -190, ground-300, '#fff', 0.2, 13);
    D.textScreen('the foundation does the resisting', D.WIDTH/2, 96, {size:19, color:C.inkSoft});
  }
};

/* ------------------------------------------- "you push on the wall… this wall holds a bridge" */
export const p5WallBridge = {
  part:'types', profile:{min:1.9,target:2.8,max:5.0},
  framings:[{x:0,y:-36,zoom:1.14},{x:-30,y:-46,zoom:1.26}],
  draw(ctx,t,shot){
    D.skyGradient('#dfeaf3', '#f7f3e7');
    // low cloud, and a valley roofscape seen through the arch: this is a crossing
    for (let i=0;i<4;i++){
      const bx0 = -600+i*380 + Math.sin(t*0.1+i)*36, by0 = 150 + (i%2)*24;
      for (let k=0;k<4;k++)
        circle(bx0+(k-1.5)*52, by0-Math.sin(k)*10, 28+((k*7)%9), withAlpha('#ffffff',0.55), null, 0, -0.8);
    }
    D.hills(452, 40, 3.3, C.hillFar, -0.74, 86);
    D.hills(486, 30, 6.1, C.hillMid, -0.5, 74);
    // the town the bridge serves: rooftops, a spire and smoke
    for (let i=0;i<11;i++){
      const hx = -300 + i*56, hh = 30 + ((i*37)%26);
      poly([[hx-22,462],[hx-22,462-hh],[hx,462-hh-16],[hx+22,462-hh],[hx+22,462]],
           withAlpha(i%2?'#d9cbb4':'#cbbda6',0.95), null, 0, 0.02);
      poly([[hx-24,462-hh],[hx+24,462-hh],[hx,462-hh-16]], withAlpha('#a8553f',0.9), null, 0, 0.021);
      if (i%4===2){
        for (let k=0;k<3;k++)
          line([[hx+8,462-hh-18-k*12],[hx+14+Math.sin(t+k)*8,462-hh-30-k*12]], withAlpha('#ffffff',0.30), 5, 0.022);
      }
    }
    poly([[132,462],[132,382],[152,382],[152,462]], withAlpha('#cfc2aa',0.95), null, 0, 0.022);
    poly([[126,382],[158,382],[142,344]], withAlpha('#8b6a4f',0.95), null, 0, 0.023);
    // the river running under the arch
    poly([[-360,466],[360,466],[420,520],[-420,520]], withAlpha('#7fa8c4',0.9), null, 0, 0.03);
    for (let i=0;i<9;i++){
      const ry = 472+((i*7)%42);
      line([[-320+((i*71)%600), ry],[-260+((i*71)%600), ry]], withAlpha('#ffffff',0.22), 2, 0.032);
    }
    const dy = 482, span = 700, rise = 250, thick = 42;

    // abutments first, so the arch can bury itself in them
    for (const sgn of [-1,1]){
      const ax = sgn*(span/2+96);
      box(ax, dy+130, 200, 360, C.concreteDark,
        {top:shade(C.concreteDark,0.16), side:shade(C.concreteDark,-0.24), sideW:22, sideH:13,
         stroke:withAlpha(C.ink,0.42), lw:1.6, depth:0.1});
      for (let i=0;i<7;i++)
        line([[ax-96, dy-20+i*34],[ax+96, dy-4+i*34]], withAlpha(C.ink,0.13), 1.7, 0.11);
      // coping stone
      box(ax, dy-56, 236, 26, C.concrete,
        {top:shade(C.concrete,0.2), side:shade(C.concrete,-0.2), sideW:16, sideH:9,
         stroke:withAlpha(C.ink,0.4), lw:1.4, depth:0.12});
    }

    // the arch ring: a band that follows the curve, with voussoir joints
    const archPt = (u)=>[-span/2 + span*u, dy-rise*Math.sin(u*Math.PI)];
    const band = [];
    for (let i=0;i<=40;i++){ const u=i/40, [x,y]=archPt(u); band.push([x,y]); }
    for (let i=40;i>=0;i--){ const u=i/40, [x,y]=archPt(u); band.push([x,y-thick]); }
    poly(band, C.concreteMid, withAlpha(C.ink,0.4), 1.7, 0.11);
    // voussoir joints + a lighter intrados line
    for (let i=1;i<20;i++){
      const u=i/20, [x,y]=archPt(u);
      line([[x,y],[x,y-thick]], withAlpha(C.ink,0.20), 1.6, 0.12);
    }
    ctx.save();
    ctx.strokeStyle = withAlpha('#ffffff',0.30); ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let i=0;i<=40;i++){ const u=i/40, [x,y]=archPt(u); i?ctx.lineTo(...D.p(x,y-thick-3,0.12)):ctx.moveTo(...D.p(x,y-thick-3,0.12)); }
    ctx.stroke(); ctx.restore();

    // spandrel pillars: vertical struts between arch crown and deck
    for (const u of [0.16,0.26,0.36,0.5,0.64,0.74,0.84]){
      const [x,y] = archPt(u);
      box(x, (y-thick+dy)/2, 26, Math.max(14, dy-(y-thick)), C.concrete,
        {top:shade(C.concrete,0.14), side:shade(C.concrete,-0.2), sideW:9, sideH:6,
         stroke:withAlpha(C.ink,0.32), lw:1.2, depth:0.115});
    }

    // road deck over the top
    deck(-span/2-210, span/2+210, dy-10, {depth:0.14, thick:16, rail:false});
    S.girder(-span/2-200, span/2+200, dy+2, {depth:0.13, d:12});

    // thrust arrows leaving the arch springings and hitting the abutments:
    // an outward PUSH is compressive (blue), same as everywhere else
    const push = 0.55+0.45*Math.sin(t*2.2);
    for (const sgn of [-1,1]){
      for (let i=0;i<3;i++)
        S.force([sgn*(span/2-30), dy+44+i*48], [sgn*(span/2+150+push*36), dy+44+i*48], withAlpha(C.compression,0.95), {depth:0.2, lw:6});
    }
    // reaction arrows inside the abutment, pushing back the other way
    for (const sgn of [-1,1])
      S.force([sgn*(span/2+178), dy+140], [sgn*(span/2+86), dy+140], C.compression, {depth:0.22, lw:6});

    // traffic
    const uu = (t*0.20)%1;
    vehicle('truck', -span/2 + span*uu, dy-34, 1.0, {depth:0.16, squash:0.14, t});
    vehicle('car', -span/2 + ((uu+0.42)%1)*span, dy-32, 0.9, {depth:0.16, squash:0.10, t});

    // y must land inside the frame: at zoom 1.14 the visible world ends ~y640,
    // so the old dy+300 put this label off-canvas entirely
    label('THE WALL TAKES THE PUSH', 0, dy+98, '#fff', 0.2, 14);
    label('SPAN 180 m', 0, dy-rise-thick-52, '#fff', 0.15, 13);
    D.textScreen('arch pushes outward  ·  foundations push back', D.WIDTH/2, 92, {size:19, color:C.inkSoft});
  }
};

/* --------------------------------- "holding cars isn't its only problem" — the clipboard */
export const p7ToDoList = {
  part:'nature', profile:{min:1.9,target:2.7,max:4.8},
  framings:[{x:0,y:0,zoom:1.02},{x:20,y:-10,zoom:1.14}],
  draw(ctx,t,shot){
    plate('#6fa3c9');
    const bx = 0, by = 330, bw = 420, bh = 496;
    // clipboard
    box(bx+16, by+14, bw, bh, withAlpha('#3f3a33',0.22), {depth:-0.2});
    box(bx, by, bw, bh, '#c9a06a',
      {top:'#d8b07a', side:'#a8834f', sideW:18, sideH:11, stroke:withAlpha(C.ink,0.4), lw:1.6, depth:0.1});
    box(bx, by, bw-34, bh-44, '#fdf8ec',
      {top:'#fffdf6', side:'#e7ddc6', sideW:10, sideH:6, stroke:withAlpha(C.ink,0.22), lw:1.3, depth:0.16});
    // the clamp
    roundRect(bx, by-bh/2+16, 150, 34, 10, C.steelLight, withAlpha(C.ink,0.4), 1.6, 0.2);
    circle(bx, by-bh/2+16, 9, C.steelDark, null, 0, 0.21);
    D.text('BRIDGE: THINGS TO SURVIVE', bx, by-bh/2+72, {size:19, color:C.ink, depth:0.17});
    line([[bx-170, by-bh/2+94],[bx+170, by-bh/2+94]], withAlpha(C.ink,0.4), 2, 0.17);

    // five items tick themselves off; "truck driver" stays stubbornly unticked
    const items = ['CARS','WIND','HEAT','EARTHQUAKES','ONE (1) TRUCK DRIVER'];
    const tickStart = 0.10, tickGap = 0.13;
    items.forEach((txt, i)=>{
      const y = by-bh/2+140+i*62;
      const u = clamp((shot.p - tickStart - i*tickGap)/0.09);
      const done = i<4;
      // checkbox
      roundRect(bx-158, y, 26, 26, 5, '#fff', withAlpha(C.ink,0.45), 2, 0.18);
      // tick
      if (done && u>0){
        const P = D.ctx();
        P.save(); P.strokeStyle=C.grassDark; P.lineWidth=5; P.lineCap='round'; P.lineJoin='round';
        const [x0,y0]=D.p(bx-152,y+13,0.19), [x1,y1]=D.p(bx-145,y+20,0.19), [x2,y2]=D.p(bx-136,y+4,0.19);
        P.beginPath(); P.moveTo(x0,y0);
        if (u>0.4) P.lineTo(x1,y1);
        if (u>0.8) P.lineTo(x2,y2);
        P.stroke(); P.restore();
      }
      D.text(txt, bx-118, y+13, {size:18, color: done? withAlpha(C.ink,0.62) : C.tension, depth:0.18, align:'left'});
      if (done && u>0.85) line([[bx-124,y+2],[bx-124+txt.length*11.2,y+2]], withAlpha(C.ink,0.4), 2.6, 0.19);
      // the last one gets a scribbled circle and a question mark that jiggles
      if (!done){
        const P = D.ctx();
        const [cx2,cy2]=D.p(bx+60,y+13,0.2);
        P.save(); P.strokeStyle=withAlpha(C.tension,0.75); P.lineWidth=2.6;
        P.beginPath();
        for (let a=0;a<=Math.PI*2+0.01;a+=0.22){
          const rr = 92 + Math.sin(a*3.1+1.2)*7;
          const xx = cx2 + Math.cos(a)*rr*1.05, yy = cy2 + Math.sin(a)*rr*0.42;
          a?P.lineTo(xx,yy):P.moveTo(xx,yy);
        }
        P.stroke(); P.restore();
        D.text('?', bx+148, y+16+Math.sin(t*9)*5, {size:40, color:C.tension, depth:0.22});
      }
    });
    // pen, thrown down at the board's edge, with its own shadow
    D.groundShadow(bx+bw/2+50, by+bh/2+16, 26, 9, 0.18, 0.28);
    {
      const P = D.ctx();
      const [px,py] = D.p(bx+bw/2+46, by+bh/2-78, 0.3);
      P.save(); P.translate(px,py); P.rotate(0.10); P.scale(D.sc(1,0.3), D.sc(1,0.3));
      P.fillStyle=C.navy; P.strokeStyle=shade(C.navy,-0.4); P.lineWidth=1.6;
      P.beginPath(); P.roundRect(-8,-62,16,124,4); P.fill(); P.stroke();
      // silver cap band, clip and nib
      P.fillStyle='#cbd3db'; P.fillRect(-8,-64,16,14);
      P.fillStyle='#e7ecf1'; P.fillRect(-8,50,16,10);
      P.beginPath(); P.moveTo(-8,60); P.lineTo(8,60); P.lineTo(0,80); P.closePath();
      P.fillStyle='#2f3b4d'; P.fill();
      P.beginPath(); P.moveTo(-2,76); P.lineTo(2,76); P.lineTo(0,80); P.closePath();
      P.fillStyle=C.tension; P.fill();
      P.restore();
    }
    label('NATURE: NOT FOLLOWING INSTRUCTIONS', 0, 54, '#fff', 0.12, 14);
    // a dry aside in the page's own bottom margin
    line([[bx-170, by+184],[bx+170, by+184]], withAlpha(C.ink,0.14), 1.6, 0.19);
    D.text('whoever wrote this has never met a truck driver',
           bx, by+208, {size:13, color:withAlpha(C.ink,0.5), depth:0.19});
  }
};

/* ------------------------------ "counting the bridge's own weight" — the weighbridge */
export const p6WeighIn = {
  part:'loads', profile:{min:2.0,target:2.9,max:5.2},
  framings:[{x:0,y:14,zoom:1.06},{x:-24,y:6,zoom:1.12}],
  draw(ctx,t,shot){
    plate('#8f7fc0');
    const ground = 548;
    // ---- a WW2-scale weighbridge: a steel platform with visible load cells
    for (const x of [-430,-144,144,430]){
      box(x, ground+52, 54, 44, C.steelDark,
        {top:shade(C.steelDark,0.24), side:shade(C.steelDark,-0.28), sideW:10, sideH:6,
         stroke:withAlpha(C.ink,0.45), lw:1.4, depth:0.1});
    }
    box(0, ground+18, 1060, 30, C.steelMid,
      {top:shade(C.steelLight,0.16), side:shade(C.steelDark,-0.24), sideW:24, sideH:14,
       stroke:withAlpha(C.ink,0.45), lw:1.7, depth:0.1});
    for (let i=0;i<17;i++) line([[-500+i*62, ground+3],[-500+i*62, ground+33]], withAlpha(C.ink,0.2), 2, 0.11);
    D.groundShadow(0, ground+84, 540, 26, 0.18, 0.1);

    // ---- the bridge itself, standing on the plate
    const dy = ground-6;
    deck(-470, 470, dy, {depth:0.06, thick:18, rail:true, railC:C.steelLight});
    S.girder(-460, 460, dy+16, {depth:0.06, d:16});
    for (const x of [-300, -100, 100, 300]){
      S.pier(x, dy+30, ground-6, 34, {depth:0.07, color:C.concreteMid});
    }
    // strain arcs under the plate
    const load = 1 + 0.84*easeOut(clamp(shot.p*1.15));
    for (let i=0;i<5;i++){
      const x = -460+i*230;
      line([[x, ground+94],[x, ground+94+26*load]], withAlpha(C.tension, 0.35), 3.4, 0.1);
      line([[x-16, ground+94+6],[x, ground+94+26*load]], withAlpha(C.tension, 0.28), 2.4, 0.1);
      line([[x+16, ground+94+6],[x, ground+94+26*load]], withAlpha(C.tension, 0.28), 2.4, 0.1);
    }

    // ---- digital readout, top left, so the middle stays clear for the bridge
    const tons = Math.round(load*10000).toLocaleString('en-GB');
    roundRect(-210, 116, 430, 128, 14, '#1b222a', withAlpha(C.ink,0.55), 2.6, 0.2);
    roundRect(-210, 110, 430, 108, 11, '#232b35', null, 0, 0.21);
    D.text(tons, -210-24, 146, {size:52, color:'#7ef0a8', depth:0.22});
    D.text('TONNES', -210+164, 148, {size:20, color:'#7ef0a8', depth:0.22});
    D.text('BRIDGE SELF-WEIGHT', -210, 196, {size:15, color:withAlpha('#dfe9f2',0.72), depth:0.22});

    // ---- a dial gauge pinned into the red, on the right
    const gx = 360, gy = 316, gr = 84;
    const needle = -2.5 + 1.05*load + Math.sin(t*7)*0.02;
    ctx.save();
    ctx.fillStyle = '#fdf9ee'; ctx.strokeStyle = withAlpha(C.ink,0.5); ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(...D.p(gx,gy,0.2), D.sc(gr,0.2), 0, TAU); ctx.fill(); ctx.stroke();
    // red zone
    ctx.beginPath(); ctx.moveTo(...D.p(gx,gy,0.2));
    ctx.arc(...D.p(gx,gy,0.2), D.sc(gr,0.2), -1.25, 0.62); ctx.closePath();
    ctx.fillStyle = withAlpha(C.tension, 0.20); ctx.fill();
    // ticks
    ctx.strokeStyle = withAlpha(C.ink,0.45); ctx.lineWidth = 2.4;
    for (let i=0;i<=10;i++){
      const a = -2.45 + i*(2.9/10);
      const [x0,y0] = D.p(gx+Math.cos(a)*gr*0.78, gy+Math.sin(a)*gr*0.78, 0.2);
      const [x1,y1] = D.p(gx+Math.cos(a)*gr*0.90, gy+Math.sin(a)*gr*0.90, 0.2);
      ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.stroke();
    }
    // needle
    const [nx0,ny0] = D.p(gx,gy,0.2);
    const [nx1,ny1] = D.p(gx+Math.cos(needle)*gr*0.82, gy+Math.sin(needle)*gr*0.82, 0.2);
    ctx.strokeStyle = C.tension; ctx.lineWidth = 5; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(nx0,ny0); ctx.lineTo(nx1,ny1); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(nx0,ny0,9,0,TAU); ctx.fill();
    ctx.restore();
    D.text('OVER', gx, gy+gr+26, {size:15, color:C.tension, depth:0.22});
    D.text('BUDGET', gx, gy+gr+46, {size:12, color:withAlpha(C.ink,0.55), depth:0.22});

    // ---- a queue of cars waiting to add their two tonnes
    for (let i=0;i<3;i++){
      const cu = clamp((t*0.22+i*0.2)%1);
      vehicle(i===2?'truck':'car', -600+cu*160, ground-60, 0.85, {depth:0.2, squash:0.1, t});
    }
    label('WEIGHED BEFORE YOU GET ON', -210, 282, '#fff', 0.12, 14);
  }
};

/* --------------------- "closer to a musical instrument… nobody should play one" */
export const p5Orchestra = {
  part:'types', profile:{min:2.0,target:2.9,max:5.2},
  framings:[{x:0,y:-6,zoom:1.04},{x:-40,y:-14,zoom:1.14}],
  draw(ctx,t,shot){
    D.skyGradient('#f6e7cf', '#fdf6e8');
    D.hills(392,46,2.2,C.hillFar,-0.74,86);
    D.hills(424,32,6.1,C.hillMid,-0.58,76);
    water(500,t,{depth:0.18,calm:0.8,h:900});
    const dy = 356, tw = 310;
    // one cable-stayed bridge, seen as a harp: two pylon legs, stays fanning DOWN
    // from the heads to the deck. (This used to be drawn inverted.)
    for (const s of [-1,1]){
      pier(s*tw, dy+18, 506, 30, {depth:0.06, color:C.concreteDark});
      box(s*tw, dy-150, 26, 336, C.concreteLight || C.concrete,
        {top:shade(C.concrete,0.16), side:shade(C.concrete,-0.22), sideW:12, sideH:8,
         stroke:withAlpha(C.ink,0.4), lw:1.4, depth:0.1});
      // stays fan out along the deck instead of piling up at midspan
      for (let i=1;i<=5;i++){
        const x1 = s*(tw-6), y1 = dy-268 + i*36;
        // keep every stay on its own side of the pylon
        const reach = (tw-60) * (1 - (i-0.6)/5.4);
        const x2 = s*Math.max(44, reach), y2 = dy-16;
        line([[x1,y1],[x2,y2]], withAlpha(C.steelDark,0.85), 2.2, 0.11);
        circle(x2, dy-16, 3.2, withAlpha(C.steelDark,0.9), null, 0, 0.112);
      }
    }
    deck(-560, 560, dy, {depth:0.05, thick:16, rail:false});
    // kerb and lamps, and a couple of vehicles crossing the harp
    line([[-560,dy-18],[560,dy-18]], C.concreteLight||C.concrete, 2.4, 0.115);
    for (let x=-520;x<520;x+=56) line([[x,dy-18],[x,dy-6]], withAlpha(C.ink,0.24), 1.5, 0.115);
    for (let i=0;i<2;i++)
      vehicle(i?'truck':'car', -420+i*640+((t*90)%160), dy-26, 0.85, {depth:0.12, squash:0.2, t});
    // a podium under the conductor, so they are not floating over the water
    box(0, 570, 156, 26, '#8a5a34',
      {top:'#a06a3e', side:'#6b4425', sideW:12, sideH:7, stroke:withAlpha(C.ink,0.4), lw:1.5, depth:0.19});
    D.groundShadow(0, 592, 96, 11, 0.2, 0.19);
    // legs and shoes, so he is standing on the podium
    for (const s2 of [-1,1]){
      line([[s2*12, 560],[s2*15, 596]], C.navy, 13, 0.23);
      roundRect(s2*16, 600, 24, 12, 5, C.ink, null, 0, 0.24);
    }
    // a conductor's baton, and a tiny conductor who has lost control
    const wave = Math.sin(t*6.2);
    const cxp = 0, cyp = 448;
    circle(cxp, cyp, 34, '#f2d8bb', C.ink, 2.6, 0.24);
    for (const [hx,hy,r] of [[-22,-24,15],[0,-31,17],[22,-24,14]])
      circle(cxp+hx, cyp+hy, r, '#2c3550', null, 0, 0.25);
    circle(cxp-11, cyp+4, 4.4, C.ink, null, 0, 0.25); circle(cxp+11, cyp+4, 4.4, C.ink, null, 0, 0.25);
    line([[cxp-9,cyp+16],[cxp,cyp+20],[cxp+9,cyp+16]], C.ink, 2.6, 0.25);
    roundRect(cxp, cyp+52, 54, 62, 18, C.ink, null, 0, 0.24);
    const [bx0,by0] = D.p(cxp+26, cyp+30, 0.25), [bx1,by1] = D.p(cxp+96, cyp-34+wave*40, 0.25);
    line([[bx0,by0],[bx1,by1]], '#f6efe0', 4, 0.26);
    circle(bx1,by1, 4.5, C.ink, null, 0, 0.26);
    // floating notes, slightly off key
    for (let i=0;i<7;i++){
      const u = (t*0.42 + i*0.19) % 1;
      const x = -420 + i*140 + Math.sin(u*7+i)*18;
      const y = 420 - u*300;
      circle(x, y, 8, withAlpha(C.ink, 0.8*(1-u)), null, 0, 0.2);
      line([[x+8,y],[x+8,y-30]], withAlpha(C.ink, 0.8*(1-u)), 3, 0.2);
    }
    BD.kapow('NOT A PIANO', -330, 128, {size:36, color:'#d94f45', rot:-0.05, alpha:0.9});
    label('CABLE-STAYED · THE STAYS ARE THE STRINGS', 0, 644, '#fff', 0.12, 13);
  }
};

/* ------------------------------- "does it eventually become tired?" before/after */
export const p8Tired = {
  part:'age', profile:{min:2.0,target:2.9,max:5.2},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-6,zoom:1.12}],
  draw(ctx,t,shot){
    plate('#8fb0a6');
    // a workshop floor, a skirting line, and a shadow under each half
    poly([[-660,556],[660,556],[660,700],[-660,700]], withAlpha('#5f7d73',0.40), null, 0, 0.05);
    line([[-660,556],[660,556]], withAlpha('#22303f',0.28), 2.8, 0.055);
    for (let i=0;i<16;i++)
      line([[-640+i*84,560],[-620+i*84,556]], withAlpha('#22303f',0.16), 2, 0.055);
    line([[0,120],[0,556]], withAlpha(C.ink,0.18), 2, 0.05);
    const ground = 540;
    const halves = [
      {x:-330, label:'NEW', fresh:1},
      {x: 330, label:'AFTER 40 YEARS', fresh:0},
    ];
    for (const h of halves){
      D.groundShadow(h.x, ground+6, 200, 20, 0.14, 0.1);
      const sag = h.fresh ? 0 : 16;
      // deck
      box(h.x, ground-150+sag, 380, 18, C.steelMid,
        {top:shade(h.fresh?C.steelLight:C.steelMid,0.12), side:shade(C.steelDark,-0.1), sideW:16, sideH:10,
         stroke:withAlpha(C.ink,0.4), lw:1.4, depth:0.1});
      for (const s of [-1,1]) S.pier(h.x+s*150, ground-140+sag, ground-24, 34, {depth:0.1, color:C.concreteMid});
      if (h.fresh){
        // clean paint, straight rail, a freshly painted sign
        line([[h.x-190,ground-186],[h.x+190,ground-186]], C.steelLight, 3, 0.12);
        for (let x=h.x-190;x<=h.x+190;x+=38) line([[x,ground-186],[x,ground-162+sag]], C.steelLight, 2, 0.12);
        // a nameplate with a build date, instead of repeating the caption above
        roundRect(h.x, ground-250, 168, 40, 8, '#fdf8ec', withAlpha(C.ink,0.3), 1.6, 0.2);
        D.text('OPENED 2026', h.x, ground-250, {size:17, color:C.ink, depth:0.21});
      } else {
        // rust blooms, a bent rail, a taped-on notice, and cracks
        // rust along the deck web and down the girders - never below them
        for (let i=0;i<30;i++){
          const onRail = i%4===0;
          const x = h.x-186+((i*53)%372);
          const y = onRail ? ground-176+((i*11)%16) : (ground-158+sag)+((i*7)%15);
          const r = 1.8+((i*7)%3);
          circle(x, y, r, withAlpha(i%3?'#9b4a26':'#c06a3a', 0.34), null, 0, 0.131);
          if (i%5===0) circle(x+r*0.6, y+r*0.6, r*0.55, withAlpha('#6f3318',0.26), null, 0, 0.1315);
        }
        // rust streaks running down from the bearings
        for (const s2 of [-1,1])
          for (let k=0;k<3;k++)
            line([[h.x+s2*150-8+k*8, ground-140+sag],[h.x+s2*150-10+k*9, ground-70+sag]],
                 withAlpha('#a8552f',0.18), 2.6, 0.128);
        line([[h.x-190,ground-186],[h.x-40,ground-178],[h.x+60,ground-196],[h.x+190,ground-184]], C.steelDark, 3, 0.12);
        // missing railing uprights
        for (let x=h.x-190;x<=h.x+190;x+=38)
          if (((x/38)|0)%3 !== 0) line([[x,ground-186+Math.sin(x*0.07)*7],[x,ground-162+sag]], C.steelDark, 2, 0.12);
        // crack
        line([[h.x-30,ground-160+sag],[h.x-14,ground-146+sag],[h.x-22,ground-132+sag],[h.x-4,ground-118+sag]], C.tension, 2.6, 0.14);
        roundRect(h.x-76, ground-252, 172, 36, 6, withAlpha('#cbbd9d',0.9), withAlpha(C.ink,0.25), 1.4, 0.19);
        D.text('IN SERVICE 1986', h.x-76, ground-252, {size:14, color:withAlpha(C.ink,0.72), depth:0.195});
        // taped sign, drooping at one corner
        const P = D.ctx();
        P.save(); P.translate(...D.p(h.x+96, ground-196, 0.2)); P.rotate(-0.13);
        P.fillStyle='#fdf8ec'; P.strokeStyle=withAlpha(C.ink,0.3); P.lineWidth=1.5;
        P.beginPath(); P.roundRect(-70,-22,140,44,5); P.fill(); P.stroke();
        P.fillStyle=C.ink; P.font='bold 16px FilmBold'; P.textAlign='center'; P.textBaseline='middle';
        P.fillText('TIRED?', 0, 0); P.restore();
        // a small "z" cloud, because it is asleep at work
        for (let i=0;i<3;i++){
          const u = (t*0.5+i*0.33)%1;
          D.text('z', h.x+110+i*18+u*30, ground-270-u*90, {size:16+i*4, color:withAlpha(C.ink,0.5*(1-u)), depth:0.22});
        }
      }
      label(h.label, h.x, ground+70, '#fff', 0.14, 14);
    }
  }
};

/* --------------------- "a combination of clever decisions" — the recipe card */
export const p9Recipe = {
  part:'reveal', profile:{min:2.0,target:2.9,max:5.2},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-10,zoom:1.12}],
  draw(ctx,t,shot){
    plate('#e0a24a');
    // index card
    const bx = 0, by = 330;
    box(bx+14, by+16, 560, 470, withAlpha('#3f3a33',0.16), {depth:-0.2});
    box(bx, by, 560, 470, '#fdf9ee',
      {top:'#fffdf7', side:'#e6dcc4', sideW:18, sideH:11, stroke:withAlpha(C.ink,0.28), lw:1.5, depth:0.1});
    // ruled lines
    for (let i=0;i<6;i++) line([[bx-250, by-154+i*58],[bx+250, by-154+i*58]], withAlpha('#9bb6cf',0.55), 1.6, 0.12);
    D.text('HOW TO STOP A BRIDGE COLLAPSING', bx, by-186, {size:22, color:C.ink, depth:0.14});
    line([[bx-250, by-166],[bx+250, by-166]], withAlpha(C.tension,0.6), 2.6, 0.13);

    const rows = [
      ['SHAPE', 'spreads the forces'],
      ['BEAMS & TRUSSES', 'pass the loads along'],
      ['TENSION + COMPRESSION', 'do the hard work'],
      ['FOUNDATIONS', 'hand it to the ground'],
      ['CONNECTIONS', 'let it move'],
      ['INSPECTIONS', 'catch the small stuff'],
    ];
    rows.forEach((r, i)=>{
      const y = by-124+i*58;
      const u = clamp((shot.p - 0.06 - i*0.11)/0.10);
      if (u<=0) return;
      const a = easeOut(u);
      const P = D.ctx();
      P.save(); P.globalAlpha = a;
      const slide = (1-a)*26;
      D.text(r[0], bx-240+slide, y, {size:17, color:C.ink, depth:0.15, align:'left'});
      D.text(r[1], bx+250-slide, y, {size:15, color:withAlpha(C.ink,0.62), depth:0.15, align:'right'});
      P.restore();
      // little tick at the left edge
      if (u>0.5){
        const [tx,ty] = D.p(bx-262, y, 0.15);
        const P2 = D.ctx(); P2.save(); P2.strokeStyle=C.grassDark; P2.lineWidth=4; P2.lineCap='round';
        P2.beginPath(); P2.moveTo(tx-6,ty); P2.lineTo(tx+2,ty+7); P2.lineTo(tx+12,ty-7); P2.stroke(); P2.restore();
      }
    });
    // a stamp that lands at the end: NOT MAGIC
    const su = clamp((shot.p-0.78)/0.16);
    if (su>0){
      const P = D.ctx();
      P.save();
      P.translate(...D.p(bx+104, by+208, 0.3));
      P.rotate(-0.10);
      P.globalAlpha = su;
      P.scale(1+ (1-su)*1.6, 1+(1-su)*1.6);
      P.strokeStyle = withAlpha(C.tension, 0.9); P.lineWidth = 4;
      P.beginPath(); P.roundRect(-92,-23,184,46,6); P.stroke();
      P.fillStyle = withAlpha(C.tension, 0.9);
      P.font='bold 25px FilmBold'; P.textAlign='center'; P.textBaseline='middle';
      P.fillText('NOT MAGIC', 0, 0);
      P.restore();
    }
    label('ONE RECIPE, SIX INGREDIENTS', 0, 92, '#fff', 0.12, 14);
  }
};

/* ------------------------------------------------------ the cape with no cape */
export const p9Superheroes = {
  part:'reveal', profile:{min:2.0,target:3.0,max:6.0},
  framings:[{x:0,y:0,zoom:1.0},{x:0,y:-10,zoom:1.12}],
  draw(ctx,t,shot){
    D.skyGradient('#3a4a6d', '#a0788c');
    // warm horizon so the silhouette reads
    const hg = D.ctx().createLinearGradient(0, 360, 0, 620);
    hg.addColorStop(0,'rgba(240,170,110,0)'); hg.addColorStop(1,'rgba(240,170,110,0.55)');
    D.ctx().fillStyle = hg; D.ctx().fillRect(0,360,1280,300);
    // a bridge in a superhero pose, with an empty cape hook
    const dy=470, L=-560,R=560;
    box(0, dy, 1120, 26, C.concreteMid,
      {top:'#5f656e', side:C.concreteDark, sideW:26, sideH:14, stroke:withAlpha(C.ink,0.4), lw:1.6, depth:0.1});
    for (const x of [-380,-140,140,380]) box(x, dy+40, 28, 96, C.concreteMid, {depth:0.1});
    // the deck wears a domino mask: a band that sits ON the deck, so it can
    // never read as a car floating in the sky
    const mcx = -274, my = dy-48;
    roundRect(mcx, my, 196, 66, 30, '#22304d', 'rgba(16,22,36,0.75)', 3.2, 0.2);
    // a thin cream trim, then two eye holes cut into the band
    roundRect(mcx, my, 186, 56, 26, null, withAlpha('#f6efe3',0.35), 2, 0.201);
    for (const ex of [-40, 40]){
      circle(mcx+ex, my-4, 15, '#f6efe3', withAlpha('#101826',0.45), 1.6, 0.21);
      circle(mcx+ex, my-2, 6.2, '#101826', null, 0, 0.212);
      // short brow tick above each eye, angled in
      line([[mcx+ex-15, my-25],[mcx+ex+7, my-19]], withAlpha('#f6efe3',0.85), 3.6, 0.211);
    }
    // a flat, unimpressed mouth
    line([[mcx-19, my+20],[mcx+19, my+20]], withAlpha('#f6efe3',0.75), 3.6, 0.213);
    // NO CAPE: an empty coat hook on a stand
    const hx=470, hy=430;
    line([[hx, hy],[hx, hy+110]], '#8d949e', 6, 0.2);
    line([[hx-40,hy],[hx+40,hy]], '#8d949e', 6, 0.2);
    // the outline of the cape that is not there
    const P=D.ctx();
    P.save();
    P.strokeStyle = withAlpha('#ffe9c9', 0.55); P.lineWidth = 3;
    const [px,py]=D.p(hx, hy, 0.22);
    P.beginPath();
    P.moveTo(px-6,py+26);
    P.quadraticCurveTo(px-96,py+130,px-54,py+214);
    P.quadraticCurveTo(px+10,py+246,px+74,py+206);
    P.quadraticCurveTo(px+86,py+110,px+30,py+26);
    P.stroke();
    // hanger hook
    P.beginPath(); P.arc(px, py-8, 12, Math.PI*0.15, Math.PI*0.85, true); P.stroke();
    P.restore();
    label('NO CAPE', hx, hy+168, '#fff', 0.24, 14);
    // a city skyline along the horizon, so the sky is not a flat gradient
    poly([[-660,392],[660,392],[660,416],[-660,416]], withAlpha('#2c3654',0.35), null, 0, -0.45);
    for (let i=0;i<16;i++){
      const bx=-620+i*80, bh=40+((i*53)%70);
      poly([[bx,392],[bx,392-bh],[bx+42,392-bh],[bx+42,392]], withAlpha('#2c3654',0.55), null, 0, -0.4);
      if (i%3===0)
        poly([[bx+8,392-bh+10],[bx+8,392-bh+22],[bx+16,392-bh+22],[bx+16,392-bh+10]],
             withAlpha('#ffd79a',0.5), null, 0, -0.39);
    }
    for (let i=0;i<3;i++){
      const bx = -300+i*260 + Math.sin(t*0.3+i)*20, by = 150+i*20;
      line([[bx-9,by],[bx,by-5],[bx+9,by]], withAlpha('#f6e7cf',0.4), 2, -0.35);
    }
    // a tiny brass band marching across the deck, for "no dramatic entrance"
    // a tiny marching band, drawn at a legible size
    for (let i=0;i<4;i++){
      const x = -520 + ((i*44 + t*18) % 132);
      const bob = Math.abs(Math.sin(t*6+i*0.8))*5;
      line([[x-6,dy-14-bob],[x-10,dy+2-bob]], C.ink, 4, 0.32);
      line([[x+6,dy-14-bob],[x+10,dy+2-bob]], C.ink, 4, 0.32);
      roundRect(x, dy-46-bob, 24, 34, 9, i%2?'#c8423a':'#e0a32e', null, 0, 0.32);
      circle(x, dy-58-bob, 12, '#f2d8bb', C.ink, 1.8, 0.32);
      // instrument
      line([[x+12,dy-48-bob],[x+34,dy-64-bob]], C.ink, 4, 0.32);
      circle(x+38, dy-68-bob, 7, C.amberLight, null, 0, 0.32);
      // music stand with a sheet on it
      line([[x-16,dy-30-bob],[x-24,dy+10-bob]], C.ink, 3, 0.31);
      poly([[x-40,dy-46-bob],[x-8,dy-46-bob],[x-12,dy-32-bob],[x-44,dy-32-bob]],
           withAlpha('#f7f2e6',0.95), null, 0, 0.315);
    }
    label('NO DRAMATIC ENTRANCE', -180, dy+150, '#fff', 0.2, 13);
    text('JUST STEEL, CONCRETE, MATHS', 0, 150, {size:28, color:'#ffe9c9', depth:0.1});
  }
};
