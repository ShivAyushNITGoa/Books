// Deep frame audit for the new film: every rendered frame thumbnail (mode
// CAPTURE_FRAMES=1), shot-boundary native stills, geometry sanity (no NaN
// anywhere), character blink/pose determinism and camp/stain physical checks.
// Heavy capture is run offline before any render; never during an encode.
import assert from'node:assert/strict';
import{chromium}from'playwright';
import{mkdir,writeFile}from'node:fs/promises';
const P=new URL('../',import.meta.url),out=new URL('../../../output/blood-falls/review01/',import.meta.url);await mkdir(out,{recursive:true});await mkdir(new URL('frames/',out),{recursive:true});await mkdir(new URL('details/',out),{recursive:true});
const capture=process.env.CAPTURE_FRAMES==='1';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader']});
try{const p=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});await p.goto((process.env.PREVIEW_URL||'http://127.0.0.1:5016')+'/');await p.waitForFunction(()=>window.bloodFalls?.ready);await p.evaluate(()=>bloodFalls.setResolution(360));
 // Whole-world geometry sanity: every mesh position buffer finite in every scene.
 const nan=await p.evaluate(()=>{const bad=[];bloodFalls.world.scene.traverse(o=>{if(o.isMesh&&o.geometry?.attributes?.position){const a=o.geometry.attributes.position.array;for(let i=0;i<a.length;i++)if(!Number.isFinite(a[i])){bad.push({scene:'world',mat:o.material?.color?.getHexString(),verts:o.geometry.attributes.position.count});break;}}});return bad;});assert.deepEqual(nan,[],'NaN geometry found: '+JSON.stringify(nan));
 // Characters: blink cycle actually closes eyes; poses move arms; walking bends knees.
 // Blink verified through a dedicated probe: build one character, sample lids.
 const blink=await p.evaluate(async()=>{const{character}=await import('/projects/blood-falls/world/characters.js?audit=1');const T=await import('/engine/vendor/three.module.js');const scene=new T.Scene();const c=character(scene,{phase:0});const min=Math.min();let mostOpen=0,mostClosed=1;for(let t=0;t<3.4;t+=.02){c.update(t);const s=c.eyes[0].scale.y;mostOpen=Math.max(mostOpen,s);mostClosed=Math.min(mostClosed,s);}let poseA,poseB;c.update(1,{pose:'hold'});poseA=c.arms[1].rotation.x;c.update(1,{pose:'up'});poseB=c.arms[1].rotation.x;let knee=0;{const walker=character(scene,{walk:true,phase:0});for(let t=0;t<1;t+=.05){walker.update(t);knee=Math.max(knee,walker.knees[0].rotation.x);}}c.update(.5);const q=c.root.matrixWorld.clone();c.update(.5);return{mostOpen,mostClosed,poseDelta:Math.abs(poseB-poseA),kneeBend:knee,deterministic:q.equals(c.root.matrixWorld)};});
 assert(blink.mostOpen>.98&&blink.mostClosed<.3,'blink never closes eyes '+JSON.stringify(blink));assert(blink.poseDelta>.5,'poses do not move arms');assert(blink.kneeBend>.2,'walking does not bend knees');assert(blink.deterministic,'character update not deterministic');
 // The camp crew stands ON the lake ice (roots at y=0) and the stain is built.
 const grounded=await p.evaluate(()=>{const f=bloodFalls;const fx=f.world.fx;f.render(5,{draw:false});const crewY=['mara','kai','walker'].map(k=>Math.abs(fx.crew[k].root.position.y));return{crewY,stainChildren:fx.stain.children.length,drops:fx.drops.children.length,microbes:fx.microbes.children.length,grounded:crewY.every(y=>y<.01)&&fx.stain.children.length>=6&&fx.drops.children.length>=6};});
 assert(grounded.grounded,'camp crew not grounded on the ice / stain missing: '+JSON.stringify(grounded));
 // Frames: probes for every shot + optional every-frame thumbnail capture.
 const story=await p.evaluate(()=>bloodFalls.story.shots.map(s=>({id:s.id,start:s.start,end:s.end,scene:s.scene})));
 const audit={captured:0,frames:[],details:[],errors};
 const total=await p.evaluate(()=>Math.ceil(bloodFalls.narration.duration*24));
 for(const s of story){for(const[tag,t]of[['in',s.start+.02],['mid',(s.start+s.end)/2],['out',s.end-.02]]){await p.evaluate(t=>{bloodFalls.render(Math.max(0,Math.min(bloodFalls.narration.duration-.001,t)));},t);const png=await p.evaluate(()=>bloodFalls.canvas.toDataURL().split(',')[1]);await writeFile(new URL(`details/${s.id}-${tag}.png`,out),Buffer.from(png,'base64'));audit.details.push(`${s.id}-${tag}`);}}
 if(capture){for(let i=0;i<total;i++){await p.evaluate(i=>bloodFalls.render(i/24),i);const jpg=await p.evaluate(()=>bloodFalls.canvas.toDataURL('image/jpeg',.8).split(',')[1]);await writeFile(new URL(`frames/${String(i).padStart(4,'0')}.jpg`,out),Buffer.from(jpg,'base64'));audit.captured++;if(i%240===0)console.log('captured',i,'/',total);}}
 audit.totalFrames=total;audit.errors=errors;assert.deepEqual(errors,[]);
 await writeFile(new URL('frame-audit.json',out),JSON.stringify(audit)+'\n');
 console.log(JSON.stringify({passed:true,nanGeometry:0,blink,grounded,detailStills:audit.details.length,captured:audit.captured,totalFrames:total,errors:[]},null,2));
}finally{await browser.close();}
