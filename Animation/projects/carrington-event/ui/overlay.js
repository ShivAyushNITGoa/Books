import {stages,DURATION} from '../direction/timeline.js';
import {TELEGRAPH_ROUTE,PLACES,PLANET_RADIUS} from '../world/spatial.js';
import {clamp} from '../engine/math.js';
export function activeStage(t){return stages.find(s=>t<s.end)||stages.at(-1);}
export function lines(ctx,text,width){
 const result=[];let current='';
 for(const word of text.split(/\s+/)){
  const candidate=current?current+' '+word:word;
  if(current&&ctx.measureText(candidate).width>width){result.push(current);current=word;}else current=candidate;
 }
 if(current)result.push(current);return result;
}
export function overlay(ctx,W,H,t,narration,cc=true,camera=null){
 const sx=W/1280,sy=H/720;ctx.save();ctx.scale(sx,sy);
 const s=activeStage(t),age=t-s.start;
 // Native-size type; the landscape canvas is not the old portrait crop.
 const vignette=ctx.createRadialGradient(640,330,180,640,330,740);vignette.addColorStop(0,'rgba(3,12,24,0)');vignette.addColorStop(1,'rgba(3,12,24,.32)');ctx.fillStyle=vignette;ctx.fillRect(0,0,1280,720);
 const top=ctx.createLinearGradient(0,0,0,152);top.addColorStop(0,'rgba(5,17,31,.94)');top.addColorStop(1,'rgba(5,17,31,0)');ctx.fillStyle=top;ctx.fillRect(0,0,1280,152);
 ctx.fillStyle='#f3c385';ctx.fillRect(42,32,4,53);
 ctx.textBaseline='alphabetic';ctx.font='650 13px Film';ctx.fillStyle='#9cc8d7';ctx.fillText('SOLAR STORMS  /  '+String(s.ordinal+1).padStart(2,'0')+' OF 17',60,43);
 ctx.font='750 25px Film';ctx.fillStyle='#f8ecd9';ctx.fillText(s.title,60,76);
 ctx.font='450 14px Film';ctx.fillStyle='#b2c6cf';ctx.fillText(s.kicker,61,101);
 // A quiet timeline conveys the wider narrative rather than decorative HUD.
 ctx.fillStyle='rgba(158,190,201,.3)';ctx.fillRect(1010,40,224,3);
 ctx.fillStyle='#f0c48d';ctx.fillRect(1010,40,224*clamp(t/DURATION),3);
 ctx.font='550 11px Film';ctx.textAlign='right';ctx.fillStyle='#b2c6cf';ctx.fillText('HISTORY → MECHANISM → PREPARATION',1234,63);ctx.textAlign='left';
 let captionBox=null;
 if(cc){
  const c=narration.captions.find(c=>t>=c.start&&t<c.end);
  if(c){ctx.font='600 24px Film';const rows=lines(ctx,c.text,1010);const h=rows.length*31+24;
   const widths=rows.map(x=>ctx.measureText(x).width),w=Math.max(...widths)+44,x=(1280-w)/2,y=682-h;
   ctx.fillStyle='rgba(5,19,31,.91)';ctx.beginPath();ctx.roundRect(x,y,w,h,8);ctx.fill();
   ctx.fillStyle='#f7f1e5';ctx.textAlign='center';rows.forEach((r,i)=>ctx.fillText(r,640,y+31+i*31));ctx.textAlign='left';
   captionBox={x,y,w,h,rows:rows.length};
  }
 }
 ctx.font='450 11px Film';ctx.fillStyle='#9cb7c5';ctx.fillText('ORIGINAL STYLISED RECONSTRUCTION  ·  CONCEPTUAL SCALES / TRAVEL COMPRESSED',42,705);
 if(t<stages[0].end){
  ctx.fillStyle='rgba(4,15,28,.8)';ctx.fillRect(42,126,556,64);ctx.font='600 16px Film';ctx.fillStyle='#f4cfa2';ctx.fillText('THE DAY THE SUN ALMOST DESTROYED',60,151);ctx.fillText('MODERN CIVILIZATION',60,174);
  ctx.font='450 12px Film';ctx.fillStyle='#b6cbd4';ctx.fillText('1859 happened. Modern consequences below are conditional.',62,207);
 }
 // Geography explains scale changes instead of pretending cities/space are
 // neighboring exhibit tables. Never cover the central action or captions.
 const altitude=camera?Math.hypot(camera[0],camera[1]+PLANET_RADIUS,camera[2])-PLANET_RADIUS:0;
 if(altitude>12000){
  ctx.font='600 12px Film';ctx.fillStyle='#b9d5db';ctx.fillText('SOLAR-SYSTEM VIEW · SIZES / DISTANCES / TRAVEL TIME COMPRESSED',42,578);
 }else if(altitude>90){
  ctx.font='600 12px Film';ctx.fillStyle='#b9d5db';ctx.fillText('CONTINUOUS GEOGRAPHIC TRANSFER · DISTANCE / TIME COMPRESSED',42,578);
 }
 if(s.id==='long-wires'&&(t-s.start)/(s.end-s.start)>.63){ctx.font='550 11px Film';ctx.fillStyle='#d7c4a9';ctx.fillText('ILLUSTRATIVE OFFICE EFFECTS · NOT A DOCUMENTED FIRE AT THIS LOCATION',42,578);}
 if(['long-wires','battery-free'].includes(s.id)){
  const x=42,y=354,w=240,h=208;ctx.fillStyle='rgba(7,26,36,.85)';ctx.beginPath();ctx.roundRect(x,y,w,h,8);ctx.fill();
  ctx.font='650 12px Film';ctx.fillStyle='#f2d5a8';ctx.fillText('BOSTON → PORTLAND, MAINE',x+12,y+22);
  ctx.font='450 11px Film';ctx.fillStyle='#a9c9cf';ctx.fillText('≈160 km apart · route compressed',x+12,y+40);
  const project=p=>[x+42+(p[0]+20)/125*145,y+175+(p[2]/285)*107];
  ctx.strokeStyle='#73b5bc';ctx.lineWidth=2;ctx.beginPath();TELEGRAPH_ROUTE.forEach((p,i)=>{const q=project(p);i?ctx.lineTo(...q):ctx.moveTo(...q)});ctx.stroke();
  for(const name of ['boston','portland']){const q=project(PLACES[name]);ctx.fillStyle='#f2cd8f';ctx.beginPath();ctx.arc(...q,4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#dcebea';ctx.font='600 11px Film';ctx.fillText(name.toUpperCase(),q[0]+9,q[1]+3);}
  if(camera){const q=project(camera);ctx.fillStyle='#a4efce';ctx.beginPath();ctx.arc(...q,3,0,Math.PI*2);ctx.fill();}
 }
 ctx.restore();return {captionBox,stage:s.id};
}
