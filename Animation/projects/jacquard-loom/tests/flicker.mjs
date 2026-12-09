// Temporal glitch scan (house R10 method): renders 24 fps frames inside time
// windows, 72x128 thumbnails of 360 px frames with the caption band masked, and reports
//  * flicker: A-B-A (a frame differs from both neighbours, neighbours match)
//  * pops: a large frame diff while the camera eye and aim are still.
// Windows default to every camera flight (+-0.4 s) and every shot boundary
// inside a location (+-2 frames). T0/T1 env restrict the scan to one window.
// Run: PREVIEW_URL=http://127.0.0.1:5023 node tests/flicker.mjs
import assert from'node:assert/strict';
import{chromium}from'playwright';
import{readFile,writeFile,mkdir}from'node:fs/promises';
const P=new URL('../',import.meta.url),out=new URL('../../../output/jacquard-loom/review01/',import.meta.url);await mkdir(out,{recursive:true});
const cues=JSON.parse(await readFile(new URL('sfx-cues.json',P))),story=JSON.parse(await readFile(new URL('storyboard.json',P)));
let win=[];if(process.env.T0)win=[[+process.env.T0,+process.env.T1]];else{win=cues.flights.map(f=>[f.t0-.4,f.t1+.4]);for(const s of story.shots.slice(1))win.push([s.start-2/24,s.start+2/24]);}
const frames=[...new Set(win.flatMap(([a,b])=>{const o=[];for(let i=Math.max(0,Math.floor(a*24));i<=Math.ceil(b*24);i++)o.push(i);return o;}))].sort((a,b)=>a-b);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader']});
try{const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto((process.env.PREVIEW_URL||'http://127.0.0.1:5023')+'/projects/jacquard-loom/index.html');
 await p.waitForFunction(()=>window.jacquardLoom&&!document.querySelector('#play').disabled,null,{timeout:150000});await p.evaluate(()=>jacquardLoom.setResolution(360));
 const res=await p.evaluate(fr=>{const f=jacquardLoom,c=document.createElement('canvas');c.width=72;c.height=128;const x=c.getContext('2d',{willReadFrequently:true});const th={},pose={};
  for(const i of fr){const m=f.render(i/24);x.drawImage(f.canvas,0,0,72,128);const d=x.getImageData(0,0,72,96).data,g=new Float32Array(72*96);for(let k=0;k<g.length;k++)g[k]=(d[4*k]+d[4*k+1]+d[4*k+2])/3;th[i]=g;pose[i]=[...m.eye,...m.aim];}
  const diff=(a,b)=>{let s=0;for(let k=0;k<a.length;k++)s+=Math.abs(a[k]-b[k]);return s/a.length;},mv=(a,b)=>Math.hypot(...a.map((v,k)=>v-b[k]));
  const flicker=[],pops=[];for(const i of fr){if(th[i-1]&&th[i+1]){const ab=diff(th[i-1],th[i]),bc=diff(th[i],th[i+1]),ac=diff(th[i-1],th[i+1]);if(ab>6&&bc>6&&ac<Math.min(ab,bc)*.35)flicker.push({t:+(i/24).toFixed(3),ab:+ab.toFixed(1),ac:+ac.toFixed(1)});}
   if(th[i-1]){const d=diff(th[i-1],th[i]),m=mv(pose[i-1],pose[i]);if(d>9&&m<.01)pops.push({t:+(i/24).toFixed(3),diff:+d.toFixed(1)});}}
  return{flicker,pops};},frames);
 const report={frames:frames.length,windows:win.length,...res,errors};await writeFile(new URL('flicker.json',out),JSON.stringify(report,null,1)+'\n');
 console.log(JSON.stringify(report));assert.deepEqual(errors,[]);
}finally{await browser.close();}
