// R04 flight clearance: the arc transfers leave the hand-placed STATIONS, so every frame
// of every flight (at the picture fps) is checked for geometry inside the camera's
// near zone: rays from the eye along the view, the frame corners and the six axes.
// A hit closer than R (m) means the camera clips into or grazes something.
import{chromium}from'playwright';
const R=Number(process.env.R||.32),URL0=(process.env.PREVIEW_URL||'http://127.0.0.1:5023')+'/projects/jacquard-loom/index.html?width=360'+(process.env.Q||'');
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader']});
const p=await b.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(URL0);
await p.waitForFunction(()=>window.jacquardLoom&&!document.querySelector('#play').disabled||window.__bootError,null,{timeout:240000});
const res=await p.evaluate(async R=>{const T=await import('/engine/vendor/three.module.js');const f=jacquardLoom,S=f.world.scene,cam=f.camera,G={transfers:f.plan()};
 const rc=new T.Raycaster();rc.far=R;const hits=[];
 const skip=o=>{const M=o.material;if(!M||Array.isArray(M))return false;return M.blending===T.AdditiveBlending||(M.transparent&&M.opacity<.35)||M.depthTest===false;};
 for(const tr of G.transfers){const n=Math.ceil((tr.t1-tr.t0)*f.fps);let worst=null;
  for(let i=0;i<=n;i++){const t=tr.t0+(tr.t1-tr.t0)*i/n;f.render(t,{draw:false});S.updateMatrixWorld(true);cam.updateMatrixWorld();
   const o=cam.position.clone(),dirs=[];for(const[x,y]of[[0,0],[-1,-1],[1,-1],[-1,1],[1,1]])dirs.push(new T.Vector3(x,y,.5).unproject(cam).sub(o).normalize());
   for(const d of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])dirs.push(new T.Vector3(...d));
   for(const d of dirs){rc.set(o,d);const h=rc.intersectObject(S,true).find(h=>h.object.visible&&!skip(h.object));if(h&&(!worst||h.distance<worst.d)){let vis=true;for(let q=h.object;q;q=q.parent)vis=vis&&q.visible;if(!vis)continue;
     worst={t:+t.toFixed(3),d:+h.distance.toFixed(3),eye:o.toArray().map(v=>+v.toFixed(2)),obj:h.object.geometry.type,col:h.object.material.color?.getHexString(),at:h.point.toArray().map(v=>+v.toFixed(2))};}}}
  hits.push({pair:tr.pair,t0:+tr.t0.toFixed(2),t1:+tr.t1.toFixed(2),frames:n+1,worst});}
 return hits;},R);
for(const h of res)console.log(h.pair.padEnd(18),h.t0,'-',h.t1,h.worst?`CLOSE ${h.worst.d} m @${h.worst.t} eye ${h.worst.eye} ${h.worst.obj} ${h.worst.col} at ${h.worst.at}`:'clear');
const bad=res.filter(h=>h.worst);console.log('FLIGHTS',res.length,'CLOSE',bad.length,'ERRORS',errors.length,errors.slice(0,3).join(' | '));
await b.close();process.exit(bad.length||errors.length?1:0);
