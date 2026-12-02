// Full-story visual-design pass. All material is generated as Canvas paths,
// gradients, shapes and layered artwork. Positions, trajectories, timing,
// light and colors are authored teaching illustrations, not scientific data.
import {gasLesson,lightWindow} from './story-2d-learning.js';
import {apparentPosition,receivedBrightness,questionVisibility} from './story-2d-beats.js';
import {massComparisonState} from './story-2d-comparisons.js';
import {signalTiming} from './story-2d-explain.js';
const sat=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,q)=>a+(b-a)*q;
const smooth=q=>{q=sat(q);return q*q*(3-2*q);};
const between=(t,a,b)=>sat((t-a)/(b-a));
const phase=x=>((x%1)+1)%1;

// Plot both rows on the same illustrative time scale, retaining the source
// schedule so the dots, marks and reception counts cannot disagree.
export function signalLayout(t) {
 const {emit,arrival}=signalTiming,scale=3.5;
 return {
  emitted:emit.map(v=>(v-emit[0])/scale),
  received:arrival.map(v=>(v-arrival[0])/scale),
  emittedCount:emit.filter(v=>v<=t).length,
  receivedCount:arrival.filter(v=>v<=t).length
 };
}

export function makeWideDesign({ctx,palette:P,PI,TAU,hash,path,ellipse,round,label,glow,arrow,ship,traveller,hole,star,observer}){
 function text(message,x,y,size=14,color=P.cream,align='center',weight=600){
  label(message,x,y,size,color,align,weight);
 }
 function note(message){text(message,640,528,11,P.muted);}
 function dash(points,color=P.muted,width=2,alpha=.7){
  ctx.save();ctx.setLineDash([7,8]);path(points,color,width,alpha);ctx.restore();
 }
 function dot(x,y,color=P.blue,r=4,opacity=1){
  ctx.save();ctx.globalAlpha*=opacity;glow(x,y,r*5,color,.14);
  ellipse(x,y,r,r,color);ctx.restore();
 }
 function softDisc(cx,cy,r,color){
  glow(cx,cy,r*2.2,color,.15);ellipse(cx,cy,r,r,'#03070d',P.gold,2);
 }
 function tile(x,y,size,angle=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  round(-size,-size,size*2,size*2,9,'#d79567','#ffd0a1');
  round(-size*.48,-size*.48,size*.96,size*.96,5,'#345b6b','#c9e3dc');
  ellipse(0,0,size*.17,size*.17,P.blue);ctx.restore();
 }
 function orbit(cx,cy,rx,ry,color,alpha=.4){
  ctx.save();ctx.globalAlpha*=alpha;ellipse(cx,cy,rx,ry,null,color,1.5);ctx.restore();
 }
 function progressLine(x,y,width,values,completed,color){
  path([[x,y],[x+width,y]],'#7998a0',2,.55);
  values.forEach((v,i)=>{
   const px=x+width*v;
   path([[px,y-9],[px,y+9]],i<completed?color:'#46616b',3,.9);
   if(i<completed)dot(px,y,color,3);
  });
 }

 // Opening / ending: route is a counterfactual outside the horizon. This is
 // a separate diagram, not a sudden reversal of the exterior world track.
 function turnAway(t,ending){
  const p=ending?smooth(between(t,570.75,575.47)):smooth(between(t,13.3,18.48));
  softDisc(965,325,105,'rgba(225,138,88,.17)');
  for(let i=0;i<3;i++)orbit(965,325,135+i*35,135+i*35,P.blue,.12);
  const x=mix(540,340,p);
  ship(x,325,.85,t,PI);
  for(let i=0;i<7;i++)dot(x+100+i*9,325+Math.sin(t*7+i)*3,i%2?P.gold:P.blue,2.4,.7);
  arrow(550,405,240,405,P.blue,3);
  dash([[570,325],[780,325]],P.gold,2,.5);
  text('TURN AWAY',335,245,18,P.blue);
  text('AN EXTERIOR CHOICE',335,271,12,P.cream);
  text('BLACK HOLE',965,485,14,P.gold);
  note('THOUGHT EXPERIMENT · NOT AN ESCAPE FROM INSIDE');
 }

 // Darkness is not itself an empty region or a physical surface. The
 // moving star and the grid are illustrative, not measured trajectory data.
 function gravity(t){
  const cx=690,cy=320;
  for(let j=0;j<9;j++){
   const points=[];
   for(let i=0;i<=100;i++){
    const x=150+i*10,z=(x-cx)/150;
    points.push([x,180+j*35+(j-4)*9*Math.exp(-(z*z))]);
   }
   path(points,P.blue,1.4,.26);
  }
  orbit(cx,cy,186,104,P.blue,.6);
  const a=t*.35;star(cx+Math.cos(a)*186,cy+Math.sin(a)*104,10,P.gold);
  softDisc(cx,cy,85,'rgba(215,139,92,.12)');
  text('DARK ≠ EMPTY',200,225,19,P.cream,'left');
  text('GRAVITY CAN AFFECT',200,254,13,P.blue,'left');
  text('THE SURROUNDINGS',200,274,13,P.blue,'left');
  text('ILLUSTRATIVE ORBIT',905,464,12,P.gold);
  note('STYLIZED GRID AND ORBIT · NOT A MEASUREMENT');
 }

 // Same absolute-time tracked parcel and trail as the previous storyboard;
 // the disk is a stylized layer, not a fluid or radiation simulation.
 function gas(t){
  const s=gasLesson(t),cx=520,cy=330;
  glow(cx,cy,330,'rgba(227,115,58,.16)');
  for(let j=0;j<9;j++){
   const r=105+j*22;
   orbit(cx,cy,r,r*.37,j%2?P.gold:P.orange,.28);
   for(let k=0;k<5;k++){
    const a=t*(.14+j*.008)+k*TAU/5+j*.33;
    dot(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.37,j%2?P.gold:P.orange,1.8,.55);
   }
  }
  const trail=[];
  for(let i=36;i>=0;i--){
   const h=gasLesson(Math.max(114.21,t-i*.1));
   trail.push([cx+Math.cos(h.angle)*h.radius,cy+Math.sin(h.angle)*h.radius*.37]);
  }
  path(trail,P.cream,3,.8);
  ellipse(cx,cy,62,62,'#03070d',P.gold,2);
  dot(cx+Math.cos(s.angle)*s.radius,cy+Math.sin(s.angle)*s.radius*.37,P.cream,6);
  text('HOT ORBITING GAS',920,245,17,P.gold);
  text('MOVES INWARD',920,275,14,P.cream);
  arrow(1020,312,830,312,P.gold,3);
  text('ONE PARCEL TRACKED',520,475,13,P.blue);
  note('STYLIZED MOTION · NOT A FLUID OR HEATING SIMULATION');
 }

 // Equal-time position marks show an authored apparent slowdown as received
 // by the distant friend. The marked line is not a visible surface.
 function slowing(t){
  const x=apparentPosition(t),horizon=700;
  round(170,230,910,170,4,'rgba(54,115,139,.09)');
  dash([[horizon,205],[horizon,435]],P.gold,2,.9);
  observer(230,315,.55,t);ship(x,315,.55,t);
  text('DISTANT FRIEND',230,245,14,P.blue);
  text('HORIZON MARKER',horizon,192,13,P.gold);
  path([[320,390],[650,390]],P.muted,2,.6);
  for(let i=4;i>=0;i--){
   const sample=t-i*.65;if(sample<210.17)continue;
   const mark=apparentPosition(sample);
   path([[mark,380],[mark,400]],P.gold,3,.8);dot(mark,390,P.blue,3);
  }
  arrow(320,445,650,445,P.muted,2);
  text('EQUAL-TIME MARKS CROWD TOGETHER',485,478,14,P.cream);
  note('DISTANT IMAGE · MOTION IS ILLUSTRATIVE, NOT CALCULATED');
 }

 // Reception and emission are two events for each pulse. Motion and the
 // numerical schedule are editorial; source signal timing remains unchanged.
 function signals(t){
  // Keep the same left-to-right geography as the preceding observer shot:
  // the friend is farther out on the left, the ship is nearer the hole.
  observer(230,270,.55,t);ship(1040,270,.62,t);
  text('FRIEND RECEIVES',230,206,15,P.gold);
  text('YOU SEND',1040,206,15,P.blue);
  arrow(950,270,330,270,P.muted,2);
  const {emit,arrival}=signalTiming;
  arrival.forEach((a,i)=>{
   const q=(t-emit[i])/(a-emit[i]);
   if(q>=0&&q<=1)dot(mix(950,330,q),270,i%2?P.blue:P.gold,5);
  });
  text('WIDENING ARRIVAL GAPS',180,361,12,P.gold,'left');
  text('EVENLY SPACED EMISSIONS',760,361,12,P.blue,'left');
  const marks=signalLayout(t);
  progressLine(180,400,300,marks.received,marks.receivedCount,P.gold);
  progressLine(760,400,300,marks.emitted,marks.emittedCount,P.blue);
  note('ILLUSTRATIVE PULSES · PROPAGATION IS NOT CALCULATED');
 }

 // Wave spacing and brightness are independent visual properties. The image
 // opacity meets the existing distantView() model at the next editorial cut.
 function redshift(t){
  observer(235,235,.48,t);ship(1040,235,.48,t);
  text('RECEIVED FAR AWAY',235,198,13,P.gold);
  text('EMITTED NEAR THE HOLE',1040,198,13,P.blue);
  for(let row=0;row<2;row++){
   const x0=row?705:175,w=row?260:250,cycles=row?7:3;
   const pts=[];for(let i=0;i<=160;i++){
    const q=i/160;pts.push([x0+q*w,325+30*Math.sin(q*cycles*TAU+t*2)]);
   }
   path(pts,row?P.blue:P.orange,3,.95);
  }
  arrow(640,325,515,325,P.muted,2);
  text('LONGER WAVELENGTH',300,397,13,P.orange);
  text('SHORTER WAVELENGTH',835,397,13,P.blue);
  if(t>=219.32){
   ctx.save();ctx.globalAlpha=receivedBrightness(t);ship(300,449,.40,t,PI);ctx.restore();
   text('FADING IMAGE',300,493,12,P.muted);
  }
  note('WAVE COLOR AND BRIGHTNESS ARE SYMBOLIC · NOT A SPECTRUM');
 }

 // Both radial lanes reuse the same absolute-time model from the previous
 // pass, including the smaller traveller remaining outside the boundary.
 function mass(t){
  const s=massComparisonState(t),small=s.focus==='small';
  const lanes=[{x:130,h:420,title:'SMALLER MASS',color:P.gold,active:small},
               {x:670,h:950,title:'SUPERMASSIVE',color:P.blue,active:!small}];
  lanes.forEach(l=>{
   ctx.save();ctx.globalAlpha=l.active?1:.38;
   round(l.x,225,480,185,4,'rgba(85,151,161,.06)');
   dash([[l.h,200],[l.h,430]],l.color,2,.9);
   text(l.title,l.x+240,185,16,l.color);
   text('HORIZON',l.h,215,11,l.color);
   text('OUTSIDE',l.x+90,253,11,P.blue);
   text('INSIDE',l.x+400,253,11,P.gold);
   arrow(l.x+45,440,l.x+435,440,P.muted,2);
   ctx.restore();
  });
  ctx.save();ctx.globalAlpha=small?1:.38;ctx.translate(s.smallX,325);ctx.scale(s.smallStretch,1/Math.sqrt(s.smallStretch));traveller(0,0,.43,t,-PI/2);ctx.restore();
  ctx.save();ctx.globalAlpha=small?.38:1;traveller(s.largeX,325,.43,t,-PI/2);ctx.restore();
  text('TIDES CAN BE STRONG',370,475,12,small?P.cream:P.muted);
  text('BEFORE CROSSING',370,494,12,small?P.cream:P.muted);
  text('TIDES CAN BE WEAKER',910,475,12,small?P.muted:P.cream);
  text('AT THE HORIZON',910,494,12,small?P.muted:P.cream);
  note('NON-ROTATING COMPARISON · NOT TO SCALE · CONDITIONS VARY');
 }

 // Infinity here is an idealized mathematical limit. The glowing marks are
 // not an interior camera, observed object, or quantum-gravity outcome.
 function classical(t){
  const r=mix(85,30,between(t,362.28,369.1)),cx=405,cy=320;
  for(let i=0;i<12;i++){
   const a=i*TAU/12;
   const x1=cx+Math.cos(a)*180,y1=cy+Math.sin(a)*125;
   const x2=cx+Math.cos(a)*(r+12),y2=cy+Math.sin(a)*(r+12)*.7;
   arrow(x1,y1,x2,y2,i%2?P.blue:P.gold,1.5);
  }
  glow(cx,cy,180,'rgba(225,140,90,.12)');
  ellipse(cx,cy,r,r,'#03070d',P.gold,2);
  text('CLASSICAL LIMIT',405,482,14,P.gold);
  text('DENSITY → ∞',405,506,14,P.cream);
  text('EQUATIONS REACH',830,260,18,P.cream);
  text('THEIR LIMIT',830,285,18,P.cream);
  path([[730,310],[930,310]],P.blue,2,.7);
  text('WHAT REPLACES THEM?',830,345,14,P.blue);
  text('THE DEEPEST INTERIOR IS UNKNOWN',830,370,12,P.muted);
  note('IDEALIZED CLASSICAL MODEL · NOT AN OBSERVATION');
 }

 function questions(t){
  const v=questionVisibility(t),items=[
   {x:265,title:'INFINITE DENSITY?',color:P.gold},
   {x:640,title:'SOMETHING ELSE?',color:P.blue},
   {x:1015,title:'SPACE AND TIME?',color:P.cream}
  ];
  items.forEach((item,i)=>{
   ctx.save();ctx.globalAlpha=.18+.82*v[i];
   glow(item.x,305,120,item.color,.06);
   ellipse(item.x,305,64,64,'rgba(13,32,43,.65)',item.color,2);
   text('?',item.x,325,56,item.color);
   text(item.title,item.x,420,13,item.color);
   ctx.restore();
  });
  if(t>=391.61)text('WE DO NOT YET KNOW',640,482,16,P.cream);
  note('OPEN QUESTIONS · NOT A PHYSICAL INTERIOR VIEW');
 }

 // The later light ray is a conditional example; no universal statement about
 // all later events or an actual causal trajectory follows from the picture.
 function access(t){
  const q=lightWindow(t).cycle;
  star(215,265,14,P.gold);star(215,385,14,P.muted);
  traveller(1035,320,.72,t);
  text('DISTANT EVENTS',215,205,14,P.gold);
  text('YOU',1035,205,14,P.blue);
  path([[275,265],[930,265]],P.blue,2,.7);
  dash([[275,385],[930,385]],P.muted,2,.7);
  const arrived=sat(q*1.65),late=sat(Math.max(0,q-.38)*.9);
  dot(mix(275,930,arrived),265,P.blue,6);
  dot(mix(275,930,late),385,P.muted,4);
  text(arrived>=1?'RECEIVED · CAN BE SEEN':'LIGHT EN ROUTE',600,245,13,P.blue);
  text('A LATER SIGNAL MAY NOT ARRIVE IN TIME',600,424,13,P.muted);
  note('ILLUSTRATIVE ACCESS TO LIGHT · NOT A CALCULATED CAUSAL PATH');
 }

 // The state icon and the particles are visual placeholders; the arrow does
 // not claim a specific information-recovery mechanism or resolution.
 function paradox(t){
  tile(255,320,45,Math.sin(t*.4)*.1);
  softDisc(640,320,82,'rgba(226,138,84,.12)');
  for(let i=0;i<26;i++){
   const a=i*2.399963,r=25+(i%6)*14+phase(t*.08+i*.1)*14;
   dot(1015+Math.cos(a)*r,320+Math.sin(a)*r*.75,i%2?P.blue:P.gold,2.5);
  }
  arrow(330,320,520,320,P.blue,2.5);arrow(760,320,915,320,P.gold,2.5);
  text('FALLING STATE',255,210,15,P.blue);
  text('BLACK HOLE',640,210,15,P.gold);
  text('RADIATION',1015,210,15,P.blue);
  text('WHAT HAPPENS TO THE INFORMATION?',640,470,17,P.cream);
  note('OPEN QUESTION · SYMBOLIC OBJECT AND RADIATION');
 }

 function radioDish(x,y){
  path([[x,y+18],[x,y+80]],'#91aeb0',5);path([[x-28,y+80],[x+28,y+80]],'#91aeb0',4);
  ctx.beginPath();ctx.ellipse(x,y,36,19,-.2,0,PI);ctx.strokeStyle=P.blue;ctx.lineWidth=4;ctx.stroke();
  path([[x,y+14],[x+16,y-19]],'#91aeb0',2);dot(x+16,y-19,P.gold,3);
 }
 function evidence(t,shadow){
  if(!shadow){
   orbit(360,320,170,100,P.blue,.65);ellipse(360,320,36,36,'#03070d',P.gold,2);
   const a=t*.3;star(360+Math.cos(a)*170,320+Math.sin(a)*100,10,P.gold);
   for(let i=0;i<3;i++)radioDish(790+i*105,305+(i%2)*12);
   text('STELLAR MOTION',360,205,16,P.blue);
   text('RADIO ARRAY',895,205,16,P.gold);
   text('INFER GRAVITY',360,474,13,P.cream);
   text('RECONSTRUCT A SHADOW',895,474,13,P.cream);
   note('SYMBOLIC EVIDENCE · NOT MEASURED OR TELESCOPE DATA');
  }else{
   for(let i=0;i<3;i++)radioDish(210+i*110,315+(i%2)*10);
   arrow(510,325,630,325,P.blue,2.5);
   glow(865,325,180,'rgba(235,128,70,.2)');
   ellipse(865,325,100,100,'#050912',P.gold,9);
   ellipse(865,325,73,73,'#050912');
   text('GROUND RADIO ARRAY',320,205,15,P.blue);
   text('SHADOW IMAGE',865,205,15,P.gold);
   text('SHADOW ≠ EVENT HORIZON',865,485,13,P.cream);
   note('SYMBOLIC RECONSTRUCTION · NOT ACTUAL TELESCOPE DATA');
  }
 }

 return {draw(scene,t){switch(scene){
  case 'choice':turnAway(t,false);return true;
  case 'chooseAway':turnAway(t,true);return true;
  case 'gravity':gravity(t);return true;
  case 'gasLesson':gas(t);return true;
  case 'slowing':slowing(t);return true;
  case 'signals':signals(t);return true;
  case 'redshift':case 'redshiftFainter':redshift(t);return true;
  case 'massComparison':mass(t);return true;
  case 'classicalBreakdown':classical(t);return true;
  case 'questions':questions(t);return true;
  case 'lightWindow':access(t);return true;
  case 'paradoxChain':paradox(t);return true;
  case 'evidenceBridge':evidence(t,false);return true;
  case 'shadowObservation':evidence(t,true);return true;
  default:return false;
 }}};
}
