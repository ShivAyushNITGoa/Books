// Narration-led teaching sequences for the Canvas 2.5D preview. These are
// deliberately authored schematic illustrations, not physical simulations,
// interior camera views, measured data, or verified word-level alignment.
const sat = x => Math.max(0, Math.min(1, x));
const ease = x => { x = sat(x); return x * x * (3 - 2 * x); };
const range = (t, start, end) => sat((t - start) / (end - start));
const lerp = (a, b, x) => a + (b - a) * x;
const phase = x => ((x % 1) + 1) % 1;

// Stable functions allow seeking directly to a time without replaying the
// preceding animation. They describe screen graphics, never physical units.
export function tidalStory(t) {
 const stretch = ease(range(t, 287.9, 300));
 return {stretch: lerp(1, 1.72, stretch), compression: lerp(1, .76, stretch)};
}
export function radiationStory(t) {
 // Monotone across the radiation/evaporation editorial cut; the symbol never
 // reaches zero because an evaporation endpoint is not being modeled here.
 const progress = ease(range(t, 484.38, 499.14));
 return {radius: lerp(105, 56, progress), progress};
}
export function quantumCards(t) {
 return {
  classical: ease(range(t, 369.1, 370.1)),
  quantum: ease(range(t, 372.41, 373.1)),
  gap: ease(range(t, 376.41, 377.1)),
  question: ease(range(t, 380.19, 381.1))
 };
}
export function informationStory(t) {
 return {
  state: ease(range(t, 466.26, 467.3)),
  distinction: ease(range(t, 470.22, 471.2)),
  puzzle: ease(range(t, 472.81, 473.7))
 };
}

export function makeReasoningScenes({ctx, palette:P, PI, TAU, path, ellipse, round, label, glow, arrow, traveller, ship, hole, clock, panel, star, observer}) {
 function txt(message,x,y,size=13,color=P.cream,align='center') {
  label(message,x,y,size,color,align);
 }
 function card(x,y,w,h) {
  round(x,y,w,h,9,'rgba(17,40,54,.78)','rgba(137,188,198,.40)');
 }
 function footnote(message) { txt(message,640,519,11,P.muted); }
 function dashed(points,color=P.gold,width=2) {
  ctx.save(); ctx.setLineDash([7,7]); path(points,color,width,.8); ctx.restore();
 }
 function dot(x,y,color=P.blue,r=4) {
  glow(x,y,r*4,color,.12); ellipse(x,y,r,r,color);
 }
 function tinyArrow(x1,y1,x2,y2,color=P.blue) {
  arrow(x1,y1,x2,y2,color,2);
 }
 function tile(x,y,s,color,angle=0) {
  ctx.save(); ctx.translate(x,y); ctx.rotate(angle);
  round(-s,-s,s*2,s*2,6,'#d79567','#f5c79e');
  round(-s*.48,-s*.48,s*.96,s*.96,4,'#345b6b','#c5e0db');
  ellipse(0,0,s*.17,s*.17,color);
  ctx.restore();
 }

 // Future-directed paths fan upward. The orange region is the interior of
 // the same left-outside/right-inside radial convention used elsewhere.
 // Paths are selected symbolic possibilities, not numerical light cones.
 function futures(t) {
  panel(105,150,1070,390);
  card(140,190,1000,285);
  round(160,213,475,225,4,'rgba(72,140,155,.08)');
  round(635,213,480,225,4,'rgba(199,120,78,.08)');
  dashed([[635,208],[635,449]]);
  txt('OUTSIDE',380,230,13,P.blue);
  txt('INSIDE',885,230,13,P.gold);
  txt('HORIZON',635,204,12,P.cream);
  // Vertical axis denotes the future; horizontal axis is inward radius.
  tinyArrow(195,420,195,265,P.muted);
  txt('FUTURE',195,255,11,P.muted);
  tinyArrow(250,446,1065,446,P.muted);
  txt('TOWARD CENTRE',1032,467,11,P.muted);
  const outside=[[420,405],[345,325],[285,270]];
  const outsideIn=[[420,405],[490,325],[535,270]];
  const insideA=[[760,405],[795,325],[825,270]];
  const insideB=[[760,405],[875,325],[980,270]];
  function curve(points,color){
   ctx.beginPath();ctx.moveTo(...points[0]);
   ctx.quadraticCurveTo(...points[1],...points[2]);
   ctx.lineWidth=3;ctx.strokeStyle=color;ctx.stroke();
   const q=phase((t-171.96)*.24),a=1-q;
   const x=a*a*points[0][0]+2*a*q*points[1][0]+q*q*points[2][0];
   const y=a*a*points[0][1]+2*a*q*points[1][1]+q*q*points[2][1];
   dot(x,y,color,4);
  }
  curve(outside,P.blue);curve(outsideIn,P.gold);
  curve(insideA,P.blue);curve(insideB,P.gold);
  ellipse(420,405,6,6,P.cream);ellipse(760,405,6,6,P.cream);
  txt('OUT OR IN',420,250,12,P.cream);
  txt('FUTURE PATHS LEAD IN',885,250,12,P.cream);
  footnote('SELECTED RADIAL POSSIBILITIES · SCHEMATIC, NOT EXACT LIGHT CONES');
 }

 // Near and far arrows stay on one consistent body axis, in contrast to a
 // generic stretching icon. Their lengths indicate only relative strength.
 function gradient(t, named) {
  panel(105,150,1070,390);
  hole(1015,320,.68,t,{disk:false});
  traveller(540,333,1.28,t,-PI/2);
  txt('HEAD · FARTHER',405,230,13,P.blue);
  txt('FEET · CLOSER',680,230,13,P.gold);
  arrow(380,265,475,265,P.blue,3);
  arrow(660,265,845,265,P.gold,4);
  txt('WEAKER PULL',425,293,11,P.blue);
  txt('STRONGER PULL',750,293,11,P.gold);
  // Connector identifies the difference without implying an independent
  // extra force acting in addition to the gravity arrows.
  path([[425,419],[425,437],[750,437],[750,419]],P.muted,2,.7);
  txt(named?'DIFFERENCE IN PULL = TIDAL EFFECT':'PULL IS NOT EQUAL ACROSS THE BODY',588,470,14,P.cream);
  footnote('RELATIVE ARROWS · EXAGGERATED, NOT A FORCE MEASUREMENT');
 }

 // Stretch and squeeze are presented simultaneously, with the feet pointing
 // toward the hole. Timed deformation runs through both cue intervals.
 function tidalDeformation(t) {
  panel(105,150,1070,390);
  const m=tidalStory(t);
  card(145,200,440,270);card(695,200,440,270);
  traveller(365,325,.85,t,-PI/2);
  txt('BEFORE',365,238,13,P.blue);
  txt('LENGTHWISE',915,238,13,P.gold);
  // traveller() owns the character; scale in screen coordinates to make the
  // radial length and transverse compression unambiguous.
  ctx.save();ctx.translate(915,325);ctx.scale(m.stretch,m.compression);
  traveller(0,0,.85,t,-PI/2);ctx.restore();
  arrow(760,325,710,325,P.gold,3);arrow(1070,325,1120,325,P.gold,3);
  arrow(915,248,915,286,P.blue,3);arrow(915,408,915,370,P.blue,3);
  tinyArrow(600,325,675,325,P.muted);
  txt('STRETCH',915,444,12,P.gold);
  txt('SQUEEZE SIDEWAYS',915,463,12,P.blue);
  txt('TOWARD THE HOLE →',365,450,12,P.muted);
  footnote('EXAGGERATED DEFORMATION · NOT A BIOMECHANICAL MODEL');
 }

 // Replaces a repeated, unchanging theory card with a progressively introduced
 // argument: two successful frameworks, a mismatch, then an open question.
 function quantumGap(t) {
  panel(105,150,1070,390);
  const m=quantumCards(t);
  ctx.save();ctx.globalAlpha=.16+.84*m.classical;card(145,205,375,230);
  for(let j=0;j<5;j++){
   let pts=[];for(let i=0;i<=60;i++){
    const q=i/60;
    pts.push([180+q*300,260+j*29+Math.sin(q*PI)*Math.sin(t*.08+j)*9]);
   }path(pts,P.blue,1.5,.55);
  }
  txt('GRAVITY',333,402,15,P.blue);ctx.restore();
  ctx.save();ctx.globalAlpha=.16+.84*m.quantum;card(760,205,375,230);
  for(let i=0;i<24;i++){
   const a=i*2.4+t*.04,r=15+(i%6)*15;
   dot(948+Math.cos(a)*r,312+Math.sin(a)*r,i%2?P.gold:P.blue,2);
  }
  txt('QUANTUM PHYSICS',948,402,15,P.gold);ctx.restore();
  ctx.save();ctx.globalAlpha=m.gap;
  path([[540,325],[580,325]],P.blue,3);path([[700,325],[740,325]],P.gold,3);
  ellipse(640,325,44,44,'#122331',P.cream,2);
  txt('?',640,340,42,P.cream);ctx.restore();
  ctx.save();ctx.globalAlpha=m.question;
  txt('A BETTER QUANTUM THEORY OF GRAVITY?',640,475,13,P.cream);ctx.restore();
  footnote('SCHEMATIC · THE DEEPEST INTERIOR IS NOT OBSERVED');
 }

 // Use two distinguishable object icons for the *idea* of a state, not a
 // literal encoding of quantum information. The answer remains open.
 function stateQuestion(t) {
  panel(105,150,1070,390);
  const m=informationStory(t);
  card(145,200,380,270);
  ctx.save();ctx.globalAlpha=.2+.8*m.state;
  tile(270,310,44,P.blue,-.12);tile(405,310,44,P.gold,.12);
  txt('DISTINCT PHYSICAL STATES',335,408,13,P.cream);
  txt('SYMBOLIC EXAMPLES',335,432,11,P.muted);ctx.restore();
  card(710,200,425,270);
  ctx.save();ctx.globalAlpha=.18+.82*m.distinction;
  round(755,255,335,100,7,'#203e4b','#6e9ca5');
  txt('QUANTUM THEORY',922,290,14,P.blue);
  txt('DOES NOT SIMPLY ERASE',922,317,12,P.cream);
  txt('DISTINCTIONS IN A CLOSED SYSTEM',922,338,11,P.muted);
  ctx.restore();
  tinyArrow(555,325,680,325,P.muted);
  if(m.puzzle>0){ctx.save();ctx.globalAlpha=m.puzzle;
   txt('BLACK HOLES RAISE A PUZZLE',922,417,13,P.gold);ctx.restore();}
  footnote('ILLUSTRATIVE STATES · NOT A QUANTUM-STATE REPRESENTATION');
 }

 // One symbol and one progress function span the Hawking / evaporation cut.
 // Dots signify outgoing energy only, not a model of emitted particle pairs.
 function hawkingStory(t) {
  panel(105,150,1070,390);
  const m=radiationStory(t),cx=415,cy=325;
  const evaporating=t>=491.24;
  glow(cx,cy,200,'rgba(226,148,102,.13)');
  ellipse(cx,cy,m.radius,m.radius,'#050a12',P.gold,2);
  for(let i=0;i<27;i++){
   const a=i*2.399963;
   const q=phase((t-484.38)*.10+i*.071);
   const r=m.radius+8+q*150;
   dot(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.75,i%2?P.blue:P.gold,2.3);
  }
  txt('ISOLATED BLACK HOLE',415,480,13,P.gold);
  card(745,200,370,270);
  txt(evaporating?'VERY LONG TIMESCALES':'HAWKING RADIATION',930,242,14,P.gold);
  txt(evaporating?'MASS DECREASES':'ENERGY CARRIED AWAY',930,278,13,P.cream);
  tinyArrow(785,315,1065,315,P.blue);
  txt('TIME →',930,344,12,P.muted);
  round(810,369,240,14,7,'#2c4550');
  round(810,369,240*(1-.48*m.progress),14,7,P.gold);
  txt('ILLUSTRATIVE MASS',930,414,12,P.blue);
  footnote('ISOLATED-HOLE MODEL · TIMESCALE AND RADIATION ARE SYMBOLIC');
 }

 // An explicit logical sequence makes clear why evaporation raises a question:
 // input, outgoing radiation and unknown correlations are separate concepts.
 function paradoxChain(t) {
  panel(105,150,1070,390);
  const boxes=[{x:145,title:'FALLING STATE',color:P.blue},
               {x:500,title:'BLACK HOLE',color:P.gold},
               {x:855,title:'RADIATION',color:P.blue}];
  boxes.forEach(b=>{card(b.x,205,280,235);txt(b.title,b.x+140,239,13,b.color);});
  tile(285,320,40,P.blue,Math.sin(t*.4)*.1);
  ellipse(640,320,65,65,'#050a12',P.gold,2);
  for(let i=0;i<16;i++){
   const a=i*2.4,r=20+(i%5)*15+phase(t*.08+i*.1)*15;
   dot(995+Math.cos(a)*r,320+Math.sin(a)*r*.75,i%2?P.blue:P.gold,2.5);
  }
  tinyArrow(430,320,490,320,P.muted);tinyArrow(785,320,845,320,P.muted);
  txt('WHAT HAPPENS TO THE INFORMATION?',640,479,14,P.cream);
  footnote('OPEN QUESTION · PARTICLES AND STATE ARE SYMBOLIC');
 }

 // The two evidence types in the closing passage are visually distinct.
 // A star's orbit is evidence of gravity, while a radio array forms an image
 // of a shadow; neither image is claimed to be an actual observation.
 function evidenceBridge(t) {
  panel(105,150,1070,390);
  card(145,205,455,260);card(680,205,455,260);
  ellipse(370,325,120,70,null,'rgba(137,212,225,.5)',2);
  ellipse(370,325,24,24,'#050a12',P.gold,2);
  const a=t*.30;star(370+120*Math.cos(a),325+70*Math.sin(a),9,P.gold);
  txt('STELLAR MOTION',370,245,14,P.blue);
  txt('INFER GRAVITY',370,443,12,P.cream);
  // A clean array icon, not a physical telescope configuration.
  for(let i=0;i<3;i++){
   const x=775+i*105;
   path([[x,340],[x,382]],P.muted,4);
   path([[x-24,382],[x+24,382]],P.muted,3);
   ctx.beginPath();ctx.ellipse(x,331,30,17,0,0,PI);
   ctx.strokeStyle=P.blue;ctx.lineWidth=3;ctx.stroke();
   path([[x,345],[x+14,314]],P.muted,2);dot(x+14,314,P.gold,3);
  }
  txt('RADIO ARRAY',907,245,14,P.gold);
  txt('RECONSTRUCT A SHADOW',907,443,12,P.cream);
  footnote('SYMBOLIC EVIDENCE · NOT MEASURED OR TELESCOPE DATA');
 }

 return {draw(scene,t){
  switch(scene){
   case 'futurePaths': futures(t); return true;
   case 'bodyGradient': gradient(t,false); return true;
   case 'namedGradient': gradient(t,true); return true;
   case 'bodyTides': tidalDeformation(t); return true;
   case 'quantumGap': quantumGap(t); return true;
   case 'stateQuestion': stateQuestion(t); return true;
   case 'hawking': case 'evaporation': hawkingStory(t); return true;
   case 'paradoxChain': paradoxChain(t); return true;
   case 'evidenceBridge': evidenceBridge(t); return true;
   default: return false;
  }
 }};
}
