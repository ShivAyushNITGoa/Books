// No audio leaves the page. Only cue text and a periodically refreshed media
// clock anchor are passed to this worker. Its timer is independent of WebGL/RAF.
import {captionAt} from './captions.js';
let ctx,cues,duration,anchor={time:0,wall:0,playing:false},lastKey=null;
const wallNow=()=>performance.timeOrigin+performance.now();
function paint(){
 if(!ctx)return;
 const wall=wallNow(),time=Math.max(0,Math.min(duration,anchor.time+(anchor.playing?Math.max(0,wall-anchor.wall)/1000:0)));
 const frame=Math.floor(time*30+1e-4),cue=captionAt(cues,frame),key=cue?.id??null;
 if(key!==lastKey){
  ctx.clearRect(0,0,540,960);
  if(cue){ctx.save();ctx.textAlign='center';ctx.font='800 30px Cap, sans-serif';ctx.fillStyle='#fff';ctx.strokeStyle='rgba(0,0,0,.9)';ctx.lineWidth=4;ctx.lineJoin='round';ctx.shadowColor='#0008';ctx.shadowBlur=4;ctx.strokeText(cue.text,270,960*.82,468);ctx.fillText(cue.text,270,960*.82,468);ctx.restore();}
  lastKey=key;
 }
 // Report every sampled frame as well as cue changes. This tests worker timing
 // even while the main thread is busy. Keep message traffic under 30 Hz.
 if(frame!==paint.lastFrame||key!==paint.lastCue){postMessage({type:'paint',frame,time,wall,cue:key,anchorTime:anchor.time,anchorWall:anchor.wall,playing:anchor.playing});paint.lastFrame=frame;paint.lastCue=key;}
}
self.onmessage=async({data})=>{
 try{
  if(data.type==='init'){
   ctx=data.canvas.getContext('2d');cues=data.cues;duration=data.durationSeconds;
   const font=new FontFace('Cap',`url(${JSON.stringify(data.fontURL)})`,{weight:'800'});await font.load();self.fonts.add(font);
   paint();setInterval(paint,16);postMessage({type:'ready'});
  }else if(data.type==='clock'){anchor=data;paint();}
 }catch(error){postMessage({type:'error',message:String(error.stack||error)});}
};
