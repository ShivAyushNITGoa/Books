// Framing audit for each story setup at three points. No final video rendered.
import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {serve} from '../../tools/server.mjs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),req=createRequire(path.resolve(here,'../../../editing/three-demo/render.mjs'));
const pkg=req('@sparticuz/chromium').default??req('@sparticuz/chromium'),{chromium}=req('playwright-core');
process.env.LD_LIBRARY_PATH='/tmp/tv12-chromium-libs/lib:'+(process.env.LD_LIBRARY_PATH||'');
const server=await serve({port:0,entry:'/projects/quiet-power/preview.html',threeFiles:true});let browser;
try{browser=await chromium.launch({executablePath:await pkg.executablePath(),headless:true,args:[...pkg.args,'--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
 const page=await browser.newPage();await page.goto(`http://127.0.0.1:${server.port}/projects/quiet-power/preview.html`,{waitUntil:'networkidle'});await page.waitForFunction(()=>window.ready);
 const audit=await page.evaluate(async()=>{const THREE=await import('/vendor/three.module.js'),v=new THREE.Vector3(),p=window.quietPreview,result=[];
  for(const [i,s] of p.shots.entries())for(const q of [.1,.5,.9]){
   p.paint(s.start+(s.endTime-s.start)*q);const stage=p.stage[s.place],solo=['question','clearAnswer','pause','choice','think','boundary'].includes(s.action),group=Math.abs(s.focus[0]-270)<50&&!solo;
   let names=solo?(stage.A.visible?['A']:['B']):group?(!s.angle?['A','B']:[['solution','agree','clarity','balance'].includes(s.action)?'B':'A']):[s.focus[0]<270?'A':'B'];
   const seated=['hook','overExplain','listen','noise','meeting','interrupt','meetingListen','solution','agree','homeTalk','reply'].includes(s.action);
   if(seated)for(const who of ['A','B'])if(stage[who].visible&&stage[who].position.z> -1.85)result.push({shot:i+1,q,who,kind:'seated in table'});
   for(const who of names){const rig=stage[who],head=rig.userData.nodes.head;
    const pelvis=rig.userData.nodes.pelvis,body=rig.userData.nodes.body;if(body.position.y-.39-(pelvis.position.y+.16)>.02)result.push({shot:i+1,q,who,kind:'disconnected legs'});head.getWorldPosition(v);v.project(p.camera);if(Math.abs(v.x)>.82||Math.abs(v.y)>.82||v.z>1)result.push({shot:i+1,q,who,kind:'centre',x:+v.x.toFixed(2),y:+v.y.toFixed(2),title:s.title});
    for(const [x,y] of [[-.56,0],[.56,0],[0,.54],[0,-.54]]){v.set(x,y,0);head.localToWorld(v);v.project(p.camera);if(Math.abs(v.x)>.99||Math.abs(v.y)>.99)result.push({shot:i+1,q,who,kind:'head edge',x:+v.x.toFixed(2),y:+v.y.toFixed(2),title:s.title})}
   }
  }return result});assert.deepEqual(audit,[]);console.log('156 multi-point samples: principal heads in frame, seating and leg continuity verified.');
}finally{await browser?.close();await server.close()}
