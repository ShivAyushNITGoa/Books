// Sample visible articulated limbs and body against tagged furniture boxes.
// This catches modeled-furniture intersections, not every possible visual error.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {serve} from '../../tools/server.mjs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),req=createRequire(path.resolve(here,'../../../editing/three-demo/render.mjs'));
const pkg=req('@sparticuz/chromium').default??req('@sparticuz/chromium'),{chromium}=req('playwright-core');
process.env.LD_LIBRARY_PATH='/tmp/tv12-chromium-libs/lib:'+(process.env.LD_LIBRARY_PATH||'');
const server=await serve({port:0,entry:'/projects/quiet-power/preview.html',threeFiles:true});let browser;
try{
 browser=await chromium.launch({executablePath:await pkg.executablePath(),headless:true,args:[...pkg.args,'--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const page=await browser.newPage();await page.goto(`http://127.0.0.1:${server.port}/projects/quiet-power/preview.html`,{waitUntil:'networkidle'});await page.waitForFunction(()=>window.ready);
 const collisions=await page.evaluate(async()=>{
  const THREE=await import('/vendor/three.module.js'),p=window.quietPreview,issues=[];
  const segs=[['lhip','lk',.06],['lk','lfoot',.055],['rhip','rk',.06],['rk','rfoot',.055],['ls','le',.05],['le','l',.05],['rs','re',.05],['re','r',.05]];
  function segmentHits(a,b,box,r){const bounds=box.clone().expandByScalar(r),delta=b.clone().sub(a);let t0=0,t1=1;for(const axis of ['x','y','z']){if(Math.abs(delta[axis])<1e-8){if(a[axis]<bounds.min[axis]||a[axis]>bounds.max[axis])return false}else{let near=(bounds.min[axis]-a[axis])/delta[axis],far=(bounds.max[axis]-a[axis])/delta[axis];if(near>far)[near,far]=[far,near];t0=Math.max(t0,near);t1=Math.min(t1,far);if(t0>t1)return false}}return true}
  for(const [index,shot] of p.shots.entries())for(const q of [.02,.14,.26,.38,.50,.62,.74,.86,.98]){
   const time=shot.start+(shot.endTime-shot.start)*q;p.paint(time);p.scene.updateMatrixWorld(true);
   const obstacles=p.scene.userData.obstacles[shot.place].map(mesh=>({label:mesh.userData.collision,box:new THREE.Box3().setFromObject(mesh)}));
   const s=p.stage[shot.place];
   if(s.notes?.visible){const n=s.notes;const props=n.userData.diagram.visible?[n.userData.diagram]:n.userData.cards.filter(card=>card.visible);for(const item of props)obstacles.push({label:'story notes',box:new THREE.Box3().setFromObject(item)})}
   for(const who of ['A','B','C']){const actor=s[who];if(!actor.visible)continue;
    const data=actor.userData.pose,pts=data.points,world=name=>actor.localToWorld(new THREE.Vector3(...pts[name]));
    const parts=segs.map(([a,b,r])=>({part:`${a}-${b}`,a:world(a),b:world(b),r}));
    for(const name of ['l','r'])parts.push({part:`${name} hand`,a:world(name),b:world(name),r:.09});

    const boxes=['body','head','pelvis','lf','rf','cuffL','cuffR','sleeveL','sleeveR'].map(name=>({name,box:new THREE.Box3().setFromObject(actor.userData.nodes[name])}));
    for(const foot of boxes.filter(b=>b.name==='lf'||b.name==='rf'))if(foot.box.min.y<-.002)issues.push({shot:index+1,q,who,part:foot.name,object:'floor penetration'});
    if(data.sit){const pelvis=boxes.find(b=>b.name==='pelvis').box;const pos=actor.getWorldPosition(new THREE.Vector3());
     const seats=obstacles.filter(o=>['chair seat','sofa seat'].includes(o.label)&&pos.x>=o.box.min.x&&pos.x<=o.box.max.x&&pos.z>=o.box.min.z&&pos.z<=o.box.max.z);
     if(!seats.some(o=>pelvis.min.y>=o.box.max.y-.002&&pelvis.min.y-o.box.max.y<.035))issues.push({shot:index+1,q,who,part:'pelvis',object:'no supporting seat'});
    }
    if(actor.userData.nodes.device.visible&&new THREE.Box3().setFromObject(actor.userData.nodes.device).intersectsBox(boxes.find(b=>b.name==='body').box))issues.push({shot:index+1,q,who,part:'phone',object:'own torso'});
    for(const obstacle of obstacles){
     for(const limb of parts)if(segmentHits(limb.a,limb.b,obstacle.box,limb.r))issues.push({shot:index+1,q,who,part:limb.part,object:obstacle.label});
     for(const body of boxes)if(body.box.intersectsBox(obstacle.box))issues.push({shot:index+1,q,who,part:body.name,object:obstacle.label});
     if(actor.userData.nodes.device.visible&&new THREE.Box3().setFromObject(actor.userData.nodes.device).intersectsBox(obstacle.box))issues.push({shot:index+1,q,who,part:'phone',object:obstacle.label});
    }
   }
  }return issues;
 });
 assert.deepEqual(collisions,[]);console.log('468 samples: no sampled rig or phone intersections with tagged furniture, monitor, story notes or substantial set dressing; phone-to-torso clearance, feet and seat support also checked.');
}finally{await browser?.close();await server.close()}
