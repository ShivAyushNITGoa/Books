// Narration-specific storyboards for the 2.5D study. All positions, paths,
// timings and lighting are authored editorial choices, not measured physics.
// No image plates, WebGL, or physical camera views of the interior are used.

const bound=(x,a,b)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,u)=>a+(b-a)*u;
const unit=(t,a,b)=>bound((t-a)/(b-a),0,1);
const ease=x=>x*x*(3-2*x);
const phase=t=>((t%1)+1)%1;

// Shared absolute-time state is intentionally independent of editorial cuts.
// It is a pedagogical animation, not an orbital or relativistic simulation.
export function rocketStudy(t){
 const p=unit(t,182.17,186.43);
 const turn=ease(unit(t,185.08,186.15));
 return {x:lerp(480,705,p),angle:Math.PI*turn,turn};
}
export function distantView(t){
 const fade=ease(unit(t,222.35,229.4));
 const approach=ease(unit(t,222.35,230.5));
 return {opacity:lerp(.9,.16,fade),x:lerp(370,425,approach)};
}
export function largeTidePass(t){
 const p=ease(unit(t,328.75,333.96));
 return {x:lerp(450,800,p),stretch:1};
}
export function imaginedFuture(t){
 return {
  stars:unit(t,416.44,418.3),
  collision:unit(t,418.1,421.1),
  city:Math.sin(Math.PI*unit(t,419.6,424.86))
 };
}

export function makeNarrativeScenes({ctx,palette:P,PI,TAU,mix,clamp,hash,path,ellipse,round,label,glow,arrow,ship,traveller,hole,clock,panel,star,galaxy,observer,infoBits,horizonModel}){
 function dashed(points,color,width=2){
  ctx.save();
  ctx.setLineDash([8,8]);
  path(points,color,width,.9);
  ctx.restore();
 }
 function pulse(x,y,r,color){
  glow(x,y,r*5,color,.12);
  ellipse(x,y,r,r,color);
 }
 function heading(text,x,y,color=P.cream){
  label(text,x,y,14,color,'center');
 }
 function footnote(text,x=640,y=520){
  label(text,x,y,11,P.muted,'center');
 }
 function outlineRing(x,y,r,color){
  ctx.save();
  ctx.setLineDash([7,7]);
  ellipse(x,y,r,r,null,color,2);
  ctx.restore();
 }
 function safeCard(x,y,w,h){
  round(x,y,w,h,9,'rgba(14,31,43,.78)','rgba(130,174,183,.42)');
 }

 // 1:39–1:46: the funhouse-mirror analogy. The actual view cannot be
 // inferred from this authored field; the distorted stars are symbolic.
 function warpedWindow(t){
  ctx.fillStyle='#142b38';
  ctx.fillRect(0,0,1280,128);
  ctx.fillRect(0,455,1280,265);
  ctx.fillRect(0,0,140,720);
  ctx.fillRect(1140,0,140,720);
  hole(730,287,.92,t);
  ctx.save();
  ctx.beginPath();
  ctx.rect(145,128,990,327);
  ctx.clip();
  for(let i=0;i<30;i++){
   const a=i*2.399963+t*.012;
   const r=155+(i%6)*35;
   const x=730+Math.cos(a)*r*1.35;
   const y=287+Math.sin(a)*r*.68;
   if(i%3===0){
    ctx.beginPath();
    ctx.ellipse(x,y,9+(i%3)*5,2.5,Math.sin(a)*.6,0,TAU);
    ctx.strokeStyle=i%2?P.blue:P.gold;
    ctx.lineWidth=2;
    ctx.stroke();
   }else{
    star(x,y,2.5+(i%3),i%2?P.blue:P.gold);
   }
  }
  ctx.restore();
  path([[145,128],[1135,128],[1135,455],[145,455],[145,128]],'#86a7ac',5);
  round(175,478,930,98,10,'#203d4b','#78979e');
  for(let i=0;i<14;i++){
   const color=(Math.floor(t*2)+i)%6===0?P.gold:'#527986';
   round(330+i*48,510,28,11,3,color);
   round(330+i*48,530,28,14,3,'#284a57','#6d9198');
  }
  round(238,372,98,115,18,'#344e59','#90aaaa');
  ellipse(287,362,37,42,'#d5e1da','#76989a',3);
  ellipse(287,355,22,14,'#9db7b5');
  label('DISTORTED SKY · ARTISTIC VIEW',1090,471,11,P.muted,'right');
 }

 // 2:37–2:44: contrast a counterfactual wall with the actual boundary
 // diagram. The right-hand position follows the same horizonModel used by
 // the surrounding shots, and is not a reset on the cut.
 function surfaceContrast(t){
  panel(110,150,1060,390);
  safeCard(142,195,470,275);
  safeCard(668,195,470,275);
  heading('IF IT WERE A SOLID WALL',377,229,P.muted);
  heading('THE HORIZON IS A BOUNDARY',903,229,P.gold);
  round(486,254,25,151,3,'#607985','#a3babe');
  for(let i=0;i<5;i++)path([[488,270+i*26],[509,260+i*26]],'#c4d1c9',2,.45);
  ship(345,328,.58,t);
  arrow(405,327,470,327,P.muted,2);
  label('A WALL WOULD STOP THE SHIP',377,438,12,P.muted,'center');
  dashed([[920,255],[920,402]],P.gold,2);
  const x=lerp(790,920,unit(horizonModel(t).x,520,650));
  ship(x,328,.58,t);
  arrow(760,389,1070,389,P.blue,2);
  label('CROSSING IS NOT A COLLISION',903,438,12,P.cream,'center');
  footnote('COMPARISON ONLY · TIDES AND RADIATION CAN STILL BE DANGEROUS');
 }

 // 3:02–3:06: rocket thrust and turning are different actions, but the
 // schematic inside-horizon path stays inward throughout both edits.
 function rocketScene(t){
  panel(110,150,1060,390);
  const s=rocketStudy(t);
  safeCard(150,205,980,250);
  label('INSIDE THE HORIZON',455,235,14,P.gold,'center');
  dashed([[220,255],[220,417]],P.gold,2);
  label('HORIZON',220,247,11,P.muted,'center');
  arrow(310,395,1035,395,P.gold,3);
  label('TOWARD THE CENTRE',1000,422,13,P.gold,'right');
  ship(s.x,322,.78,t,s.angle);
  const dx=Math.cos(s.angle),dy=Math.sin(s.angle);
  for(let i=0;i<7;i++){
   const wobble=Math.sin(t*6+i)*5;
   const d=90+i*7;
   const x=s.x-d*dx+wobble*dy;
   const y=322-d*dy-wobble*dx;
   pulse(x,y,3+(i%2),i%2?P.gold:P.orange);
  }
  if(t<185.08){
   heading('ENGINES FIRING',790,275,P.blue);
   label('THRUST DOES NOT RESTORE AN EXIT',790,300,12,P.muted,'center');
  }else{
   heading('TURNING AROUND',835,275,P.blue);
   label('YOUR FUTURE STILL LEADS INWARD',835,300,12,P.muted,'center');
  }
  footnote('RADIAL SCHEMATIC · SHIP MOTION IS AUTHORED');
 }

 // 3:42–3:50: a distant received image becomes faint; the falling observer
 // does not locally freeze. Both pieces of state use the same absolute time.
 function fadingView(t){
  panel(105,150,1070,390);
  safeCard(140,190,590,290);
  safeCard(785,190,340,290);
  const s=distantView(t);
  hole(570,335,.67,t,{disk:false});
  ctx.save();
  ctx.globalAlpha=s.opacity;
  ship(s.x,335,.58,t);
  ctx.restore();
  observer(960,298,.65,t);
  path([[745,330],[804,330]],P.blue,2,.55);
  pulse(745+phase(t*.14)*58,330,4,P.gold);
  heading('WHAT THE FRIEND RECEIVES',435,220,P.blue);
  heading('DISTANT OBSERVER',955,220,P.cream);
  label('FADING SIGNAL',960,405,12,P.muted,'center');
  if(t>=225.28){
   label('THE IMAGE CAN APPEAR TO STALL',435,450,12,P.gold,'center');
  }else{
   label('THE RECEIVED IMAGE GETS FAINTER',435,450,12,P.gold,'center');
  }
  footnote('DISTANT VIEW · SHADOW IS NOT THE HORIZON',640,508);
  footnote('APPARENT STALL IS NOT A LOCAL FREEZE',640,527);
 }

 // 3:57–4:02: an imagined remote is explicitly crossed out; the local
 // clock continues rather than implying the entire universe accelerates.
 function noFastForward(t){
  panel(105,150,1070,390);
  safeCard(145,190,465,290);
  safeCard(670,190,465,290);
  traveller(310,335,.82,t);
  clock(465,335,66,t,1,P.blue);
  heading('YOUR CLOCK',378,230,P.blue);
  label('TICKS LOCALLY',380,448,12,P.cream,'center');
  round(790,245,220,150,12,'#172e3e','#73979d');
  for(let i=0;i<5;i++){
   round(814+i*35,274+(i%2)*12,21,94-(i%2)*24,3,i%2?'#698b95':'#c39177');
  }
  arrow(830,384,982,384,P.muted,2);
  path([[765,238],[1035,404]],P.orange,5,.9);
  heading('NOT A COSMIC REMOTE',900,230,P.gold);
  label('NO GUARANTEED FAST-FORWARD',900,448,12,P.cream,'center');
  footnote('REMOTE IS A METAPHOR · NOT AN INTERIOR VIEW');
 }

 // 4:44–4:48: connect the unequal accelerations to the name tidal force.
 function tidalNaming(t){
  panel(105,150,1070,390);
  hole(1035,330,.65,t,{disk:false});
  traveller(510,330,1.5,t,-PI/2);
  arrow(350,235,465,235,P.blue,3);
  arrow(610,235,835,235,P.gold,4);
  label('FARTHER FROM HOLE',380,210,13,P.blue,'center');
  label('CLOSER TO HOLE',695,210,13,P.gold,'center');
  dashed([[350,405],[665,405]],'#8db2ba',2);
  path([[350,415],[350,435],[665,435],[665,415]],P.cream,2,.7);
  heading('DIFFERENCE IN PULL = TIDAL FORCE',510,475,P.cream);
  footnote('RELATIVE FORCES ARE EXAGGERATED · NOT TO SCALE');
 }

 // 5:20 and 5:28: show two possible experiences at the boundary. The
 // horizon is dashed because it is not a physical wall or visible ring.
 function tidalPass(t,large){
  panel(105,150,1070,390);
  const horizon=670;
  safeCard(145,200,990,270);
  round(160,245,horizon-160,145,4,'rgba(65,133,156,.09)');
  round(horizon,245,450,145,4,'rgba(207,132,88,.08)');
  dashed([[horizon,225],[horizon,407]],P.gold,2);
  label('EVENT HORIZON',horizon,212,13,P.gold,'center');
  label('OUTSIDE',380,240,12,P.blue,'center');
  label('INSIDE',900,240,12,P.gold,'center');
  let x,stretch;
  if(large){
   const s=largeTidePass(t);
   x=s.x;
   stretch=s.stretch;
  }else{
   const p=ease(unit(t,320.26,323.01));
   x=lerp(420,540,p);
   stretch=lerp(1.05,1.62,p);
  }
  traveller(x,325,.74/Math.sqrt(stretch),t,-PI/2,stretch);
  arrow(265,408,1010,408,P.muted,2);
  if(large){
   heading('TIDES CAN BE WEAKER AT THE HORIZON',640,455,P.blue);
  }else{
   heading('STRONG TIDES CAN OCCUR BEFORE THE HORIZON',640,455,P.gold);
  }
  footnote('SCHEMATIC NON-ROTATING COMPARISON · CONDITIONS VARY');
 }

 // 5:41: the building is an analogy, not an image of a black-hole interior.
 function elevatorMetaphor(t){
  panel(110,150,1060,390);
  safeCard(155,190,500,280);
  round(300,230,245,230,3,'#213747','#88a5a7');
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){
   round(318+c*69,250+r*54,34,30,3,(r+c)%2?'#729397':'#ce946d');
  }
  round(409,236,50,214,2,'#0d1b28','#9eb7b6');
  const liftY=lerp(385,280,phase((t-341.29)/4.11));
  round(414,liftY,40,45,3,'#6d939b','#bdd3ca');
  ellipse(434,liftY+13,6,6,P.cream);
  round(429,liftY+21,10,15,3,P.cream);
  for(let i=0;i<13;i++){
   const x=300+i*19;
   const h=12+hash(i+13)*20+Math.sin(t*7+i)*5;
   ctx.beginPath();
   ctx.moveTo(x,230);
   ctx.quadraticCurveTo(x-8,219,x+Math.sin(t*4+i)*5,230-h);
   ctx.quadraticCurveTo(x+13,218,x+17,230);
   ctx.fillStyle=i%2?P.orange:P.gold;
   ctx.fill();
  }
  safeCard(720,205,380,245);
  heading('BUILDING ON FIRE',910,275,P.orange);
  heading('ELEVATOR STILL WORKS',910,325,P.blue);
  label('ONE SMALL COMFORT ≠ SAFETY',910,375,12,P.cream,'center');
  footnote('NARRATED METAPHOR · NOT A PHYSICAL INTERIOR');
 }

 // 6:56–7:04: imagined montage; absolute time determines the animation
 // so the galaxy collision and city fade do not restart at hard cuts.
 function imaginedMontage(t){
  panel(85,145,1110,400);
  const s=imaginedFuture(t);
  const boxes=[125,475,825];
  for(const x of boxes)safeCard(x,195,315,255);
  glow(280,312,105,'rgba(130,180,205,.2)');
  for(let i=0;i<45;i++){
   const a=i*2.399963+t*.02;
   const r=25+hash(i+20)*85*(1-s.stars*.42);
   pulse(280+Math.cos(a)*r,310+Math.sin(a)*r*.6,1.5,i%2?P.blue:P.gold);
  }
  star(280,310,8+10*s.stars,P.gold);
  galaxy(lerp(550,615,s.collision),315,.65,t);
  galaxy(lerp(715,650,s.collision),330,.65,-t);
  ctx.save();
  ctx.globalAlpha=.2+.8*s.city;
  round(855,355,255,62,2,'#283d4a');
  for(let i=0;i<11;i++){
   const h=22+hash(i+700)*70;
   round(865+i*21,355-h,14,h,2,i%2?'#6e9ea5':'#d39773');
   for(let j=0;j<4;j++)ellipse(871+i*21,355-h+8+j*13,1.5,1.5,P.cream);
  }
  ctx.restore();
  heading('STARS FORM',282,465,P.blue);
  heading('GALAXIES COLLIDE',633,465,P.gold);
  heading('CIVILIZATIONS CHANGE',982,465,P.cream);
  footnote('IMAGINED FUTURE EVENTS · NOT A VIEW OR PREDICTION');
 }

 // 5:45: leaving the boundary diagram for an explicit unknown is a
 // conceptual transition, not a camera tracking the actual interior.
 function unknownInterior(t){
  panel(105,150,1070,390);
  safeCard(145,200,990,275);
  dashed([[275,225],[275,435]],P.gold,2);
  label('HORIZON',275,214,12,P.gold,'center');
  const p=ease(unit(t,345.4,349.93));
  traveller(lerp(385,500,p),330,.78,t,-PI/2);
  arrow(345,415,950,415,P.blue,2);
  glow(855,320,150,'rgba(162,191,204,.12)');
  ellipse(855,320,68,68,'#08101a',P.muted,2);
  label('?',855,340,58,P.cream,'center');
  heading('DEEPER INSIDE',530,243,P.blue);
  heading('WHAT HAPPENS HERE?',855,243,P.gold);
  label('OUR KNOWLEDGE IS INCOMPLETE',640,465,12,P.cream,'center');
  footnote('SYMBOLIC RADIAL DIAGRAM · NOT AN INTERIOR IMAGE');
 }

 // 6:45 and 7:29: distinguish a tempting imagined time-lapse from a
 // reliable observation. The small events in the bubble are invented icons.
 function futureQuestion(t){
  panel(105,150,1070,390);
  safeCard(145,190,990,285);
  traveller(320,340,1.0,t);
  path([[390,295],[510,255]],P.blue,2,.6);
  round(510,205,530,230,12,'#142c3a','#7198a2');
  star(600,320,14+2*Math.sin(t*.3),P.gold);
  galaxy(780,315,.58,t);
  for(let i=0;i<6;i++){
   const h=15+hash(i+300)*38;
   round(910+i*18,358-h,13,h,2,i%2?'#7ba9aa':'#cd9677');
  }
  arrow(565,389,990,389,P.muted,2);
  heading(t>=448?'WHICH LIGHT CAN REACH YOU?':'COULD YOU WATCH IT ALL?',775,245,P.cream);
  label('STARS',600,412,11,P.gold,'center');
  label('GALAXIES',780,412,11,P.blue,'center');
  label('CIVILIZATIONS',950,412,11,P.muted,'center');
  footnote('IMAGINED IDEA · NOT AN UNLIMITED PREDICTED VIEW');
 }

 // 7:55: reuse the state-object motif from the preceding explanation;
 // the pattern represents information symbolically, not quantum encoding.
 function informationJourney(t){
  panel(105,150,1070,390);
  const p=ease(unit(t,475.63,480.59));
  const x=lerp(300,730,p);
  outlineRing(815,325,110,P.gold);
  ellipse(815,325,80,80,'#050a12');
  ctx.save();
  ctx.translate(x,325);
  ctx.rotate(.08*Math.sin(t*.8));
  round(-44,-44,88,88,11,'#d79567','#ffd0a1');
  round(-22,-22,44,44,6,'#345b6b','#cee4da');
  ellipse(0,0,9,9,P.blue);
  ctx.restore();
  for(let i=0;i<8;i++){
   const a=i*TAU/8+t*.12;
   pulse(x+Math.cos(a)*65,325+Math.sin(a)*65,3,i%2?P.blue:P.gold);
  }
  arrow(400,450,700,450,P.blue,2);
  label('AN OBJECT AND ITS STATE',320,225,14,P.blue,'center');
  label('HORIZON ICON',815,205,14,P.gold,'center');
  label('WHAT HAPPENS TO ITS INFORMATION?',640,490,14,P.cream,'center');
  footnote('SYMBOLIC STORYBOARD · NOT A QUANTUM MODEL');
 }

 // 8:25: research progress is real, but the graphic does not claim to
 // demonstrate a specific solution or the final evaporation endpoint.
 function research(t){
  panel(105,150,1070,390);
  safeCard(150,190,980,285);
  for(let i=0;i<3;i++){
   const x=235+i*205;
   round(x,252,140,155,5,'#d4d6c8','#a5c3c1');
   for(let j=0;j<5;j++)path([[x+20,290+j*18],[x+120-j*7,290+j*18]],'#708d90',2,.8);
   ellipse(x+33,271,5,5,i%2?P.blue:P.orange);
  }
  arrow(840,330,900,330,P.blue,2);
  ellipse(980,330,55,55,'#172c39',P.gold,2);
  label('?',980,347,48,P.cream,'center');
  heading('DECADES OF RESEARCH',475,225,P.blue);
  heading('OPEN QUESTIONS',980,225,P.gold);
  label('MAJOR PROGRESS · THE FULL STORY REMAINS UNDER STUDY',640,455,12,P.cream,'center');
  footnote('SYMBOLIC · NOT A CLAIM OF A FINAL RESOLUTION');
 }

 // 9:30: the end returns to a safe exterior choice, never an escape from
 // inside. Route lines are a narrated thought experiment, not the world path.
 function chooseAway(t){
  panel(105,150,1070,390);
  hole(940,320,1.0,t,{disk:false});
  ship(355,335,.95,t,PI);
  dashed([[450,335],[705,335]],P.gold,2);
  path([[500,380],[360,420],[220,400]],P.blue,3,.9);
  arrow(360,420,220,400,P.blue,3);
  ellipse(695,335,32,32,null,P.orange,3);
  path([[675,315],[715,355]],P.orange,3);
  heading('TURN AWAY',300,265,P.blue);
  heading('DO NOT APPROACH',700,270,P.gold);
  footnote('EXTERIOR THOUGHT EXPERIMENT · NOT AN ESCAPE FROM INSIDE');
 }

 return {
  draw(scene,t,u){
   switch(scene){
    case 'warpedWindow':warpedWindow(t);return true;
    case 'surfaceContrast':surfaceContrast(t);return true;
    case 'rocketFull':case 'turnAround':rocketScene(t);return true;
    case 'fadeObserver':case 'stallView':fadingView(t);return true;
    case 'fastforward':noFastForward(t);return true;
    case 'tidalNaming':tidalNaming(t);return true;
    case 'tidesBefore':tidalPass(t,false);return true;
    case 'tidesCross':tidalPass(t,true);return true;
    case 'elevator':elevatorMetaphor(t);return true;
    case 'galaxies':imaginedMontage(t);return true;
    case 'unknown':unknownInterior(t);return true;
    case 'future':futureQuestion(t);return true;
    case 'informationfall':informationJourney(t);return true;
    case 'research':research(t);return true;
    case 'chooseAway':chooseAway(t);return true;
    default:return false;
   }
  }
 };
}
