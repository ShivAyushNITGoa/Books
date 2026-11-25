import {T} from '../engine/geometry.js';
// Project geographic labels into the actual moving camera; never paste a
// north arrow on an oblique map as though it were still a fixed north-up view.
export function drawMapAnnotations(ctx,camera,details,shot){
 const blocked=[{x:30,y:60,w:278,h:270},{x:930,y:62,w:315,h:135},{x:0,y:598,w:1280,h:122}];
 const accepted=[];
 const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 for(const item of [...details.geographicLabels].sort((a,b)=>({port:0,country:1,basin:2,river:3,city:4,terrain:5}[a.kind]-{port:0,country:1,basin:2,river:3,city:4,terrain:5}[b.kind]))){
  const v=new T.Vector3(...item.position).project(camera);if(v.z< -1||v.z>1||Math.abs(v.x)>.94||Math.abs(v.y)>.78)continue;
  const x=(v.x+1)*640,y=(1-v.y)*360,size=item.kind==='country'?17:item.kind==='terrain'?13:15;
  ctx.font=`${['country','basin'].includes(item.kind)?650:550} ${size}px Film`;
  const w=ctx.measureText(item.name).width,rect={x:x-w/2-6,y:y-size,w:w+12,h:size+12};
  if(blocked.some(b=>overlap(b,rect))||accepted.some(b=>overlap(b,rect)))continue;
  ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(239,228,196,.96)';ctx.strokeText(item.name,x,y);ctx.fillStyle=item.kind==='river'?'#245a70':item.kind==='terrain'?'#766547':'#344f51';ctx.fillText(item.name,x,y);
  if(['port','city'].includes(item.kind)){ctx.fillStyle='#6f4937';ctx.beginPath();ctx.arc(x,y+8,3,0,Math.PI*2);ctx.fill();}
  accepted.push(rect);
 }
 ctx.textAlign='right';ctx.fillStyle='#243f49';ctx.font='600 15px Film';ctx.fillText(shot.scene==='regional'?'CENTRAL ASIA · GEOGRAPHIC CONTEXT':'NATURAL EARTH · 1:10m SHORELINE',1230,87);
 ctx.font='450 12px Film';ctx.fillText('Late-1950s reference • dated retreat reconstructed',1230,108);ctx.fillText('Modern borders for context • not satellite imagery',1230,128);
 if(shot.comparison){ctx.font='650 17px Film';ctx.fillText('N ↑',1230,158);}
 return {acceptedGeoLabels:accepted.length};
}
