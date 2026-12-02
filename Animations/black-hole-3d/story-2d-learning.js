// Narration-led visual explanations, drawn procedurally in the same 2.5D
// canvas as the rest of the story. All paths and timings are authored: none
// of these are ray tracing, fluid simulation, telemetry, or actual data.
const unit = x => Math.max(0, Math.min(1, x));
const interval = (t,a,b) => unit((t-a)/(b-a));
const smooth = x => {x=unit(x); return x*x*(3-2*x);};
const mix = (a,b,u) => a+(b-a)*u;
const phase = x => ((x%1)+1)%1;

// These small models are evaluated from absolute time to make playback, seek,
// and edit transitions deterministic. They represent graphic states, not the
// quantitative black-hole physics described by the voiceover.
export function lensLesson(t) {
 if(t>=90.85) return {paths:1,images:1};
 return {paths:smooth(interval(t,69.31,70.4)),
         images:.55+.45*smooth(interval(t,71.6,72.6))};
}
export function gasLesson(t) {
 const q=interval(t,114.21,122.89);
 return {angle:q*Math.PI*3.2, radius:mix(205,98,smooth(q)),
         inward:smooth(interval(t,117.55,120.27))};
}
export function observerLesson(t) {
 const q=smooth(interval(t,198.05,210.17));
 return {shipX:mix(420,535,q), emissions:[199,200.8,202.6,204.4,206.2,208],
         arrivals:[200.0,201.96,203.96,206.0,208.08,210.2]};
}
export function fallingState(t) {
 // The horizon boundary is x=645; the moving object icon crosses it once.
 const q=smooth(interval(t,475.63,480.59));
 return {x:mix(385,790,q), progress:q};
}
export function lightWindow(t) {
 // A loop only conveys that one signal arrives before an illustrative end
 // of observation, while another is still en route. It is not a spacetime
 // calculation and does not assume all late signals are unobservable.
 return {cycle:phase((t-424.86)/5.8)};
}

export function makeLearningScenes({ctx,palette:P,PI,TAU,path,ellipse,round,label,glow,arrow,ship,traveller,hole,star,observer,panel}) {
 function text(message,x,y,size=13,color=P.cream,align='center') {
  label(message,x,y,size,color,align);
 }
 function frame(x,y,w,h) {
  round(x,y,w,h,9,'rgba(14,33,46,.78)','rgba(127,177,189,.42)');
 }
 function dot(x,y,color=P.blue,r=4,opacity=1) {
  ctx.save();ctx.globalAlpha*=opacity;glow(x,y,r*5,color,.13);
  ellipse(x,y,r,r,color);ctx.restore();
 }
 function dash(points,color=P.muted,width=2,opacity=.7) {
  ctx.save();ctx.setLineDash([7,7]);path(points,color,width,opacity);ctx.restore();
 }
 function foot(message) {text(message,640,520,11,P.muted);}
 function bezier(points,color,width=2,opacity=1) {
  ctx.save();ctx.globalAlpha*=opacity;ctx.beginPath();
  ctx.moveTo(...points[0]);ctx.bezierCurveTo(...points[1],...points[2],...points[3]);
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.restore();
 }
 function cubic(points,q) {
  const v=1-q;
  return [v**3*points[0][0]+3*v*v*q*points[1][0]+3*v*q*q*points[2][0]+q**3*points[3][0],
          v**3*points[0][1]+3*v*v*q*points[1][1]+3*v*q*q*points[2][1]+q**3*points[3][1]];
 }
 function stateTile(x,y,s,angle=0) {
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  round(-s,-s,s*2,s*2,8,'#d79567','#f5c79e');
  round(-s*.48,-s*.48,s*.96,s*.96,4,'#345b6b','#c5e0db');
  ellipse(0,0,s*.17,s*.17,P.blue);
  ctx.restore();
 }

 // One source at left and the observing ship at right. The two colored paths
 // are deliberately illustrative; the colors map to two separate apparent
 // image marks on the sky display, not two independent physical stars.
 function lensing(t) {
  const m=lensLesson(t);
  panel(90,145,1100,405);
  frame(125,185,640,280);
  frame(800,185,330,280);
  const cx=405,cy=325;
  star(200,325,13,P.gold);
  hole(cx,cy,.52,t,{disk:false});
  ship(705,325,.36,t,PI);
  text('ONE DISTANT SOURCE',200,232,11,P.gold);
  text('OBSERVER',705,232,11,P.blue);
  for(const side of [-1,1]) {
   const color=side<0?P.blue:P.gold;
   const first=[[217,325],[275,325],[310,325+side*90],[cx,325+side*85]];
   const second=[[cx,325+side*85],[500,325+side*90],[565,325+side*60],[670,325]];
   bezier(first,color,2.5,m.paths);bezier(second,color,2.5,m.paths);
   const q=phase(t*.14+(side+1)*.19);
   const p=q<.5?cubic(first,q*2):cubic(second,(q-.5)*2);
   dot(p[0],p[1],color,4,m.paths);
  }
  // In the stylized view, matching colors identify image features associated
  // with the two schematic paths. No actual sky position is calculated.
  ellipse(965,325,58,58,'#050a12',P.gold,2);
  ctx.save();ctx.globalAlpha=m.images;
  for(const side of [-1,1]) {
   const color=side<0?P.blue:P.gold;
   ctx.beginPath();ctx.arc(965,325,88,side<0?3.85:.70,side<0?5.45:2.30);
   ctx.strokeStyle=color;ctx.lineWidth=4;ctx.stroke();
   star(965,325+side*88,6,color);
  }
  ctx.restore();
  text('LIGHT PATHS BEND',445,442,12,P.cream);
  text('APPARENT IMAGES / ARCS',965,442,12,P.cream);
  foot('ILLUSTRATIVE ALIGNMENT · NO COMPUTED RAYS OR SKY POSITIONS');
 }

 // Follow one identifiable gas parcel through the shot instead of spawning
 // unrelated dots at the cut. The background ellipses are artistic orbits;
 // heating, particle motion and opacity are not computed.
 function gas(t) {
  const state=gasLesson(t),cx=500,cy=325;
  panel(95,145,1090,405);
  glow(cx,cy,250,'rgba(232,119,67,.12)');
  for(let i=0;i<6;i++) {
   const r=105+i*27;
   ellipse(cx,cy,r,r*.42,null,'rgba(234,147,96,.3)',1.5);
  }
  // The tracked marker is always on its authored spiral; its trailing segment
  // samples earlier states, so seeking reconstructs the same visible path.
  let trail=[];
  for(let i=36;i>=0;i--) {
   const s=gasLesson(Math.max(114.21,t-i*.10));
   trail.push([cx+Math.cos(s.angle)*s.radius,cy+Math.sin(s.angle)*s.radius*.42]);
  }
  path(trail,P.gold,3,.75);
  hole(cx,cy,.56,t,{disk:false});
  const x=cx+Math.cos(state.angle)*state.radius;
  const y=cy+Math.sin(state.angle)*state.radius*.42;
  dot(x,y,P.cream,6);
  frame(795,200,310,250);
  text('ACCRETION FLOW',950,239,14,P.gold);
  text('ORBITING GAS',950,284,13,P.cream);
  text('HEATS AND GLOWS',950,310,13,P.cream);
  ctx.save();ctx.globalAlpha=.2+.8*state.inward;
  arrow(1020,353,880,353,P.gold,3);
  text('DRIFTS INWARD',950,393,13,P.gold);
  ctx.restore();
  text('ONE TRACKED PARCEL',500,472,12,P.blue);
  foot('STYLIZED GAS · NOT A TEMPERATURE OR FLUID SIMULATION');
 }

 // The distant friend is on the outside/left. The ship moves toward the
 // horizon marker while successive signals travel back toward the friend.
 // Authored arrival times grow, and emitted signals never swap order.
 function distantSetup(t) {
  const s=observerLesson(t);
  panel(95,145,1090,405);
  frame(130,190,1020,280);
  round(160,235,720,150,4,'rgba(70,139,154,.07)');
  round(880,235,230,150,4,'rgba(199,122,78,.08)');
  dash([[880,215],[880,412]],P.gold,2,.85);
  text('OUTSIDE',500,226,12,P.blue);
  text('HORIZON',880,205,12,P.gold);
  observer(265,300,.45,t);
  ship(s.shipX,300,.52,t);
  text('DISTANT FRIEND',265,260,12,P.blue);
  text('APPROACHING SHIP',s.shipX,260,12,P.gold);
  arrow(380,402,800,402,P.muted,2);
  text('TOWARD THE HOLE',590,432,12,P.muted);
  for(let i=0;i<s.emissions.length;i++) {
   const e=s.emissions[i],a=s.arrivals[i];
   if(t<e||t>a)continue;
   const q=(t-e)/(a-e);
   const emissionX=observerLesson(e).shipX-42;
   dot(mix(emissionX,310,q),300,i%2?P.gold:P.blue,5);
  }
  // Separate tick rows give the user a visual distinction between emission
  // and reception, without calling either line a literal clock reading.
  const sent=s.emissions.filter(x=>x<=t).length;
  const received=s.arrivals.filter(x=>x<=t).length;
  for(let i=0;i<6;i++) {
   round(185+i*23,360,14,7,2,i<received?P.blue:'#315261');
   round(570+i*23,360,14,7,2,i<sent?P.gold:'#554c42');
  }
  text('RECEIVED',260,385,11,P.blue);
  text('SENT',635,385,11,P.gold);
  foot('ONE JOURNEY · AUTHORED SIGNALS, NOT CALCULATED PROPAGATION');
 }

 // A single colored tile is the same visual symbol established in the
 // preceding physical-state explanation. Its journey and diagram coordinates
 // are continuous through the two narration sentences.
 function stateIntoHole(t) {
  const m=fallingState(t);
  panel(95,145,1090,405);
  frame(130,195,1020,275);
  round(150,240,495,150,4,'rgba(72,139,153,.08)');
  round(645,240,485,150,4,'rgba(199,120,78,.08)');
  dash([[645,218],[645,414]],P.gold,2,.85);
  text('OUTSIDE',390,230,12,P.blue);
  text('INSIDE',890,230,12,P.gold);
  text('HORIZON',645,210,12,P.cream);
  stateTile(m.x,318,37,Math.sin(t*.6)*.10);
  arrow(320,405,1000,405,P.muted,2);
  text('FALLING OBJECT',m.x,375,12,P.cream);
  text('WHAT HAPPENS TO THE INFORMATION?',640,452,14,P.cream);
  foot('SYMBOLIC STATE AND BOUNDARY · NOT A QUANTUM-STATE MODEL');
 }

 // Conditional ending is deliberately separate from the preceding fall: an
 // unknown endpoint is not shown as an observed disappearance. The same tile
 // icon is referenced as a small inset so the question remains legible.
 function endpointQuestion(t) {
  panel(95,145,1090,405);
  frame(140,200,455,265);frame(685,200,455,265);
  stateTile(270,325,28,Math.sin(t*.4)*.1);
  arrow(335,325,395,325,P.blue,2);
  ellipse(485,325,63,63,'#050a12',P.gold,2);
  text('WHAT FELL IN',365,435,12,P.blue);
  arrow(610,325,670,325,P.muted,2);
  ellipse(915,325,75,75,null,'rgba(246,191,132,.35)',2);
  text('?',915,346,56,P.cream);
  text('IF THE HOLE DISAPPEARS?',915,435,12,P.gold);
  foot('CONDITIONAL QUESTION · THE EVAPORATION ENDPOINT IS UNKNOWN');
 }

 // One actual path on a diagram is enough to establish a causal dependency:
 // a visible event must send a signal that reaches the traveller in time.
 // The grey signal is not asserted to be forever inaccessible to everyone.
 function lightAccess(t) {
  const q=lightWindow(t).cycle;
  panel(95,145,1090,405);
  frame(135,190,1010,280);
  star(250,270,13,P.gold);star(250,375,13,P.muted);
  traveller(1010,325,.65,t);
  text('DISTANT EVENTS',250,230,13,P.gold);
  text('TRAVELLER',1010,230,13,P.blue);
  path([[300,270],[930,270]],P.blue,2,.65);
  dash([[300,375],[930,375]],P.muted,2,.65);
  const arrived=unit(q*1.65),late=unit(Math.max(0,q-.38)*.9);
  dot(mix(300,930,arrived),270,P.blue,5);
  dot(mix(300,930,late),375,P.muted,4);
  text(arrived>=1?'ARRIVED · CAN BE SEEN':'LIGHT EN ROUTE',610,255,12,P.blue);
  text('LATER SIGNAL MAY NOT ARRIVE IN TIME',610,416,12,P.muted);
  foot('ILLUSTRATIVE LIGHT ACCESS · NOT COMPUTED CAUSAL PATHS');
 }

 return {draw(scene,t){switch(scene){
  case 'lensingLesson':lensing(t);return true;
  case 'gasLesson':gas(t);return true;
  case 'observerLesson':distantSetup(t);return true;
  case 'fallingState':stateIntoHole(t);return true;
  case 'endpointQuestion':endpointQuestion(t);return true;
  case 'lightWindow':lightAccess(t);return true;
  default:return false;
 }}};
}
