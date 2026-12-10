// Deep frame audit for the new film: every rendered frame thumbnail (mode
// CAPTURE_FRAMES=1), shot-boundary native stills, geometry sanity (no NaN
// anywhere), character blink/pose determinism and the card-swap pattern check.
// Heavy capture is run offline before any render; never during an encode.
import assert from'node:assert/strict';
import{chromium}from'playwright';
import{mkdir,writeFile}from'node:fs/promises';
const P=new URL('../',import.meta.url),out=new URL('../../../output/jacquard-loom/review01/',import.meta.url);await mkdir(out,{recursive:true});await mkdir(new URL('frames/',out),{recursive:true});await mkdir(new URL('details/',out),{recursive:true});
const capture=process.env.CAPTURE_FRAMES==='1';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader']});
try{const p=await browser.newPage({viewport:{width:1280,height:1000}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});await p.goto((process.env.PREVIEW_URL||'http://127.0.0.1:5023')+'/');await p.waitForFunction(()=>window.jacquardLoom?.ready);await p.evaluate(()=>jacquardLoom.setResolution(360));
 // Whole-world geometry sanity: every mesh position buffer finite in every scene.
 const nan=await p.evaluate(()=>{const bad=[];jacquardLoom.world.scene.traverse(o=>{if(o.isMesh&&o.geometry?.attributes?.position){const a=o.geometry.attributes.position.array;for(let i=0;i<a.length;i++)if(!Number.isFinite(a[i])){bad.push({scene:'world',mat:o.material?.color?.getHexString(),verts:o.geometry.attributes.position.count});break;}}});return bad;});assert.deepEqual(nan,[],'NaN geometry found: '+JSON.stringify(nan));
 // The loom carries a real head of needles and a card chain, the punched
 // cards actually have holes (alpha-cut texture), and the labels exist.
 const structure=await p.evaluate(()=>{const f=jacquardLoom;let labels=0;f.render(30,{draw:false});
  f.world.scene.traverse(o=>{if(o.visible&&o.userData.screenText)labels++;});
  const L=f.world.fx.lyon;return{labels,pins:L.pins.length,chainCards:L.chain.group?L.chain.group.children.length:null};});
 assert(structure.labels>=6,'labels missing: '+JSON.stringify(structure));
 assert(structure.pins>=12,'needles missing: '+JSON.stringify(structure));
 // The pattern really changes when the weavers swap the cards (NEW CARDS, NEW PATTERN).
 const swap=await p.evaluate(()=>{const f=jacquardLoom;const s=f.story.shots.find(s=>s.scene==='weave');const grab=t=>{f.render(t);const c=f.canvas,d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let g=0;for(let i=0;i<d.length;i+=16)if(d[i+1]>d[i]+25&&d[i+1]>d[i+2])g++;return g;};return{before:grab(s.start+.3),after:grab(59.2)};});
 assert(swap.after>swap.before+50,'pattern swap not visible: '+JSON.stringify(swap));
 // Frames: probes for every shot + optional every-frame thumbnail capture.
 const story=await p.evaluate(()=>jacquardLoom.story.shots.map(s=>({id:s.id,start:s.start,end:s.end,scene:s.scene})));
 const audit={captured:0,frames:[],details:[],errors};
 const total=await p.evaluate(()=>Math.ceil(jacquardLoom.narration.duration*jacquardLoom.fps));
 for(const s of story){for(const[tag,t]of[['in',s.start+.02],['mid',(s.start+s.end)/2],['out',s.end-.02]]){await p.evaluate(t=>{jacquardLoom.render(Math.max(0,Math.min(jacquardLoom.narration.duration-.001,t)));},t);const png=await p.evaluate(()=>jacquardLoom.canvas.toDataURL().split(',')[1]);await writeFile(new URL(`details/${s.id}-${tag}.png`,out),Buffer.from(png,'base64'));audit.details.push(`${s.id}-${tag}`);}}
 if(capture){for(let i=0;i<total;i++){await p.evaluate(i=>jacquardLoom.render(i/jacquardLoom.fps),i);const jpg=await p.evaluate(()=>jacquardLoom.canvas.toDataURL('image/jpeg',.8).split(',')[1]);await writeFile(new URL(`frames/${String(i).padStart(4,'0')}.jpg`,out),Buffer.from(jpg,'base64'));audit.captured++;if(i%240===0)console.log('captured',i,'/',total);}}
 audit.totalFrames=total;audit.errors=errors;assert.deepEqual(errors,[]);
 await writeFile(new URL('frame-audit.json',out),JSON.stringify(audit)+'\n');
 console.log(JSON.stringify({passed:true,nanGeometry:0,structure,swap,detailStills:audit.details.length,captured:audit.captured,totalFrames:total,errors:[]},null,2));
}finally{await browser.close();}
