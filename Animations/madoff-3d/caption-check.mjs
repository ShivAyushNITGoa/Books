// Run inside extracted toolkit: node tools/restricted-runtime.mjs projects/madoff-3d/caption-check.mjs
import assert from 'node:assert/strict';
import {withBrowser} from '../../tools/production.mjs';
import {loadProject} from '../../tools/projects.mjs';
const {dir,config}=await loadProject('projects/madoff-3d');
await withBrowser(dir,async page=>{
 const r=await page.evaluate(()=>{
  const cues=window.__madoffCaptions.cues,c=document.getElementById('out'),ctx=c.getContext('2d');
  const lineCounts=cues.map(cap=>{ctx.font=`700 ${Math.round(c.width*.043)}px sans-serif`;let n=1,line='';for(const word of cap.text.split(' ')){const next=line?line+' '+word:word;if(line&&ctx.measureText(next).width>c.width*.84){n++;line=word;}else line=next;}return n;});
  return {cues,lineCounts,mids:cues.map(c=>window.madoffCaptionAt((c.start+c.end)/2)),gap:window.madoffCaptionAt(95)};
 });
 assert.ok(r.cues.length>=40);assert.ok(Math.max(...r.lineCounts)<=2,'captions exceed two lines');
 for(let i=0;i<r.cues.length;i++){
  const c=r.cues[i];assert.ok(c.start>=0&&c.end>c.start&&c.end<=config.durationFrames/config.fps);
  assert.equal(r.mids[i],c.text);if(i)assert.ok(c.start>=r.cues[i-1].end,'overlapping captions');
 }
 assert.equal(r.gap,'');
 const v=await page.evaluate(()=>{const t=1;window.madoffCaptionsEnabled=true;const a=window.animations.capture(t);window.madoffCaptionsEnabled=false;const b=window.animations.capture(t);window.madoffCaptionsEnabled=true;const c=window.animations.capture(t);return [a===b,a===c];});
 assert.deepEqual(v,[false,true],'caption toggle / seek is not deterministic');
 console.log(JSON.stringify({captions:r.cues.length,maxLines:Math.max(...r.lineCounts),toggleAndSeek:'passed',accuracy:'ASR-derived; transcript and timing require listening review'},null,2));
});
