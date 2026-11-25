// Original native Canvas 2D backend; does not flatten or import the dimensional rig.
import {pathGeometry} from './paths.js';
import {validateShapes,validateCanvasTimeline} from './contract.js';
import {captionsFromWords,drawCaption} from '/_engine/src/captions.js';
export async function installCanvasAdapter(config,scene){
 if(config.style!=='canvas-2d')throw Error('Canvas adapter needs explicit canvas-2d style');
 validateCanvasTimeline(scene,config);
 const canvas=document.getElementById('out'),ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx||canvas.width!==config.width||canvas.height!==config.height)throw Error('Canvas dimensions/context unavailable');
 await document.fonts.load('800 16px Cap');await document.fonts.ready;
 let captions=[];
 if(config.words){
  const response=await fetch('./'+config.words);if(!response.ok)throw Error('Missing Canvas word timings');
  captions=captionsFromWords(await response.json());
 }
 const duration=config.durationFrames/config.fps,W=config.width,H=config.height,U=Math.min(W,H);
 let shapes=[],active,paths=new Map();
 function draw(t,samples=1){
  if(!Number.isFinite(t)||t<0||t>=duration||samples!==1)throw Error('Canvas needs bounded absolute time and one sample');
  const frame=Math.min(config.durationFrames-1,Math.floor(t*config.fps+1e-7));
  active=scene.shots.find(s=>frame>=s.startFrame&&frame<s.endFrame);
  shapes=validateShapes(active.frame(t,{frame,localTime:t-active.startFrame/config.fps,width:W,height:H}));
  paths=new Map(shapes.filter(s=>s.type==='path').map(s=>[s.id,pathGeometry(s,{width:W,height:H})]));
  // Reset canvas state, clipping, transforms and pixels even after arbitrary seeks.
  canvas.width=W;ctx.fillStyle=scene.background;ctx.fillRect(0,0,W,H);
  for(const s of shapes){
   ctx.save();ctx.globalAlpha=s.opacity??1;ctx.fillStyle=s.fill||'#000000';ctx.strokeStyle=s.stroke||'#000000';ctx.lineWidth=(s.lineWidth??.006)*U;
   if(s.type==='path'){
    const g=paths.get(s.id);if(!g.points.length){ctx.restore();continue;}
    ctx.beginPath();ctx.lineJoin='round';ctx.lineCap='round';ctx.moveTo(...g.points[0]);for(const p of g.points.slice(1))ctx.lineTo(...p);if(g.closed)ctx.closePath();if(s.fill)ctx.fill();if(s.stroke)ctx.stroke();
   }else if(s.type==='text'){
    ctx.font=`800 ${s.size*U}px Cap`;ctx.textAlign=s.align||'left';ctx.textBaseline='alphabetic';ctx.fillText(s.text,s.x*W,s.y*H);
   }else{
    ctx.beginPath();
    if(s.type==='circle')ctx.arc(s.x*W,s.y*H,s.r*U,0,Math.PI*2);
    else if(s.type==='rect')ctx.rect(s.x*W,s.y*H,s.w*W,s.h*H);
    else{ctx.moveTo(s.x*W,s.y*H);ctx.lineTo(s.x2*W,s.y2*H);}
    if(s.fill)ctx.fill();if(s.stroke)ctx.stroke();
   }
   ctx.restore();
  }
  drawCaption(ctx,captions,t);
 }
 function bounds(s){
  if(s.type==='path')return paths.get(s.id).bounds;
  if(s.type==='circle')return [s.x*W-s.r*U,s.y*H-s.r*U,s.x*W+s.r*U,s.y*H+s.r*U];
  if(s.type==='rect')return [s.x*W,s.y*H,(s.x+s.w)*W,(s.y+s.h)*H];
  if(s.type==='line')return [Math.min(s.x,s.x2)*W,Math.min(s.y,s.y2)*H,Math.max(s.x,s.x2)*W,Math.max(s.y,s.y2)*H];
  ctx.save();ctx.font=`800 ${s.size*U}px Cap`;ctx.textAlign=s.align||'left';const m=ctx.measureText(s.text);ctx.restore();
  return [s.x*W-m.actualBoundingBoxLeft,s.y*H-m.actualBoundingBoxAscent,s.x*W+m.actualBoundingBoxRight,s.y*H+m.actualBoundingBoxDescent];
 }
 function inspect(frame){
  if(!Number.isSafeInteger(frame)||frame<0||frame>=config.durationFrames)throw Error('Invalid Canvas inspection frame');
  draw(frame/config.fps);const failures=[],warnings=[],subjects=shapes.filter(s=>s.subject&&(s.opacity??1)>0&&(s.type!=='path'||paths.get(s.id).visibleLength>0));
  if(!subjects.length&&!config.shots.find(s=>s.id===active.id).allowNoMarks)failures.push('No active Canvas subject marks');
  for(const s of shapes){
   const b=bounds(s);if(!b)continue;
   const [x0,y0,x1,y1]=b,pad=s.stroke?(s.lineWidth??.006)*U/2:0;
   if([x0,y0,x1,y1].some(x=>!Number.isFinite(x)))failures.push('Nonfinite Canvas bounds: '+s.id);
   if(s.subject&&(x1<0||y1<0||x0>W||y0>H))failures.push('Canvas subject outside frame: '+s.id);
   else if(x0-pad<0||y0-pad<0||x1+pad>W||y1+pad>H)warnings.push('Canvas shape clipped: '+s.id);
  }
  return {frame,checks:1+shapes.length,marks:subjects.length,failures,warnings};
 }
 window.animations={version:1,style:config.style,duration,draw,inspect,
  capture(t,samples=1){draw(t,samples);return canvas.toDataURL('image/jpeg',.94);},
  snapshot(frame){if(!Number.isSafeInteger(frame)||frame<0||frame>=config.durationFrames)throw Error('Invalid Canvas snapshot frame');draw(frame/config.fps);return shapes.map(s=>Object.entries(s).sort(([a],[b])=>a.localeCompare(b)));},
  cues(){return {dur:duration,events:structuredClone(scene.audio?.events||[]),beds:structuredClone(scene.audio?.beds||[]),music:structuredClone(scene.audio?.music||{on:false})};}
 };
 draw(0);window.animationsReady=true;
}
