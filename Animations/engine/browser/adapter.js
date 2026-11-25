// Shared capture/inspection contract around the studio renderer, including dimensional actors.
import {captionsFromWords} from 'engine/captions.js';
export async function installAdapter(config){
 await document.fonts.ready;
 if(!window.ready||typeof window.draw!=='function'||!window.__shots?.length)throw Error('Runtime not ready');
 const duration=config.durationFrames/config.fps;
 if(config.words){const response=await fetch('./'+config.words);if(!response.ok)throw Error('Missing word timings');const words=await response.json();window.__setCaptions(captionsFromWords(words));}
 if(Math.abs(window.__shots[0].start)>1e-6||Math.abs(window.__shots.at(-1).end-duration)>1e-6)throw Error('Runtime shot coverage differs from project');
 const runtime=window.__shots;
 if(runtime.length!==config.shots.length||runtime.some((s,i)=>Math.abs(s.start*config.fps-config.shots[i].startFrame)>1e-5||Math.abs(s.end*config.fps-config.shots[i].endFrame)>1e-5))throw Error('Runtime shot boundaries differ from manifest');
 const canvas=document.getElementById('out');
 if(canvas.width!==config.width||canvas.height!==config.height)throw Error('Runtime size differs from project');
 function draw(t,samples=1){if(!Number.isFinite(t)||t<0||t>=duration)throw Error('Time outside project');window.draw(t,samples);}
 function inspect(frame){
  if(!Number.isSafeInteger(frame)||frame<0||frame>=config.durationFrames)throw Error('Invalid inspection frame');
  const t=frame/config.fps;draw(t,1);
  const shot=runtime.find(s=>t>=s.start&&t<s.end),failures=[],warnings=[];let checks=0;
  shot.stage.scene.updateMatrixWorld(true);shot.stage.camera.updateMatrixWorld(true);
  shot.stage.scene.traverse(o=>{checks++;if(!o.matrixWorld.elements.every(Number.isFinite))failures.push('nonfinite transform '+o.name);});
  const marks=Object.entries(shot.marks||{}).filter(([,m])=>!m.when||(t>=m.when[0]&&t<=m.when[1]));
  if(!marks.length&&!config.shots[runtime.indexOf(shot)].allowNoMarks)failures.push('No active subject marks');
  const camera=shot.stage.camera;checks++;
  if(![...camera.position.toArray(),camera.fov,...camera.quaternion.toArray()].every(Number.isFinite))failures.push('Nonfinite camera');
  for(const r of window.check(t,t,1/config.fps)){checks++;if(r.level==='fail')failures.push(r.rule+': '+r.msg);else if(r.level==='warn')warnings.push((r.rule||r.mark||'scene')+': '+r.msg);}
  return {frame,checks,marks:marks.length,failures,warnings};
 }
 window.animations={version:1,style:config.style,duration,draw,inspect,capture(t,samples=1){draw(t,samples);return window.grab(.94);},cues(){return window.__cues();},snapshot(frame){draw(frame/config.fps,1);const out=[];for(const shot of runtime)shot.stage.scene.traverse(o=>{if(o.name.startsWith('actor:'))out.push([o.name,...o.position.toArray(),...o.quaternion.toArray()]);});return out;}};
 draw(0,1);window.animationsReady=true;
}
