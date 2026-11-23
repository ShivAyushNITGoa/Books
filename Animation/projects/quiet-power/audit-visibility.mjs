// Pixel-based visibility check: compare the actual render with and without the
// protagonist, including occluders that ray tests or isolated-set checks miss.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {serve} from '../../tools/server.mjs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),req=createRequire(path.resolve(here,'../../../editing/three-demo/render.mjs'));
const pkg=req('@sparticuz/chromium').default??req('@sparticuz/chromium'),{chromium}=req('playwright-core');
process.env.LD_LIBRARY_PATH='/tmp/tv12-chromium-libs/lib:'+(process.env.LD_LIBRARY_PATH||'');
const server=await serve({port:0,entry:'/projects/quiet-power/preview.html',threeFiles:true});let browser;
try{
 browser=await chromium.launch({executablePath:await pkg.executablePath(),headless:true,args:[...pkg.args,'--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const page=await browser.newPage();await page.goto(`http://127.0.0.1:${server.port}/projects/quiet-power/preview.html`,{waitUntil:'networkidle'});await page.waitForFunction(()=>window.ready);
 const out=await page.evaluate(async()=>{
  const T=await import('/vendor/three.module.js'),p=window.quietPreview,canvas=document.createElement('canvas');canvas.width=180;canvas.height=320;
  const ctx=canvas.getContext('2d',{willReadFrequently:true}),issues=[];let count=0,min=1;
  const pixels=()=>{ctx.drawImage(p.renderer.domElement,0,0,180,320);return ctx.getImageData(0,0,180,320).data};
  // 25/29 is the exact midpoint of a plan beat whose master occupies 58%;
  // this catches a formerly hidden studio frame missed by ordinary samples.
  for(const [i,s] of p.shots.entries())if(!s.insert||s.insert==='reaction')for(const q of [.1,.5,.85,25/29,.9]){
   count++;p.paint(s.start+(s.endTime-s.start)*q);p.scene.updateMatrixWorld(true);
   const actor=p.stage[s.place].B,head=actor.userData.nodes.head,center=head.getWorldPosition(new T.Vector3()),v=center.clone().project(p.camera);
   const right=new T.Vector3().setFromMatrixColumn(p.camera.matrixWorld,0).multiplyScalar(.42),up=new T.Vector3().setFromMatrixColumn(p.camera.matrixWorld,1).multiplyScalar(.42);
   const rx=Math.abs(center.clone().add(right).project(p.camera).x-v.x)*90,ry=Math.abs(center.clone().add(up).project(p.camera).y-v.y)*160;
   const cx=(v.x+1)*90,cy=(1-v.y)*160,before=pixels();actor.visible=false;p.renderer.render(p.scene,p.camera);const after=pixels();actor.visible=true;
   let changed=0,total=0;for(let y=Math.max(0,Math.floor(cy-ry));y<Math.min(320,Math.ceil(cy+ry));y++)for(let x=Math.max(0,Math.floor(cx-rx));x<Math.min(180,Math.ceil(cx+rx));x++){
    if(((x-cx)/rx)**2+((y-cy)/ry)**2>1)continue;const k=(y*180+x)*4;total++;if(Math.abs(before[k]-after[k])+Math.abs(before[k+1]-after[k+1])+Math.abs(before[k+2]-after[k+2])>30)changed++;
   }
   const ratio=total?changed/total:0;min=Math.min(min,ratio);if(ratio<.55)issues.push({shot:i+1,q,ratio:+ratio.toFixed(2),title:s.title});
  }
  return {count,min,issues};
 });
 assert.deepEqual(out.issues,[]);console.log(`${out.count} sampled master/reaction frames: protagonist head changes at least ${(out.min*100).toFixed(0)}% of its projected central area when hidden.`);
}finally{await browser?.close();await server.close()}
