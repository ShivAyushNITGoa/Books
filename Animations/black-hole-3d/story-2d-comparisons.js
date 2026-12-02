// Comparison-based storyboard scenes for the procedural 2.5D player.
// This module contains authored teaching graphics, not physical simulations,
// measured data, interior views, or verified word-level narration timing.
const clamp01 = v => Math.max(0,Math.min(1,v));
const between = (t,a,b) => clamp01((t-a)/(b-a));
const ease = v => {v=clamp01(v);return v*v*(3-2*v);};
const lerp = (a,b,u) => a+(b-a)*u;
const cycle = v => ((v%1)+1)%1;

// An editorial schedule, not a GR solution. The local marks are equally
// spaced, while the received marks have larger successive separations.
// Both timelines count the same five numbered signals. No equality of clock
// rates or physically universal relationship is implied.
export const comparisonSchedule = Object.freeze({
 emitted:Object.freeze([.25,1.2,2.15,3.1,4.05]),
 received:Object.freeze([.75,1.85,3.1,4.55,6.2])
});
export function comparisonState(t) {
 const start = t<237.05 ? 230.5 : 246.41;
 const elapsed = Math.max(0,t-start);
 const emitted = comparisonSchedule.emitted.filter(v=>v<=elapsed).length;
 const received = comparisonSchedule.received.filter(v=>v<=elapsed).length;
 return {elapsed,emitted,received,remoteEmphasis:t>=246.41};
}

// Both participants in this comparison use their own persistent schematic
// lanes. The smaller-hole traveller never reaches the dashed boundary; the
// larger-hole traveller does. These are conditional examples, not orbits.
export function massComparisonState(t) {
 const smallProgress=ease(between(t,314.79,323.01));
 const largeProgress=ease(between(t,328.75,333.96));
 return {
  smallX:lerp(245,342,smallProgress),
  smallStretch:lerp(1,1.6,smallProgress),
  largeX:lerp(765,1030,largeProgress),
  largeStretch:1,
  focus:t<323.01?'small':'large'
 };
}

// The closing recap has three types of knowledge, revealed in order without
// implying that an illustrative orbital sketch is an actual observation.
export function knowledgeState(t) {
 return {
  models:ease(between(t,543.98,544.8)),
  unknown:ease(between(t,546.68,548.51)),
  evidence:ease(between(t,550,553))
 };
}

export function makeComparisonScenes({ctx,palette:P,PI,TAU,path,ellipse,round,label,glow,arrow,traveller,ship,star,observer,clock,panel}) {
 function text(message,x,y,size=13,color=P.cream,align='center') {
  label(message,x,y,size,color,align);
 }
 function card(x,y,w,h) {
  round(x,y,w,h,9,'rgba(14,34,47,.82)','rgba(131,179,188,.42)');
 }
 function dashed(points,color=P.gold,width=2) {
  ctx.save();ctx.setLineDash([7,7]);path(points,color,width,.8);ctx.restore();
 }
 function note(message) { text(message,640,522,11,P.muted); }
 function beacon(x,y,color,r=4) {
  glow(x,y,r*5,color,.13);ellipse(x,y,r,r,color);
 }
 function tickLine(x,y,width,positions,completed,color) {
  // Numbered ticks are pairs of sent/received signals, not a graph of two
  // synchronized physical clocks. Faint ticks indicate future events.
  path([[x,y],[x+width,y]],'#63828b',2,.65);
  positions.forEach((v,i)=>{
   const px=x+v/7*width,active=i<completed;
   path([[px,y-12],[px,y+12]],active?color:'#4a626a',3,active?1:.55);
   if(active){
    beacon(px,y,color,4);
    text(String(i+1),px,y-19,11,color);
   }
  });
 }

 // The on-board clock and its emitted ticks are distinguished from when
 // the distant observer receives corresponding signals. Equal spacing in
 // the top lane makes the growing bottom gaps easy to inspect.
 function clockComparison(t) {
  const m=comparisonState(t);
  panel(95,145,1090,405);
  card(135,185,1010,290);
  traveller(220,292,.48,t);
  clock(295,292,38,t,1,P.blue);
  observer(245,396,.48,t);
  text('ON BOARD',250,232,13,P.blue);
  text('DISTANT FRIEND',250,445,13,P.gold);
  const x=400,w=630;
  text('EQUAL LOCAL TICKS / SENT',x,253,12,P.blue,'left');
  text('THE SAME SIGNALS RECEIVED',x,360,12,P.gold,'left');
  tickLine(x,300,w,comparisonSchedule.emitted,m.emitted,P.blue);
  tickLine(x,407,w,comparisonSchedule.received,m.received,P.gold);
  arrow(x,448,x+w,448,P.muted,2);
  text('ILLUSTRATIVE TIME →',x+w,467,11,P.muted,'right');
  if(!m.remoteEmphasis) {
   text('YOUR CLOCK KEEPS TICKING LOCALLY',760,215,12,P.cream);
  } else {
   text('DIFFERENT OBSERVATIONS OF ONE JOURNEY',760,215,12,P.cream);
  }
  note('ILLUSTRATIVE SIGNAL SCHEDULE · NOT A CLOCK-RATE CALCULATION');
 }

 // A small horizontal body stays on the same radial axis in both examples.
 // World coordinates used here are diagram positions, not the exterior track.
 function body(x,y,stretch,t,opacity) {
  ctx.save();ctx.globalAlpha*=opacity;
  ctx.translate(x,y);ctx.scale(stretch,1/Math.sqrt(stretch));
  traveller(0,0,.43,t,-PI/2);
  ctx.restore();
 }
 function horizonLane(x,y,w,h,horizon,color,active) {
  ctx.save();ctx.globalAlpha=active?1:.42;
  card(x,y,w,h);
  round(x+12,y+45,horizon-x-12,h-100,3,'rgba(73,139,154,.08)');
  round(horizon,y+45,x+w-horizon-12,h-100,3,'rgba(204,123,82,.08)');
  dashed([[horizon,y+40],[horizon,y+h-49]],color,2);
  text('HORIZON',horizon,y+35,11,color);
  text('OUTSIDE',x+70,y+64,10,P.blue);
  text('INSIDE',x+w-64,y+64,10,P.gold);
  arrow(x+45,y+h-37,x+w-45,y+h-37,P.muted,2);
  ctx.restore();
 }
 function massComparison(t) {
  const s=massComparisonState(t);
  const small=s.focus==='small',large=!small;
  panel(95,145,1090,405);
  horizonLane(130,195,480,275,420,P.gold,small);
  horizonLane(670,195,480,275,950,P.blue,large);
  body(s.smallX,320,s.smallStretch,t,small?1:.42);
  body(s.largeX,320,s.largeStretch,t,large?1:.42);
  text('SMALLER MASS',370,183,14,P.gold);
  text('SUPERMASSIVE',910,183,14,P.blue);
  // The closer-than-horizon warning is an example, not a universal rule.
  ctx.save();ctx.globalAlpha=small?1:.42;
  text('STRONG TIDES CAN OCCUR',370,487,12,P.cream);
  text('BEFORE THE HORIZON',370,505,12,P.cream);
  ctx.restore();
  ctx.save();ctx.globalAlpha=large?1:.42;
  text('TIDES AT THE HORIZON',910,487,12,P.cream);
  text('CAN BE MUCH WEAKER',910,505,12,P.cream);
  ctx.restore();
  note('IDEALIZED COMPARISON · NOT TO SCALE · CONDITIONS VARY');
 }

 function starOrbit(cx,cy,t) {
  // Icon only: no masses, orbital parameters, or telescope data implied.
  ellipse(cx,cy,82,42,null,'rgba(137,212,225,.55)',2);
  ellipse(cx,cy,19,19,'#050a12',P.gold,2);
  const a=t*.27;
  star(cx+82*Math.cos(a),cy+42*Math.sin(a),7,P.gold);
 }
 function gridIcon(cx,cy,t) {
  for(let row=0;row<5;row++) {
   const points=[];
   for(let i=0;i<=40;i++) {
    const q=i/40,x=cx-100+q*200;
    const bend=(row-2)*6*Math.exp(-(((x-cx)/55)**2));
    points.push([x,cy-50+row*25+bend+Math.sin(t*.06+row)*1.5]);
   }
   path(points,P.blue,1.5,.6);
  }
  ellipse(cx,cy,19,19,'#050a12',P.gold,2);
 }
 function unknownIcon(cx,cy,t) {
  ellipse(cx,cy,64,64,'rgba(5,10,18,.8)','rgba(246,191,132,.58)',2);
  for(let i=0;i<18;i++) {
   const a=i*2.399963+t*.018;
   const r=79+(i%3)*8;
   beacon(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.7,i%2?P.blue:P.gold,2);
  }
  text('?',cx,cy+17,50,P.cream);
 }

 // The recap distinguishes evidence, theories that describe it, and open
 // questions. Cards are pedagogical categories rather than a linear proof.
 function knowledgeMap(t) {
  const m=knowledgeState(t);
  panel(95,145,1090,405);
  const spec=[
   {x:135,w:300,title:'EVIDENCE',sub:'STELLAR MOTION',fade:m.evidence,color:P.blue},
   {x:490,w:300,title:'MODELS',sub:'GRAVITY',fade:m.models,color:P.gold},
   {x:845,w:300,title:'OPEN QUESTION',sub:'DEEPEST INTERIOR',fade:m.unknown,color:P.cream}
  ];
  spec.forEach(({x,w,title,sub,fade,color})=>{
   ctx.save();ctx.globalAlpha=.38+.62*fade;
   card(x,200,w,250);
   text(title,x+w/2,239,14,color);
   if(title==='EVIDENCE')starOrbit(x+w/2,320,t);
   if(title==='MODELS')gridIcon(x+w/2,320,t);
   if(title==='OPEN QUESTION')unknownIcon(x+w/2,320,t);
   text(sub,x+w/2,427,12,P.cream);
   ctx.restore();
  });
  text(t<548.82?'WHERE OUR MODELS REACH THEIR LIMIT':'WHAT WE KNOW · WHAT REMAINS OPEN',640,486,13,P.cream);
  note('CONCEPTUAL SUMMARY · ORBIT IS NOT MEASUREMENT DATA');
 }

 return {draw(scene,t){switch(scene){
  case 'clockComparison':clockComparison(t);return true;
  case 'massComparison':massComparison(t);return true;
  case 'knowledgeMap':knowledgeMap(t);return true;
  default:return false;
 }}};
}
