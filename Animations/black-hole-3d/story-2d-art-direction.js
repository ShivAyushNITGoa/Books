// Procedural art direction for key explanatory sequences. Layout, light,
// paths and particle positions are visual teaching devices, not ray tracing,
// relativity calculations, telemetry, fluid dynamics or telescope data.
// The same absolute-time models remain in charge of meaningful transitions.
import {horizonModel} from './story-2d-clarity.js';
import {tidalStory,radiationStory} from './story-2d-reasoning.js';
import {lensLesson} from './story-2d-learning.js';
const clamp=x=>Math.max(0,Math.min(1,x));
const phase=x=>((x%1)+1)%1;
const mix=(a,b,x)=>a+(b-a)*x;

export function makeArtDirection({ctx,palette:P,PI,TAU,path,ellipse,round,label,glow,arrow,ship,traveller,star,clock}){
 function text(message,x,y,size=14,color=P.cream,align='left',weight=600){
  label(message,x,y,size,color,align,weight);
 }
 function dashed(points,color,width=2,opacity=1){
  ctx.save();ctx.setLineDash([7,8]);path(points,color,width,opacity);ctx.restore();
 }
 function bead(x,y,color,r=4,alpha=1){
  ctx.save();ctx.globalAlpha*=alpha;glow(x,y,r*5,color,.15);ellipse(x,y,r,r,color);ctx.restore();
 }
 function curve(points,color,width=2,opacity=1){
  ctx.save();ctx.globalAlpha*=opacity;ctx.beginPath();ctx.moveTo(...points[0]);
  ctx.bezierCurveTo(...points[1],...points[2],...points[3]);
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.restore();
 }
 function point(p,q){
  const z=1-q;
  return [z*z*z*p[0][0]+3*z*z*q*p[1][0]+3*z*q*q*p[2][0]+q*q*q*p[3][0],
          z*z*z*p[0][1]+3*z*z*q*p[1][1]+3*z*q*q*p[2][1]+q*q*q*p[3][1]];
 }
 function smallCaption(message,x=640,y=535){text(message,x,y,11,P.muted,'center');}
 function sectionNumber(number,x,y,color){
  text(number,x,y,12,color,'left',700);
  path([[x,y+8],[x+38,y+8]],color,2,.8);
 }
 function backdropGlow(x,y,r,color){glow(x,y,r,color,.38);}

 // Source, bent paths and image are kept in one visually integrated field.
 // The colors associate the two authored paths with image features; neither
 // the sky positions nor their brightness are physically computed.
 function lensing(t){
  const state=lensLesson(t),cx=475,cy=320;
  backdropGlow(cx,cy,300,'rgba(91,141,163,.15)');
  for(let i=0;i<4;i++){
   const r=112+i*18;
   ctx.save();ctx.setLineDash([3,12]);
   ellipse(cx,cy,r,r,null,'rgba(134,193,205,.12)',1);ctx.restore();
  }
  ellipse(cx,cy,92,92,'#03070d','#b69b83',2);
  glow(cx,cy,150,'rgba(175,127,93,.08)');
  star(145,320,17,P.gold);
  ship(785,320,.46,t,PI);
  sectionNumber('01',115,192,P.gold);
  text('BACKGROUND SOURCE',115,220,14,P.cream);
  text('ONE SOURCE · TWO EXAMPLE PATHS',115,241,11,P.muted);
  text('YOUR VIEW',954,220,14,P.blue,'center');
  // The inset is an editorial viewfinder, not a measured image.
  ctx.save();ctx.translate(954,325);
  ellipse(0,0,105,105,'rgba(8,20,30,.8)','rgba(125,178,187,.45)',2);
  ellipse(0,0,52,52,'#03070d','#b69b83',2);
  for(const side of [-1,1]){
   const color=side<0?P.blue:P.gold;
   ctx.save();ctx.globalAlpha=state.images;
   ctx.beginPath();ctx.arc(0,0,75,side<0?3.85:.71,side<0?5.57:2.43);
   ctx.strokeStyle=color;ctx.lineWidth=4;ctx.stroke();
   star(0,side*75,6,color);ctx.restore();
  }
  ctx.restore();
  for(const side of [-1,1]){
   const color=side<0?P.blue:P.gold;
   const a=[[165,320],[270,320],[320,320+side*135],[475,320+side*124]];
   const b=[[475,320+side*124],[620,320+side*135],[665,320+side*45],[739,320]];
   curve(a,color,2.5,state.paths);curve(b,color,2.5,state.paths);
   const q=phase(t*.14+(side+1)*.19);
   const xy=q<.5?point(a,q*2):point(b,(q-.5)*2);
   bead(xy[0],xy[1],color,5,state.paths);
  }
  path([[840,320],[846,320]],P.muted,2,.6);
  text('APPARENT ARCS',954,460,13,P.cream,'center');
  text('MATCHED COLORS · ONE SOURCE',954,481,11,P.muted,'center');
  text('CURVED LIGHT PATHS',475,490,14,P.cream,'center');
  smallCaption('ILLUSTRATIVE ALIGNMENT · NOT RAY-TRACED OR MEASURED');
 }

 // A diagram, not a black-hole photo: the dashed ring is the coordinate
 // boundary and the central mark is a reference point in a radial slice.
 function horizonOverview(t){
  const cx=705,cy=320,r=150;
  backdropGlow(cx,cy,270,'rgba(225,135,83,.11)');
  for(let i=3;i>=1;i--){
   ellipse(cx,cy,r+i*43,r+i*43,null,'rgba(130,185,199,.13)',1);
  }
  ellipse(cx,cy,r,r,'rgba(212,131,84,.07)');
  ctx.save();ctx.setLineDash([7,9]);ellipse(cx,cy,r,r,null,P.gold,2.5);ctx.restore();
  path([[cx-8,cy],[cx+8,cy]],P.cream,2);path([[cx,cy-8],[cx,cy+8]],P.cream,2);
  ship(352,322,.68,t);
  arrow(440,321,535,321,P.blue,2.5);
  text('OUTSIDE',340,250,14,P.blue,'center');
  text('INSIDE',705,260,14,P.gold,'center');
  path([[810,214],[905,165],[1050,165]],P.gold,2,.9);
  text('EVENT HORIZON',1050,155,15,P.cream,'right');
  text('BOUNDARY, NOT A SURFACE',1050,183,12,P.muted,'right');
  text('CENTRE',705,360,12,P.cream,'center');
  smallCaption('NON-ROTATING CROSS-SECTION · THE DASHED RING IS NOT A VISIBLE EDGE');
 }

 // Reuse the existing absolute-time ship position at every edit. The tinted
 // regions and dashed vertical rule are conceptual diagram marks; there is no
 // rendered wall, force field, or physical view of the interior.
 function horizonRibbon(t,scene){
  const {x}=horizonModel(t),split=650;
  const g=ctx.createLinearGradient(120,0,1160,0);
  g.addColorStop(0,'rgba(59,135,160,.16)');
  g.addColorStop(.49,'rgba(65,135,150,.06)');
  g.addColorStop(.51,'rgba(198,116,73,.07)');
  g.addColorStop(1,'rgba(197,111,73,.17)');
  round(130,220,1020,220,4,g);
  for(let i=0;i<8;i++){
   const y=242+i*25;
   path([[150,y],[1130,y]],'rgba(151,188,191,.09)',1);
  }
  dashed([[split,190],[split,470]],P.gold,2,.95);
  text('OUTSIDE',330,200,15,P.blue,'center');
  text('INSIDE',965,200,15,P.gold,'center');
  text('EVENT HORIZON',650,176,14,P.cream,'center');
  path([[185,405],[1090,405]],P.muted,1.5,.55);
  arrow(250,463,1040,463,P.muted,2);
  text('TOWARD THE CENTRE',1030,485,11,P.muted,'right');
  ship(x,345,.68,t);
  if(scene==='crossing'){
   clock(1040,295,33,t,1,P.blue);
   text('LOCAL CLOCK',1040,351,11,P.blue,'center');
   text('NO SOLID WALL',355,276,14,P.cream,'center');
  }else{
   arrow(360,285,230,285,P.blue,2.5);
   arrow(780,285,920,285,P.gold,2.5);
   text('ESCAPE MAY BE POSSIBLE',310,260,12,P.blue,'center');
   text('NO FUTURE PATH OUT',900,260,12,P.gold,'center');
  }
  smallCaption('RADIAL SCHEMATIC · DASHED MARK IS NOT A PHYSICAL SURFACE');
 }

 // The force-comparison view uses the same horizontal body axis as the
 // preceding mass and tidal explanations. The field rings are visual context,
 // not an independently derived gravitational field or simulated stress.
 function pullDifference(t,named){
  const cx=1015,cy=320;
  backdropGlow(cx,cy,260,'rgba(228,143,96,.10)');
  for(let i=0;i<5;i++){
   const r=115+i*56;
   ctx.save();ctx.setLineDash([4,10]);
   ellipse(cx,cy,r,r,null,'rgba(122,183,192,.15)',1.4);ctx.restore();
  }
  ellipse(cx,cy,85,85,'#03070d','#bb9c86',2);
  traveller(510,330,1.18,t,-PI/2);
  arrow(295,255,410,255,P.blue,3);
  arrow(620,255,820,255,P.gold,4);
  text('FARTHER',350,215,13,P.blue,'center');
  text('WEAKER PULL',350,236,12,P.cream,'center');
  text('CLOSER',720,215,13,P.gold,'center');
  text('STRONGER PULL',720,236,12,P.cream,'center');
  path([[350,405],[350,425],[720,425],[720,405]],P.muted,2,.8);
  text(named?'THE DIFFERENCE IS A TIDAL EFFECT':'GRAVITY DIFFERS ACROSS THE BODY',535,467,16,P.cream,'center');
  smallCaption('RELATIVE PULL · ARROWS ARE EXAGGERATED AND NOT MEASUREMENTS');
 }

 // A single continuous deformation shows both directions at once. A faint
 // outline marks the original silhouette without introducing a second person.
 function stretching(t){
  const m=tidalStory(t),cx=640,cy=325;
  backdropGlow(cx,cy,300,'rgba(99,150,163,.10)');
  ctx.save();ctx.globalAlpha=.16;traveller(cx,cy,1.12,t,-PI/2);ctx.restore();
  ctx.save();ctx.translate(cx,cy);ctx.scale(m.stretch,m.compression);
  traveller(0,0,1.12,t,-PI/2);ctx.restore();
  const span=120*m.stretch;
  arrow(cx-span-18,cy,cx-span-90,cy,P.gold,3.5);
  arrow(cx+span+18,cy,cx+span+90,cy,P.gold,3.5);
  arrow(cx,188,cx,240,P.blue,3);
  arrow(cx,462,cx,410,P.blue,3);
  text('STRETCH',250,310,16,P.gold,'center');
  text('LENGTHWISE',250,334,12,P.cream,'center');
  text('SQUEEZE',1030,310,16,P.blue,'center');
  text('SIDEWAYS',1030,334,12,P.cream,'center');
  text('TOWARD THE HOLE →',640,496,13,P.muted,'center');
  smallCaption('EXAGGERATED · NOT A BIOMECHANICAL MODEL');
 }

 // Radiation and shrinking use one shared absolute-time model. The arrows,
 // particles and scale are explicitly symbolic, not a Hawking spectrum,
 // a pair-production mechanism, or a prediction of the final endpoint.
 function hawking(t){
  const state=radiationStory(t),cx=475,cy=320;
  const evap=t>=491.24;
  backdropGlow(cx,cy,260,'rgba(232,140,86,.16)');
  for(let i=0;i<3;i++){
   const r=state.radius+34+i*39;
   ctx.save();ctx.setLineDash([3,11]);ellipse(cx,cy,r,r*.72,null,'rgba(142,195,203,.16)',1);ctx.restore();
  }
  ellipse(cx,cy,state.radius,state.radius,'#03070d',P.gold,2.5);
  for(let i=0;i<30;i++){
   const a=i*2.399963;
   const q=phase((t-484.38)*.10+i*.071);
   const r=state.radius+15+q*170;
   bead(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.78,i%2?P.blue:P.gold,2.7);
  }
  text('BLACK HOLE',475,475,14,P.cream,'center');
  sectionNumber('01',790,220,P.gold);
  text(evap?'OVER IMMENSE TIME':'ENERGY LEAVES',790,253,17,P.cream);
  text(evap?'ISOLATED HOLE LOSES MASS':'HAWKING RADIATION',790,279,12,P.blue);
  arrow(790,330,1080,330,P.blue,2.5);
  text('ILLUSTRATIVE TIME',790,353,11,P.muted);
  round(790,385,290,14,7,'#2b4551');
  round(790,385,290*(1-.48*state.progress),14,7,P.gold);
  text('SYMBOLIC MASS',790,424,12,P.gold);
  smallCaption('ISOLATED HOLE · TIMESCALE AND RADIATION ARE NOT TO SCALE');
 }

 return {draw(scene,t){switch(scene){
  case 'lensingLesson':lensing(t);return true;
  case 'horizonMap':horizonOverview(t);return true;
  case 'boundary':case 'crossing':horizonRibbon(t,scene);return true;
  case 'bodyGradient':pullDifference(t,false);return true;
  case 'namedGradient':pullDifference(t,true);return true;
  case 'bodyTides':stretching(t);return true;
  case 'hawking':case 'evaporation':hawking(t);return true;
  default:return false;
 }}};
}
