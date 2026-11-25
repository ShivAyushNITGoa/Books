import {stages} from '../direction/timeline.js';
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
 // Quiet chapter card on arrival only. No timeline, ordinal, navigation map,
 // persistent technical footer or scale/readout HUD over the action.
 if(age<3.1&&s.id!=='opening'){const alpha=clamp(Math.min(age/.3,(3.1-age)/.5));ctx.globalAlpha=alpha;
  ctx.font='650 21px Film';ctx.fillStyle='#f5ead6';ctx.shadowColor='#081421';ctx.shadowBlur=6;ctx.fillText(s.title,38,48);ctx.shadowBlur=0;ctx.globalAlpha=1;}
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
 if(t<4.2){
  ctx.fillStyle='rgba(4,15,28,.70)';ctx.fillRect(35,75,485,83);ctx.font='650 21px Film';ctx.fillStyle='#f2dcc0';
  ctx.fillText('THE CARRINGTON EVENT',50,105);ctx.font='450 14px Film';ctx.fillStyle='#d3dfe0';
  ctx.fillText('1859: a historical storm. Modern effects are conditional.',50,136);
 }
 ctx.restore();return {captionBox,stage:s.id};
}
