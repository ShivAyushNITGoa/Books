// Cue-level storytelling additions. These are procedural 2.5D teaching
// graphics. They are not ray tracing, telemetry, fluid dynamics, or a model
// of a black-hole interior. Timings follow the unverified caption draft.
const clamp01=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,u)=>a+(b-a)*u;
const smooth=x=>{x=clamp01(x);return x*x*(3-2*x);};
const between=(t,a,b)=>clamp01((t-a)/(b-a));
const cycle=x=>((x%1)+1)%1;

// One-dimensional motion for a distant-view teaching diagram. Equal time
// steps produce smaller and smaller displacements. This is authored, not a
// numerical image of a real infalling object or a relativistic calculation.
export function apparentPosition(t){
 const elapsed=Math.max(0,t-210.17);
 return 320+270*(1-Math.exp(-elapsed*.72));
}
export function questionVisibility(t){
 return [
  smooth((t-384.66)/.55),
  smooth((t-387.25)/.55),
  smooth((t-388.52)/.55)
 ];
}
export function receivedBrightness(t){
 return mix(1,.9,smooth(between(t,219.32,222.35)));
}

export function makeBeatScenes({ctx,palette:P,PI,TAU,hash,path,ellipse,round,label,glow,arrow,ship,traveller,hole,clock,panel,star,galaxy,observer,infoBits}){
 function text(text,x,y,size=14,color=P.cream,align='center'){
  label(text,x,y,size,color,align);
 }
 function small(text,x=640,y=520){
  textLine(text,x,y,11,P.muted);
 }
 function textLine(message,x,y,size,color){
  label(message,x,y,size,color,'center');
 }
 function frame(x,y,w,h){
  round(x,y,w,h,9,'rgba(14,31,43,.8)','rgba(126,168,178,.42)');
 }
 function dash(points,color=P.gold,width=2){
  ctx.save();
  ctx.setLineDash([8,8]);
  path(points,color,width,.85);
  ctx.restore();
 }
 function light(x,y,r,color){
  glow(x,y,r*5,color,.12);
  ellipse(x,y,r,r,color);
 }
 function cubic(p,q){
  const a=1-q;
  return [
   a*a*a*p[0][0]+3*a*a*q*p[1][0]+3*a*q*q*p[2][0]+q*q*q*p[3][0],
   a*a*a*p[0][1]+3*a*a*q*p[1][1]+3*a*q*q*p[2][1]+q*q*q*p[3][1]
  ];
 }
 function bezier(points,color,width=2){
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  ctx.bezierCurveTo(...points[1],...points[2],...points[3]);
  ctx.strokeStyle=color;
  ctx.lineWidth=width;
  ctx.stroke();
 }

 // 0:13–0:18: the sensible turn-away is a hypothetical choice, before the
 // existing absolute-time exterior approach resumes. The arrow is a graphic,
 // not a physical maneuver in the continuous exterior world.
 function sensibleChoice(t){
  panel(100,150,1080,390);
  const p=smooth(between(t,13.3,18.48));
  hole(925,325,.88,t,{disk:false});
  const x=mix(535,330,p);
  ship(x,325,.85,t,PI);
  const trailStart=x+100;
  for(let i=0;i<7;i++){
   light(trailStart+i*9,325+Math.sin(t*7+i)*3,2.5,i%2?P.gold:P.blue);
  }
  arrow(570,415,275,415,P.blue,3);
  text('A SENSIBLE CHOICE',360,240,15,P.blue);
  text('TURN AWAY',350,450,13,P.cream);
  text('BLACK HOLE',925,470,13,P.gold);
  small('EXTERIOR THOUGHT EXPERIMENT · NOT A COMPUTED TRAJECTORY');
 }

 // 0:33–0:41: show gravitational effects around an apparently dark object.
 // A movable star on a stylized track is an illustrative visual cue, not
 // a statement that the narrated traveller actually sees such an orbit.
 function gravityContext(t){
  panel(110,155,1060,380);
  const cx=675,cy=325;
  for(let j=0;j<7;j++){
   const base=195+j*43;
   const pts=[];
   for(let i=0;i<=90;i++){
    const x=160+i*11;
    const z=(x-cx)/175;
    const bend=18*Math.exp(-z*z)*(j-3);
    pts.push([x,base+bend]);
   }
   path(pts,P.blue,1.2,.25);
  }
  ellipse(cx,cy,165,105,null,'rgba(139,211,219,.5)',2);
  const a=t*.35;
  star(cx+Math.cos(a)*165,cy+Math.sin(a)*105,10,P.gold);
  hole(cx,cy,.65,t,{disk:false});
  text('DARK DOES NOT MEAN EMPTY',330,225,16,P.cream);
  text('GRAVITY CAN AFFECT THE SURROUNDINGS',330,255,12,P.blue);
  small('STYLIZED ORBIT AND GRID · NOT MEASURED DATA');
 }

 // 0:41 and 2:27: a radial diagram inside the horizon. Both matter and
 // outward-directed light have inward-directed future paths in this simple
 // classical picture. A dashed rule is a diagram marker, not a surface.
 function trappedExamples(t){
  panel(105,150,1070,390);
  frame(140,195,1000,275);
  round(160,238,425,155,4,'rgba(75,139,158,.08)');
  round(585,238,540,155,4,'rgba(202,124,79,.08)');
  dash([[585,220],[585,410]]);
  text('OUTSIDE',350,225,13,P.blue);
  text('INSIDE',855,225,13,P.gold);
  text('HORIZON',585,210,13,P.cream);
  ship(740,315,.48,t,PI);
  light(905,315,7,P.blue);
  arrow(760,370,850,370,P.gold,3);
  arrow(925,370,1015,370,P.blue,3);
  text('MATTER',740,280,12,P.gold);
  text('LIGHT',905,280,12,P.blue);
  text('FUTURE PATHS GO DEEPER',880,445,13,P.cream);
  small('RADIAL CAUSAL SCHEMATIC · NOT COMPUTED PATHS');
 }

 // 1:21–1:25: a visual bridge between spacetime curvature and the light-path
 // diagram in the next cue. A deformation of a flat grid is a metaphor only.
 function curvedSpace(t){
  panel(105,150,1070,390);
  const cx=650,cy=325;
  for(let row=0;row<7;row++){
   const base=190+row*45;
   const pts=[];
   for(let i=0;i<=100;i++){
    const x=150+i*10;
    const d=(x-cx)/160;
    const bend=(row-3)*13*Math.exp(-d*d);
    pts.push([x,base+bend]);
   }
   path(pts,P.blue,1.6,.32);
  }
  for(let col=0;col<11;col++){
   const base=165+col*95;
   const pts=[];
   for(let i=0;i<=70;i++){
    const y=170+i*4.5;
    const d=(y-cy)/105;
    const bend=(col-5)*4*Math.exp(-d*d);
    pts.push([base+bend,y]);
   }
   path(pts,P.blue,1.3,.23);
  }
  hole(cx,cy,.65,t,{disk:false});
  star(220,325,14,P.gold);
  ship(1065,325,.47,t,PI);
  const curve=[[240,325],[370,325],[420,206],[650,235]];
  const next=[[650,235],[840,190],[935,325],[1012,325]];
  bezier(curve,P.gold,3);
  bezier(next,P.gold,3);
  const q=cycle(t*.14);
  const pt=q<.5?cubic(curve,q*2):cubic(next,(q-.5)*2);
  light(pt[0],pt[1],5,P.gold);
  text('CURVED SPACETIME',650,205,15,P.cream);
  small('GRID IS A METAPHOR · LIGHT PATH IS NOT COMPUTED');
 }

 // 2:09–2:18: a conditional comparison, not a claim that a supermassive
 // black hole is always quiet or that its environment is safe.
 function quietChoice(t,risk){
  panel(105,150,1070,390);
  if(!risk){
   frame(145,195,460,275);
   frame(675,195,460,275);
   hole(375,330,.70,t);
   hole(905,330,.70,t,{disk:false});
   ship(1010,395,.34,t,PI);
   text('ACTIVE SURROUNDINGS',375,235,14,P.orange);
   text('QUIETER EXAMPLE',905,235,14,P.blue);
   text('HOT GAS AND RADIATION',375,445,12,P.muted);
   text('LESS BRIGHT GAS SHOWN',905,445,12,P.cream);
   arrow(600,330,680,330,P.muted,2);
  }else{
   hole(740,325,1.0,t,{disk:false});
   ship(410,325,.82,t);
   arrow(515,325,600,325,P.blue,2);
   for(let i=0;i<12;i++){
    const a=i*2.4+t*.025;
    const r=175+hash(i+19)*70;
    light(740+Math.cos(a)*r,325+Math.sin(a)*r*.75,2,i%2?P.blue:P.gold);
   }
   text('A QUIETER NEIGHBORHOOD',420,225,15,P.blue);
   text('QUIETER DOES NOT MEAN SAFE',430,468,13,P.cream);
  }
  small('ILLUSTRATIVE COMPARISON · CONDITIONS VARY');
 }

 // 3:30: equal time samples of an exponentially slowing authored marker.
 // Draw only samples that exist inside the sequence: old positions are
 // spaced farther apart than recent positions. The dashed line is a diagram.
 function slowing(t){
  panel(105,150,1070,390);
  frame(145,195,990,275);
  dash([[700,235],[700,412]],P.gold,2);
  text('HORIZON MARKER',700,220,12,P.gold);
  text('DISTANT FRIEND',225,235,13,P.blue);
  observer(225,290,.40,t);
  // Mark positions on an aligned time strip so that crowding remains legible
  // instead of piling several translucent spacecraft on top of one another.
  path([[320,385],[650,385]],P.muted,2,.5);
  for(let i=4;i>=0;i--){
   const sample=t-i*.65;
   if(sample<210.17)continue;
   const x=apparentPosition(sample);
   path([[x,375],[x,395]],P.blue,3,.45+i*.1);
   ellipse(x,385,4,4,P.gold);
  }
  ship(apparentPosition(t),315,.50,t);
  arrow(320,420,650,420,P.muted,2);
  text('EQUAL-TIME SNAPSHOTS CROWD TOGETHER',485,456,12,P.cream);
  small('DISTANT IMAGE · MOTION IS ILLUSTRATIVE, NOT COMPUTED');
 }

 // 3:39: the wave spacing communicates lower frequency. The image opacity
 // is a separate illustrative brightness cue: the wave amplitude is not
 // used as a physical brightness measurement.
 function redderFainter(t){
  panel(105,150,1070,390);
  frame(145,195,990,275);
  ship(270,265,.56,t);
  observer(1000,265,.50,t);
  const brightness=receivedBrightness(t);
  ctx.save();
  ctx.globalAlpha=brightness;
  ship(1000,365,.45,t,PI);
  ctx.restore();
  for(let row=0;row<2;row++){
   const x0=row?685:250;
   const width=row?210:230;
   const cycles=row?3:7;
   const color=row?P.orange:P.blue;
   const pts=[];
   for(let i=0;i<=160;i++){
    const q=i/160;
    pts.push([x0+q*width,365+28*Math.sin(q*cycles*TAU-t*2)]);
   }
   path(pts,color,3,.9);
  }
  arrow(510,365,635,365,P.muted,2);
  text('SHORTER WAVE',365,430,12,P.blue);
  text('LONGER WAVE',790,430,12,P.orange);
  text('RECEIVED IMAGE',1000,430,12,P.muted);
  small('COLOR AND FADING ARE ILLUSTRATIVE · NOT A SPECTRUM');
 }

 // 4:06: both accounts refer to different observations of the same trip.
 // The icons are not a quantitative pair of synchronized clocks.
 function bothViews(t){
  panel(105,150,1070,390);
  frame(145,195,455,275);
  frame(680,195,455,275);
  traveller(285,330,.75,t);
  clock(450,330,65,t,1,P.blue);
  observer(875,315,.60,t);
  for(let i=0;i<5;i++){
   const x=760+[0,38,90,158,245][i];
   path([[x,380],[x,399]],P.gold,3,.8);
  }
  text('ON BOARD',370,235,14,P.blue);
  text('CLOCK TICKS LOCALLY',370,445,12,P.cream);
  text('FAR AWAY',905,235,14,P.gold);
  text('SIGNALS ARRIVE LATER',905,445,12,P.cream);
  small('TWO VIEWS OF ONE JOURNEY · NOT A CLOCK-RATE CALCULATION');
 }

 // 4:25: the streaming joke is kept metaphorical; it does not claim that
 // all outside light is blocked or that a particular future is observable.
 function notStreaming(t){
  panel(105,150,1070,390);
  traveller(290,335,.85,t);
  frame(445,195,640,280);
  round(480,228,570,195,8,'#122a39','#688f9a');
  for(let i=0;i<3;i++){
   const x=520+i*165;
   round(x,255,130,92,4,'#274753','#7498a0');
   if(i===0)star(x+65,300,13,P.gold);
   if(i===1)galaxy(x+65,300,.38,t);
   if(i===2)for(let j=0;j<5;j++)round(x+22+j*18,320-(j%3)*14,12,20+(j%3)*14,2,P.blue);
  }
  path([[500,400],[1020,400]],P.muted,2,.5);
  ellipse(500+cycle(t*.08)*520,400,5,5,P.gold);
  path([[485,220],[1045,430]],P.orange,5,.8);
  text('NOT A COSMIC STREAMING SERVICE',765,452,13,P.cream);
  small('METAPHOR · THE LIGHT THAT REACHES YOU MATTERS');
 }

 // 5:10: the pasta joke is an analogy for tidal deformation, never a
 // depiction of a literal transformation or biomechanics.
 function pastaName(t){
  panel(105,150,1070,390);
  frame(145,195,990,275);
  traveller(360,330,.90,t,0,1.7);
  arrow(485,330,650,330,P.muted,2);
  ellipse(850,348,130,58,'#354e59','#a6bcb7',3);
  ellipse(850,340,105,40,'#172d39','#8caaa9',2);
  for(let i=0;i<7;i++){
   ctx.beginPath();
   ctx.ellipse(850,340,30+i*9,12+i*3,.05*Math.sin(t*.4+i),.2,PI*1.85);
   ctx.strokeStyle=i%2?P.gold:P.orange;
   ctx.lineWidth=3;
   ctx.stroke();
  }
  text('TIDAL STRETCHING',360,448,13,P.blue);
  text('THE NAME IS A METAPHOR',850,448,13,P.gold);
  small('NOT A LITERAL TRANSFORMATION · DEFORMATION IS EXAGGERATED');
 }

 // 5:34: comparatively weak tides at crossing are not a safe escape route.
 function temporaryComfort(t){
  panel(105,150,1070,390);
  frame(145,195,455,275);
  frame(680,195,455,275);
  traveller(365,330,.85,t);
  clock(480,330,48,t,1,P.blue);
  dash([[790,255],[790,400]],P.gold,2);
  ship(900,330,.55,t);
  arrow(850,400,1035,400,P.gold,2);
  text('LESS SEVERE TIDES',370,235,14,P.blue);
  text('STILL INSIDE',905,235,14,P.gold);
  text('MAY CROSS INTACT',370,448,12,P.cream);
  text('NO PATH BACK OUT',905,448,12,P.cream);
  small('CONDITIONAL EXAMPLE · NOT A GUARANTEE OF SAFETY');
 }

 // 6:02: the infinity is a classical mathematical limit, not an observed
 // density or evidence that a literal infinite-density point was measured.
 function classicalLimit(t){
  panel(105,150,1070,390);
  frame(145,195,455,275);
  frame(680,195,455,275);
  const p=between(t,362.28,369.1);
  const r=mix(85,30,p);
  for(let i=0;i<10;i++){
   const a=i*TAU/10;
   arrow(370+Math.cos(a)*140,330+Math.sin(a)*100,370+Math.cos(a)*(r+8),330+Math.sin(a)*(r+8)*.72,P.blue,1.5);
  }
  ellipse(370,330,r,r,'#07101a',P.gold,2);
  text('CLASSICAL LIMIT',370,235,14,P.gold);
  text('DENSITY → ∞',370,447,15,P.cream);
  round(785,260,245,125,7,'#243c49','#72939a');
  text('EQUATIONS FAIL',908,309,17,P.cream);
  text('WHAT REPLACES THEM?',908,346,13,P.blue);
  text('NOT AN OBSERVATION',908,447,12,P.muted);
  small('IDEALIZED NON-ROTATING MODEL · QUANTUM OUTCOME UNKNOWN');
 }

 // 6:24: questions appear with the actual successive draft cues rather than
 // orbiting unrelated labels. Their visibility is based on absolute time.
 function uncertainty(t){
  panel(105,150,1070,390);
  const values=questionVisibility(t);
  const cards=[
   {x:145,title:'INFINITE DENSITY?',color:P.gold},
   {x:485,title:'SOMETHING ELSE?',color:P.blue},
   {x:825,title:'SPACE AND TIME?',color:P.cream}
  ];
  cards.forEach((card,i)=>{
   ctx.save();
   ctx.globalAlpha=.12+.88*values[i];
   frame(card.x,215,310,220);
   ellipse(card.x+155,315,40,40,'#172c3a',card.color,2);
   text('?',card.x+155,330,40,card.color);
   text(card.title,card.x+155,405,13,card.color);
   ctx.restore();
  });
  if(t>=391.61)text('WE DO NOT YET KNOW',640,480,15,P.cream);
  small('UNANSWERED QUESTIONS · NOT AN INTERIOR VIEW');
 }

 // 7:16: isolate the three factors named in the narration. Neither the
 // drawn path nor the photon lines are calculated causal curves.
 function whatMatters(t){
  panel(105,150,1070,390);
  const x=[180,500,820];
  for(const left of x)frame(left,200,280,230);
  hole(320,305,.44,t,{disk:false});
  const pts=[];
  for(let i=0;i<=60;i++){
   const q=i/60;
   pts.push([540+q*200,355-65*Math.sin(q*PI)]);
  }
  path(pts,P.blue,2,.8);
  const q=cycle(t*.15);
  traveller(540+q*200,355-65*Math.sin(q*PI),.28,t,-PI/2);
  star(875,300,10,P.gold);
  arrow(905,300,1025,300,P.blue,2);
  light(905+cycle(t*.2)*120,300,4,P.blue);
  text('BLACK HOLE',320,455,13,P.gold);
  text('YOUR TRAJECTORY',640,455,13,P.blue);
  text('LIGHT THAT ARRIVES',960,455,13,P.cream);
  small('CONCEPTUAL FACTORS · NO CALCULATED LIGHT CONES');
 }

 // 8:22: matching colors are an open question about correlations, not a
 // claim that a visible color code or specific mechanism recovers a state.
 function possibleEncoding(t){
  panel(105,150,1070,390);
  frame(145,195,990,275);
  ellipse(340,330,78,78,'#050a12',P.gold,2);
  for(let i=0;i<24;i++){
   const a=i*2.399963;
   const r=95+cycle(t*.12+i*.08)*90;
   light(340+Math.cos(a)*r,330+Math.sin(a)*r*.75,2.5,i%2?P.blue:P.gold);
  }
  arrow(500,330,620,330,P.blue,2);
  text('?',690,348,52,P.cream);
  for(let row=0;row<4;row++)for(let col=0;col<5;col++){
   const color=(row+col)%3?P.blue:P.gold;
   round(790+col*34,270+row*34,19,19,3,color);
  }
  text('RADIATION',340,445,13,P.gold);
  text('INFORMATION?',870,445,13,P.blue);
  small('POSSIBLE CORRELATIONS? · SYMBOLIC, NOT A PROPOSED MECHANISM');
 }

 // 8:40: the ship itself does not solve the information problem by sending
 // a message out from within the horizon; the diagram is not an interior view.
 function noShortcut(t){
  panel(105,150,1070,390);
  frame(145,195,990,275);
  dash([[580,230],[580,410]],P.gold,2);
  observer(345,320,.62,t);
  ship(785,320,.65,t);
  arrow(820,390,980,390,P.gold,3);
  text('OUTSIDE',345,235,13,P.blue);
  text('INSIDE',850,235,13,P.gold);
  text('HORIZON',580,215,12,P.cream);
  text('NO SIGNAL OUT FROM INSIDE',640,448,13,P.cream);
  small('CLASSICAL CAUSAL DIAGRAM · NO CLAIM OF A PHYSICAL INTERIOR VIEW');
 }

 return {
  draw(scene,t,u){
   switch(scene){
    case 'choice':sensibleChoice(t);return true;
    case 'gravity':gravityContext(t);return true;
    case 'lightTrap':case 'escapeExamples':trappedExamples(t);return true;
    case 'curvedSpace':curvedSpace(t);return true;
    case 'quietChoice':quietChoice(t,false);return true;
    case 'quietRisk':quietChoice(t,true);return true;
    case 'slowing':slowing(t);return true;
    case 'redshiftFainter':redderFainter(t);return true;
    case 'bothViews':bothViews(t);return true;
    case 'futureNotStream':notStreaming(t);return true;
    case 'pastaAnalogy':pastaName(t);return true;
    case 'temporaryComfort':temporaryComfort(t);return true;
    case 'classicalBreakdown':classicalLimit(t);return true;
    case 'questions':uncertainty(t);return true;
    case 'whatMatters':whatMatters(t);return true;
    case 'encoded':possibleEncoding(t);return true;
    case 'noShortcut':noShortcut(t);return true;
    default:return false;
   }
  }
 };
}
