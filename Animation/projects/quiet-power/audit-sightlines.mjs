// Screen-space checks for distractions and cropped secondary faces, plus a
// central ray against set meshes. This is sampled, not a full occlusion proof.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {serve} from '../../tools/server.mjs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),req=createRequire(path.resolve(here,'../../../editing/three-demo/render.mjs'));
const pkg=req('@sparticuz/chromium').default??req('@sparticuz/chromium'),{chromium}=req('playwright-core');
process.env.LD_LIBRARY_PATH='/tmp/tv12-chromium-libs/lib:'+(process.env.LD_LIBRARY_PATH||'');
const server=await serve({port:0,entry:'/projects/quiet-power/preview.html',threeFiles:true});let browser;
try{browser=await chromium.launch({executablePath:await pkg.executablePath(),headless:true,args:[...pkg.args,'--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const page=await browser.newPage();await page.goto(`http://127.0.0.1:${server.port}/projects/quiet-power/preview.html`,{waitUntil:'networkidle'});await page.waitForFunction(()=>window.ready);
 const issues=await page.evaluate(async()=>{
  const THREE=await import('/vendor/three.module.js'),p=window.quietPreview,issues=[];
  function bounds(o){const b=new THREE.Box3().setFromObject(o),lo=new THREE.Vector2(Infinity,Infinity),hi=new THREE.Vector2(-Infinity,-Infinity);for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){let v=new THREE.Vector3(x,y,z).project(p.camera);lo.min(new THREE.Vector2(v.x,v.y));hi.max(new THREE.Vector2(v.x,v.y))}return {lo,hi}}
  const overlap=(a,b,pad=0)=>a.lo.x<b.hi.x+pad&&a.hi.x>b.lo.x-pad&&a.lo.y<b.hi.y+pad&&a.hi.y>b.lo.y-pad;
  for(const [i,shot] of p.shots.entries())for(const q of [.1,.5,.9]){
   p.paint(shot.start+(shot.endTime-shot.start)*q);p.scene.updateMatrixWorld(true);const st=p.stage[shot.place],set=p.scene.userData.sets[shot.place];
   const lamps=[],clocks=[];set.traverse(o=>{if(o.userData.visualGuard==='pendant')lamps.push(o);if(o.userData.visualGuard==='clock')clocks.push(o)});
   const names=(!shot.insert||shot.insert==='reaction')?['A','B','C'].filter(w=>st[w].visible):[];
   // Camera-plane radius of the head, not the projected corners of its world
   // AABB (those corners lie outside the sphere and exaggerate overlap).
   const heads=names.map(w=>{const center=st[w].userData.nodes.head.getWorldPosition(new THREE.Vector3()),v=center.clone().project(p.camera);
    const right=new THREE.Vector3().setFromMatrixColumn(p.camera.matrixWorld,0).multiplyScalar(.60),up=new THREE.Vector3().setFromMatrixColumn(p.camera.matrixWorld,1).multiplyScalar(.60);
    const rx=Math.abs(center.clone().add(right).project(p.camera).x-v.x),ry=Math.abs(center.clone().add(up).project(p.camera).y-v.y);return {lo:new THREE.Vector2(v.x-rx,v.y-ry),hi:new THREE.Vector2(v.x+rx,v.y+ry)}});
   for(let j=0;j<names.length;j++){
    const b=heads[j],who=names[j];if(b.lo.x<-.995||b.hi.x>.995||b.lo.y<-.995||b.hi.y>.995)issues.push({shot:i+1,q,who,reason:'cropped head'});
    for(let k=j+1;k<names.length;k++)if(overlap(b,heads[k]))issues.push({shot:i+1,q,who,reason:`overlaps ${names[k]} head`});
    if(lamps.some(l=>{const v=l.children[1].getWorldPosition(new THREE.Vector3()).project(p.camera);return v.z<1&&v.z>-1&&overlap(b,bounds(l.children[1]),.03)}))issues.push({shot:i+1,q,who,reason:'pendant tangent'});
    if(clocks.some(c=>overlap(b,bounds(c),.03)))issues.push({shot:i+1,q,who,reason:'clock tangent'});
    const center=st[who].userData.nodes.head.getWorldPosition(new THREE.Vector3()),ray=new THREE.Raycaster(p.camera.position,center.clone().sub(p.camera.position).normalize(),.1,p.camera.position.distanceTo(center)-.56);
    const hits=ray.intersectObject(set,true).filter(h=>h.object.isMesh&&h.object.visible);if(hits.length)issues.push({shot:i+1,q,who,reason:'set blocks head center'});
   }
   for(const bubble of st.bubbles)if(bubble.visible){const b=bounds(bubble);if(b.lo.x<-.97||b.hi.x>.97||b.lo.y<-.97||b.hi.y>.97||heads.some(h=>overlap(b,h,.03)))issues.push({shot:i+1,q,reason:'bubble crop/face overlap'})}
  }return issues;
 });
 assert.deepEqual(issues,[]);console.log('156 default-camera samples: master/reaction heads in frame and clear of other heads, pendants, clocks, set sightlines and speech panels.');
}finally{await browser?.close();await server.close()}
