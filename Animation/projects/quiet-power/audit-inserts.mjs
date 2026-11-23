// Targets and bounds for story cutaways, separately from actor-head framing.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {serve} from '../../tools/server.mjs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),req=createRequire(path.resolve(here,'../../../editing/three-demo/render.mjs'));
const pkg=req('@sparticuz/chromium').default??req('@sparticuz/chromium'),{chromium}=req('playwright-core');
process.env.LD_LIBRARY_PATH='/tmp/tv12-chromium-libs/lib:'+(process.env.LD_LIBRARY_PATH||'');
const server=await serve({port:0,entry:'/projects/quiet-power/preview.html',threeFiles:true});let browser;
try{browser=await chromium.launch({executablePath:await pkg.executablePath(),headless:true,args:[...pkg.args,'--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const page=await browser.newPage();await page.goto(`http://127.0.0.1:${server.port}/projects/quiet-power/preview.html`,{waitUntil:'networkidle'});await page.waitForFunction(()=>window.ready);
 const result=await page.evaluate(async()=>{
  const T=await import('/vendor/three.module.js'),{cameraPose}=await import('./cinematography.js'),p=window.quietPreview,errors=[];let count=0;
  function check(point,shot,q,label,margin=.98){const v=point.clone().project(p.camera);if(v.z<=-1||v.z>=1||Math.abs(v.x)>margin||Math.abs(v.y)>margin)errors.push({shot:shot.beatIndex*2+2,q,label,x:+v.x.toFixed(2),y:+v.y.toFixed(2),z:+v.z.toFixed(2)})}
  for(const shot of p.shots.filter(s=>s.insert&&s.insert!=='reaction'))for(const q of [.1,.5,.9]){
   count++;p.paint(shot.start+(shot.endTime-shot.start)*q);p.scene.updateMatrixWorld(true);const stage=p.stage[shot.place];
   if(shot.insert==='papers'){
    const n=stage.notes;if(!n){errors.push({shot:shot.beatIndex*2+2,q,label:'missing notes'});continue}
    if(n.userData.diagram.visible){const d=n.userData.diagram;for(const x of [-.71,.71])for(const z of [-.38,.38])check(d.localToWorld(new T.Vector3(x,.04,z)),shot,q,'diagram edge')}
    else for(const card of n.userData.cards.filter(c=>c.visible))for(const x of [-.215,.215])for(const z of [-.295,.295])check(card.localToWorld(new T.Vector3(x,.04,z)),shot,q,'note edge');
   }else if(shot.insert==='homePhone'){
    const phone=stage.homePhone;if(!phone?.visible){errors.push({shot:shot.beatIndex*2+2,q,label:'sofa phone absent'});continue}
    for(const x of [-.145,.145])for(const y of [-.245,.245])check(phone.localToWorld(new T.Vector3(x,y,.05)),shot,q,'sofa phone edge');
    const phoneBox=new T.Box3().setFromObject(phone),seat=p.scene.userData.obstacles.home.find(o=>o.userData.collision==='sofa seat');
    const seatBox=new T.Box3().setFromObject(seat);if(Math.abs(phoneBox.min.y-seatBox.max.y)>.005)errors.push({shot:shot.beatIndex*2+2,q,label:'phone not on sofa'});
    const target=phone.localToWorld(new T.Vector3(0,0,.05)),distance=target.distanceTo(p.camera.position);
    const ray=new T.Raycaster(p.camera.position,target.clone().sub(p.camera.position).normalize(),.1,distance-.08);
    const blocked=ray.intersectObject(p.scene.userData.sets.home,true).find(h=>h.object.isMesh&&h.object.visible);if(blocked)errors.push({shot:shot.beatIndex*2+2,q,label:'sofa phone blocked'});
   }else if(shot.insert==='phone'){
    const phone=stage.B.userData.nodes.device;if(!phone.visible){errors.push({shot:shot.beatIndex*2+2,q,label:'phone absent'});continue}
    for(const x of [-.145,.145])for(const y of [-.245,.245])check(phone.localToWorld(new T.Vector3(x,y,.05)),shot,q,'phone edge');
   }else if(shot.insert==='steps'){
    for(const foot of [stage.B.userData.nodes.lf,stage.B.userData.nodes.rf])check(foot.getWorldPosition(new T.Vector3()),shot,q,'foot');
   }else{
    // Photograph a real set object: the nearest set mesh must be close to the
    // target, rather than a wall or other foreground object hiding it.
    const target=new T.Vector3();
    const pose=cameraPose(shot,shot.start+(shot.endTime-shot.start)*q);
    target.set(...pose.target);check(target,shot,q,'set detail');
    const distance=target.distanceTo(p.camera.position),ray=new T.Raycaster(p.camera.position,target.clone().sub(p.camera.position).normalize(),.1,distance+.2);
    const hit=ray.intersectObject(p.scene.userData.sets[shot.place],true).find(h=>h.object.isMesh&&h.object.visible);
    if(!hit||hit.distance<distance-.7)errors.push({shot:shot.beatIndex*2+2,q,label:'set detail blocked',distance:hit?.distance,target:distance});
   }
  }return {count,errors};
 });
 assert.deepEqual(result.errors,[]);console.log(`${result.count} insert samples: notes, phone, feet and set details framed without foreground obstruction.`);
}finally{await browser?.close();await server.close()}
