// An independent worker paints the LIVE caption overlay, so WebGL stalls cannot
// hold old words on screen. Offline captures use the same cue JSON on the canvas.
export async function createLiveCaptions({picture,media,cues,durationSeconds}){
 if(!HTMLCanvasElement.prototype.transferControlToOffscreen||!globalThis.Worker)return null;
 const overlay=document.createElement('canvas');overlay.className='live-captions';overlay.width=540;overlay.height=960;overlay.setAttribute('aria-hidden','true');
 Object.assign(overlay.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none'});
 const worker=new Worker(new URL('./caption-worker.js',import.meta.url),{type:'module'});
 let latest={frame:0,cue:null},events=[];
 try{
  const ready=new Promise((resolve,reject)=>{
   worker.onerror=event=>reject(Error(event.message));
   worker.onmessage=({data})=>{if(data.type==='ready')resolve();else if(data.type==='error')reject(Error(data.message));else if(data.type==='paint'){latest=data;events.push(data);if(events.length>8000)events.shift();}};
  });
  const canvas=overlay.transferControlToOffscreen();
  worker.postMessage({type:'init',canvas,cues,durationSeconds,fontURL:new URL('/node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff2',location.href).href},[canvas]);
  await ready;
 }catch(error){worker.terminate();console.warn('Independent captions unavailable; using audio-clock canvas fallback:',error.message);return null;}
 picture.append(overlay);
 function sync(){
  worker.postMessage({type:'clock',time:media.currentTime,wall:performance.timeOrigin+performance.now(),playing:!media.paused&&!media.ended&&!media.seeking&&media.readyState>=3});
 }
 for(const name of ['play','playing','pause','waiting','seeking','seeked','ended','ratechange'])media.addEventListener(name,sync);
 sync();
 return{sync,element:overlay,inspect(){return latest.cue?[latest.cue]:[];},status(){return{latest,events:[...events]};},destroy(){for(const name of ['play','playing','pause','waiting','seeking','seeked','ended','ratechange'])media.removeEventListener(name,sync);worker.terminate();overlay.remove();}};
}
