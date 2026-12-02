// Final explanatory direction. This module draws instructional symbols, not
// an interior camera, measured signals, quantum states or computed light cones.
// Each animation is a deterministic function of the original narration clock.
import {observerLesson} from './story-2d-learning.js';
import {quantumCards,informationStory} from './story-2d-reasoning.js';
import {knowledgeState} from './story-2d-comparisons.js';
const sat=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,q)=>a+(b-a)*q;
const phase=x=>((x%1)+1)%1;

export function makeFinalDesign({ctx,palette:P,PI,TAU,path,ellipse,round,label,glow,arrow,ship,traveller,star,observer}) {
 const text=(s,x,y,size=14,color=P.cream,align='center')=>label(s,x,y,size,color,align,650);
 const note=s=>text(s,640,530,11,P.muted);
 function dot(x,y,color=P.blue,r=4){glow(x,y,r*5,color,.14);ellipse(x,y,r,r,color);}
 function dashed(p,color=P.gold){ctx.save();ctx.setLineDash([7,8]);path(p,color,2,.8);ctx.restore();}
 function curve(p,color,t,offset=0){
  ctx.beginPath();ctx.moveTo(...p[0]);ctx.quadraticCurveTo(...p[1],...p[2]);
  ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();
  const q=phase(t*.18+offset),v=1-q;
  dot(v*v*p[0][0]+2*v*q*p[1][0]+q*q*p[2][0],v*v*p[0][1]+2*v*q*p[1][1]+q*q*p[2][1],color,4);
 }
 function tile(x,y,c,angle=0){ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  round(-43,-43,86,86,9,'#d79567','#f5c79e');round(-21,-21,42,42,4,'#345b6b','#c5e0db');ellipse(0,0,8,8,c);ctx.restore();}

 // Same radial convention as the horizon ribbon: outside at left, inward at
 // right; the vertical axis is future. The paths are selected examples only.
 function futures(t){
  round(180,228,460,205,4,'rgba(77,150,161,.08)');
  round(640,228,475,205,4,'rgba(204,128,83,.08)');
  dashed([[640,195],[640,445]]);
  text('OUTSIDE',385,216,14,P.blue);text('INSIDE',885,216,14,P.gold);
  text('HORIZON',640,188,12,P.cream);
  arrow(180,415,180,260,P.muted,2);text('FUTURE',180,248,11,P.muted);
  arrow(220,465,1090,465,P.muted,2);text('TOWARD CENTRE',1090,488,11,P.muted,'right');
  const paths=[[[420,398],[347,320],[285,267]],[[420,398],[488,320],[545,267]],[[785,398],[815,320],[850,267]],[[785,398],[905,320],[1015,267]]];
  paths.forEach((p,i)=>curve(p,i%2?P.gold:P.blue,t,i*.17));
  ellipse(420,398,6,6,P.cream);ellipse(785,398,6,6,P.cream);
  text('OUTWARD OR INWARD',420,510,12,P.cream);
  text('FUTURE PATHS POINT INWARD',885,510,12,P.cream);
  note('SELECTED RADIAL POSSIBILITIES · NOT COMPUTED LIGHT CONES');
 }

 // One continuous approaching ship and the original authored emission and
 // reception schedule; pulses travel toward the distant friend on the left.
 function observerSetup(t){
  const s=observerLesson(t),boundary=880;
  round(150,260,730,115,4,'rgba(73,144,157,.08)');
  round(boundary,260,245,115,4,'rgba(204,125,83,.08)');
  dashed([[boundary,200],[boundary,410]]);
  text('OUTSIDE',550,241,13,P.blue);text('HORIZON',boundary,192,12,P.gold);
  observer(265,315,.52,t);ship(s.shipX,315,.58,t);
  text('DISTANT FRIEND',265,220,14,P.blue);text('APPROACHING SHIP',s.shipX,285,12,P.gold);
  for(let i=0;i<s.emissions.length;i++){
   const e=s.emissions[i],a=s.arrivals[i];if(t<e||t>a)continue;
   const q=(t-e)/(a-e),x=observerLesson(e).shipX-42;
   dot(mix(x,310,q),315,i%2?P.gold:P.blue,5);
  }
  text('SIGNALS TRAVEL BACK',450,390,12,P.cream);
  arrow(535,370,335,370,P.blue,2);
  arrow(470,446,800,446,P.muted,2);text('TOWARD THE HOLE',635,476,12,P.muted);
  const sent=s.emissions.filter(e=>e<=t).length,received=s.arrivals.filter(a=>a<=t).length;
  for(let i=0;i<6;i++){
   round(194+i*22,420,13,6,2,i<received?P.blue:'#315261');
   round(705+i*22,295,13,6,2,i<sent?P.gold:'#554c42');
  }
  text('RECEIVED',255,449,11,P.blue);
  text('SENT',760,286,11,P.gold);
  note('ONE JOURNEY · AUTHORED SIGNALS, NOT CALCULATED PROPAGATION');
 }

 function quantum(t){
  const m=quantumCards(t);
  ctx.save();ctx.globalAlpha=.38+.62*m.classical;
  for(let j=0;j<6;j++){
   const points=[];for(let i=0;i<=60;i++){const x=130+i*5;points.push([x,230+j*28+(j-2.5)*7*Math.exp(-(((x-290)/70)**2))]);}
   path(points,P.blue,1.7,.7);
  }
  text('GENERAL RELATIVITY',280,445,16,P.blue);text('GRAVITY & SPACETIME',280,470,12,P.cream);ctx.restore();
  ctx.save();ctx.globalAlpha=.38+.62*m.quantum;
  for(let i=0;i<38;i++){
   const a=i*2.399963+t*.045,r=18+(i%7)*17;
   dot(1000+Math.cos(a)*r,310+Math.sin(a)*r*.8,i%2?P.gold:P.blue,2.4);
  }
  text('QUANTUM PHYSICS',1000,445,16,P.gold);text('MICROSCOPIC PHENOMENA',1000,470,12,P.cream);ctx.restore();
  ctx.save();ctx.globalAlpha=.2+.8*m.gap;
  dashed([[455,318],[560,318]],P.blue);dashed([[720,318],[825,318]],P.gold);
  ellipse(640,318,54,54,'rgba(15,35,48,.9)',P.cream,2);text('?',640,337,49,P.cream);
  ctx.restore();
  if(m.question>0){ctx.save();ctx.globalAlpha=m.question;text('HOW DO THEY FIT TOGETHER?',640,450,14,P.cream);ctx.restore();}
  note('QUANTUM GRAVITY REMAINS OPEN · NOT AN OBSERVED INTERIOR');
 }

 function physicalState(t){
  const m=informationStory(t);
  ctx.save();ctx.globalAlpha=.4+.6*m.state;
  tile(235,305,P.blue,-.09);tile(400,305,P.gold,.09);
  text('DISTINCT PHYSICAL STATES',318,414,15,P.blue);
  text('SYMBOLIC EXAMPLES',318,440,12,P.muted);ctx.restore();
  arrow(480,305,610,305,P.muted,2);
  ctx.save();ctx.globalAlpha=.35+.65*m.distinction;
  text('CLOSED-SYSTEM EVOLUTION',895,250,15,P.gold);
  path([[685,285],[1100,285]],P.muted,2,.5);
  text('DISTINCTIONS ARE NOT',895,325,16,P.cream);
  text('SIMPLY ERASED',895,351,16,P.cream);
  if(m.puzzle>0){ctx.save();ctx.globalAlpha=m.puzzle;text('BLACK HOLES RAISE A PUZZLE',895,410,14,P.blue);ctx.restore();}
  ctx.restore();
  note('SYMBOLIC STATES · NOT A QUANTUM-STATE REPRESENTATION');
 }

 function knowledge(t){
  const m=knowledgeState(t);
  const items=[{x:265,title:'EVIDENCE',sub:'STELLAR MOTION',color:P.blue,level:m.evidence},
   {x:640,title:'MODELS',sub:'GRAVITY',color:P.gold,level:m.models},
   {x:1015,title:'OPEN QUESTION',sub:'DEEPEST INTERIOR',color:P.cream,level:m.unknown}];
  items.forEach((v,i)=>{
   ctx.save();ctx.globalAlpha=.42+.58*v.level;
   text(v.title,v.x,225,15,v.color);
   if(i===0){ellipse(v.x,320,105,55,null,P.blue,2);ellipse(v.x,320,27,27,'#03070d',P.gold,2);const a=t*.27;star(v.x+105*Math.cos(a),320+55*Math.sin(a),9,P.gold);}
   if(i===1){for(let j=0;j<5;j++){let pts=[];for(let k=0;k<=50;k++){const x=v.x-115+k*4.6;pts.push([x,265+j*27+(j-2)*8*Math.exp(-(((x-v.x)/55)**2))]);}path(pts,P.blue,1.5,.75);}ellipse(v.x,320,25,25,'#03070d',P.gold,2);}
   if(i===2){ellipse(v.x,320,66,66,'#03070d',P.gold,2);text('?',v.x,340,52,P.cream);}
   text(v.sub,v.x,432,12,P.cream);ctx.restore();
  });
  text(t<548.82?'WHERE OUR MODELS REACH THEIR LIMIT':'WHAT WE KNOW · WHAT REMAINS OPEN',640,485,14,P.cream);
  note('CONCEPTUAL SUMMARY · ORBIT IS NOT MEASUREMENT DATA');
 }
 return {draw(scene,t){switch(scene){
  case 'futurePaths':futures(t);return true;
  case 'observerLesson':observerSetup(t);return true;
  case 'quantumGap':quantum(t);return true;
  case 'stateQuestion':physicalState(t);return true;
  case 'knowledgeMap':knowledge(t);return true;
  default:return false;
 }}};
}
