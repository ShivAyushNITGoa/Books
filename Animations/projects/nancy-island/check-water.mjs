// Raster regression on actual hull/water geometry. Never used to hide water in the film.
import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';import {withBrowser} from '../../tools/production.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url)),out=path.join(dir,'review/water-r05');await fs.mkdir(out,{recursive:true});
const report=await withBrowser(dir,async page=>{
 const result=await page.evaluate(async()=>{
  const {THREE}=await import('/geometry.js'),{createWorld}=await import('/world.js'),w=createWorld();const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(640,640,false);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
  const vessels=[w.nancy,...w.enemies,...w.boats,w.discoveryBoat],rows=[];w.waterMat.uniforms.time.value=1.37;
  for(let n=0;n<vessels.length;n++){
   for(const child of w.root.children)child.visible=false;w.water.visible=true;const v=vessels[n];v.root.visible=true;v.root.position.set(0,0,0);v.root.rotation.set(.015,.37,.015);
   // Removing the upper deck in this QA-only fixture exposes the actual cavity
   // so the underlying exclusion can be tested even for fully decked ships.
   if(v.upper)v.upper.visible=false;const size=n<4?12:3.5,camera=new THREE.OrthographicCamera(-size,size,size,-size,.1,80);camera.position.set(0,30,.01);camera.up.set(0,0,-1);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);w.scene.updateMatrixWorld(true);w.waterExclusion.update();
   renderer.render(w.scene,camera);const gl=renderer.getContext(),dry=new Uint8Array(640*640*4);gl.readPixels(0,0,640,640,gl.RGBA,gl.UNSIGNED_BYTE,dry);const dryImage=renderer.domElement.toDataURL('image/png');w.waterExclusion.active.fill(0);renderer.render(w.scene,camera);const wet=new Uint8Array(dry.length);gl.readPixels(0,0,640,640,gl.RGBA,gl.UNSIGNED_BYTE,wet);
   const point=(local,outside=false)=>{const world=new THREE.Vector3(...local).applyMatrix4(v.root.matrixWorld),q=world.project(camera),x=Math.round((q.x+1)*.5*640),y=Math.round((q.y+1)*.5*640),idx=(y*640+x)*4;return{dry:Array.from(dry.slice(idx,idx+3)),wet:Array.from(wet.slice(idx,idx+3)),delta:[0,1,2].reduce((sum,i)=>sum+Math.abs(dry[idx+i]-wet[idx+i]),0)};};
   const interior=point(n<4?[.3,0,.55]:[0,0,.4]),exterior=point(n<4?[4,0,-6]:[2.2,0,-1]);rows.push({hull:n,kind:n<4?'schooner':'rowboat',interior,exterior,dryImage});
  }
  renderer.dispose();return rows;
 });
 for(const row of result){await fs.writeFile(path.join(out,`${row.hull}-${row.kind}.png`),Buffer.from(row.dryImage.split(',')[1],'base64'));delete row.dryImage;if(!(row.interior.delta>12&&row.exterior.delta===0&&row.exterior.wet[1]>row.exterior.wet[0]+3))throw Error('Water raster regression failed: '+JSON.stringify(row));}
 return{passed:true,kind:'nine-hull-water-fragment-exclusion-raster-regression',rows:result,limits:'QA-only top-down exposed-cavity fixture using actual hull/scale/yaw/roll shader transforms. Film upper decks are not hidden; exterior water must be identical.'};
});await fs.writeFile(path.join(dir,'review/water-check.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
