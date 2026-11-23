// Verify actual 3D shoe positions, not just the analytical gait curve.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {serve} from '../../tools/server.mjs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),req=createRequire(path.resolve(here,'../../../editing/three-demo/render.mjs'));
const pkg=req('@sparticuz/chromium').default??req('@sparticuz/chromium'),{chromium}=req('playwright-core');
process.env.LD_LIBRARY_PATH='/tmp/tv12-chromium-libs/lib:'+(process.env.LD_LIBRARY_PATH||'');
const server=await serve({port:0,entry:'/projects/quiet-power/preview.html',threeFiles:true});let browser;
try{
 browser=await chromium.launch({executablePath:await pkg.executablePath(),headless:true,args:[...pkg.args,'--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const page=await browser.newPage();await page.goto(`http://127.0.0.1:${server.port}/projects/quiet-power/preview.html`,{waitUntil:'networkidle'});await page.waitForFunction(()=>window.ready);
 const result=await page.evaluate(async()=>{
  const T=await import('/vendor/three.module.js'),{walkSpec,walkLandings}=await import('./walking3d.js'),p=window.quietPreview,issues=[];let count=0;
  for(const shot of p.shots.filter(s=>!s.angle&&walkSpec(s))){
   const spec=walkSpec(shot),landings=walkLandings(shot);
   for(let i=0;i<landings.length;i++){
    const start=i?landings[i-1].progress:spec.start,end=landings[i].progress;
    const stance=i%2===0?'rf':'lf',swing=i%2===0?'lf':'rf',positions=[];
    for(const f of [.25,.75]){
     const progress=start+(end-start)*f;p.paint(shot.beatStart+progress*(shot.beatEnd-shot.beatStart));p.scene.updateMatrixWorld(true);
     const nodes=p.stage[shot.place].B.userData.nodes;positions.push({foot:nodes[stance].getWorldPosition(new T.Vector3()).toArray(),swing:nodes[swing].getWorldPosition(new T.Vector3()).toArray()});
    }
    count++;const [a,b]=positions;
    if(Math.hypot(a.foot[0]-b.foot[0],a.foot[1]-b.foot[1],a.foot[2]-b.foot[2])>.002)issues.push({beat:shot.beatIndex+1,step:i+1,problem:'planted foot slides'});
    if(a.swing[1]<=a.foot[1]+.02||b.swing[1]<=b.foot[1]+.02)issues.push({beat:shot.beatIndex+1,step:i+1,problem:'swing foot does not lift'});
   }
  }
  return {issues,count};
 });
 assert.deepEqual(result.issues,[]);console.log(`${result.count} 3D footfalls: planted shoe remains stable while opposite shoe lifts.`);
}finally{await browser?.close();await server.close()}
