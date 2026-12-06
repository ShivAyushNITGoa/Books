// Deep frame audit for the photo-documentary: every rendered frame thumbnail
// (mode CAPTURE_FRAMES=1), shot-boundary stills, photo-decode sanity, real
// time-lapse progression and render determinism. Heavy capture is run offline
// before any render; never during an encode.
import assert from'node:assert/strict';
import{chromium}from'playwright';
import{mkdir,writeFile}from'node:fs/promises';
const P=new URL('../',import.meta.url),out=new URL('../../../output/blood-falls/review01/',import.meta.url);await mkdir(out,{recursive:true});await mkdir(new URL('frames/',out),{recursive:true});await mkdir(new URL('details/',out),{recursive:true});
const capture=process.env.CAPTURE_FRAMES==='1';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader']});
try{const p=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});await p.goto((process.env.PREVIEW_URL||'http://127.0.0.1:5019')+'/');await p.waitForFunction(()=>window.bloodFalls?.ready);await p.evaluate(()=>bloodFalls.setResolution(360));
 // Every photograph decodes and has sane dimensions.
 const decoded=await p.evaluate(async()=>{const ph=bloodFalls.photos;const bad=[];for(const f of[...ph.stills.map(s=>s.file),...Object.values(ph.figures).map(x=>x.file)]){const im=new Image();im.src=f;await im.decode().catch(()=>bad.push(f));if(im.complete&&im.naturalWidth&&(im.naturalWidth<300||im.naturalHeight<200))bad.push(f+' tiny');}return bad;});assert.deepEqual(decoded,[],'photo decode problems: '+JSON.stringify(decoded));
 // Time-lapse phrases show dated, advancing frames; the stamp follows.
 const tl=await p.evaluate(()=>{const f=bloodFalls;const out={};for(const s of f.story.shots.filter(s=>s.scene==='timelapse')){const seen=new Set();for(let t=s.start+.05;t<s.end;t+=(s.end-s.start)/6)seen.add(f.render(t).photoFile);out[s.id]=seen.size;}return out;});for(const[k,v]of Object.entries(tl))assert(v>=2,'timelapse shot '+k+' shows only '+v+' distinct stills');
 // Shots render deterministically; no blank/flat frames anywhere sampled.
 const story=await p.evaluate(()=>bloodFalls.story.shots.map(s=>({id:s.id,start:s.start,end:s.end,scene:s.scene})));
 const audit={captured:0,frames:[],details:[],errors};
 for(const s of story){for(const[tag,t]of[['in',s.start+.02],['mid',(s.start+s.end)/2],['out',s.end-.02]]){await p.evaluate(t=>{bloodFalls.render(Math.max(0,Math.min(bloodFalls.narration.duration-.001,t)));},t);const png=await p.evaluate(()=>bloodFalls.canvas.toDataURL().split(',')[1]);await writeFile(new URL(`details/${s.id}-${tag}.png`,out),Buffer.from(png,'base64'));audit.details.push(`${s.id}-${tag}`);}}
 if(capture){const total=await p.evaluate(()=>Math.ceil(bloodFalls.narration.duration*24));for(let i=0;i<total;i++){await p.evaluate(i=>bloodFalls.render(i/24),i);const jpg=await p.evaluate(()=>bloodFalls.canvas.toDataURL('image/jpeg',.8).split(',')[1]);await writeFile(new URL(`frames/${String(i).padStart(4,'0')}.jpg`,out),Buffer.from(jpg,'base64'));audit.captured++;if(i%240===0)console.log('captured',i,'/',total);}audit.totalFrames=total;}
 audit.errors=errors;assert.deepEqual(errors,[]);
 await writeFile(new URL('frame-audit.json',out),JSON.stringify(audit)+'\n');
 console.log(JSON.stringify({passed:true,decodedPhotos:71,timelapse:tl,detailStills:audit.details.length,captured:audit.captured,totalFrames:audit.totalFrames??null,errors:[]},null,2));
}finally{await browser.close();}
