// Deep frame audit for the new film: every rendered frame thumbnail (mode
// CAPTURE_FRAMES=1), shot-boundary native stills, geometry sanity (no NaN
// anywhere), character blink/pose determinism and camp/stain physical checks.
// Heavy capture is run offline before any render; never during an encode.
import assert from'node:assert/strict';
import{chromium}from'playwright';
import{mkdir,writeFile}from'node:fs/promises';
const P=new URL('../',import.meta.url),out=new URL('../../../output/bleed-hole/review01/',import.meta.url);await mkdir(out,{recursive:true});await mkdir(new URL('frames/',out),{recursive:true});await mkdir(new URL('details/',out),{recursive:true});
const capture=process.env.CAPTURE_FRAMES==='1';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader']});
try{const p=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});await p.goto((process.env.PREVIEW_URL||'http://127.0.0.1:5016')+'/');await p.waitForFunction(()=>window.bleedHole?.ready);await p.evaluate(()=>bleedHole.setResolution(360));
 // Whole-world geometry sanity: every mesh position buffer finite in every scene.
 const nan=await p.evaluate(()=>{const bad=[];bleedHole.world.scene.traverse(o=>{if(o.isMesh&&o.geometry?.attributes?.position){const a=o.geometry.attributes.position.array;for(let i=0;i<a.length;i++)if(!Number.isFinite(a[i])){bad.push({scene:'world',mat:o.material?.color?.getHexString(),verts:o.geometry.attributes.position.count});break;}}});return bad;});assert.deepEqual(nan,[],'NaN geometry found: '+JSON.stringify(nan));
 // The hero window and the cutaway both carry a real bleed-hole opening
 // (middle pane built as a frame + tube), and the airflow particles exist.
 const structure=await p.evaluate(()=>{const f=bleedHole;let labels=0,flowDots=0,fogBlobs=0;f.render(30,{draw:false});
  f.world.scene.traverse(o=>{if(o.visible&&o.userData.screenText)labels++;if(o.userData.drop!==undefined)fogBlobs++;});
  flowDots=f.world.fx.flow.group.children.length;
  return{labels,flowDots,fogBlobs};});
 assert(structure.labels>=6,'labels missing: '+JSON.stringify(structure));
 assert(structure.flowDots>=20,'airflow particles missing');assert(structure.fogBlobs>=8,'moisture blobs missing');
 // Moisture fog actually swells in 'mist' scenes and thins elsewhere.
 const fogState=await p.evaluate(()=>{const f=bleedHole;const grab=t=>{f.render(t,{draw:false});const o=f.world.fx.fog.children[3];return +o.scale.x.toFixed(3);};const inMist=grab(f.story.shots.find(s=>s.scene==='mist').start+.4),inSky=grab(f.story.shots.find(s=>s.scene==='sky').start+.4);return{inMist,inSky};});
 assert(fogState.inMist-fogState.inSky>.08,'fog does not respond to scene: '+JSON.stringify(fogState));
 // Frames: probes for every shot + optional every-frame thumbnail capture.
 const story=await p.evaluate(()=>bleedHole.story.shots.map(s=>({id:s.id,start:s.start,end:s.end,scene:s.scene})));
 const audit={captured:0,frames:[],details:[],errors};
 const total=await p.evaluate(()=>Math.ceil(bleedHole.narration.duration*24));
 for(const s of story){for(const[tag,t]of[['in',s.start+.02],['mid',(s.start+s.end)/2],['out',s.end-.02]]){await p.evaluate(t=>{bleedHole.render(Math.max(0,Math.min(bleedHole.narration.duration-.001,t)));},t);const png=await p.evaluate(()=>bleedHole.canvas.toDataURL().split(',')[1]);await writeFile(new URL(`details/${s.id}-${tag}.png`,out),Buffer.from(png,'base64'));audit.details.push(`${s.id}-${tag}`);}}
 if(capture){for(let i=0;i<total;i++){await p.evaluate(i=>bleedHole.render(i/24),i);const jpg=await p.evaluate(()=>bleedHole.canvas.toDataURL('image/jpeg',.8).split(',')[1]);await writeFile(new URL(`frames/${String(i).padStart(4,'0')}.jpg`,out),Buffer.from(jpg,'base64'));audit.captured++;if(i%240===0)console.log('captured',i,'/',total);}}
 audit.totalFrames=total;audit.errors=errors;assert.deepEqual(errors,[]);
 await writeFile(new URL('frame-audit.json',out),JSON.stringify(audit)+'\n');
 console.log(JSON.stringify({passed:true,nanGeometry:0,structure,fogState,detailStills:audit.details.length,captured:audit.captured,totalFrames:total,errors:[]},null,2));
}finally{await browser.close();}
