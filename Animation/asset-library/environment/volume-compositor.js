import * as T from '../../engine/vendor/three.module.js';
// Geometry and captions remain at delivery resolution. Soft participating
// media use a reduced-resolution, depth-masked pass, as in real-time film
// pipelines. This never rescales the completed frame or its text/aircraft.
export function volumeCompositor(renderer,scale=.5){
 const depthMaterial=new T.MeshDepthMaterial();let depthTarget;
 const clear=new T.Color(),inverse=new T.Matrix4();
 function render(scene,camera,ctx,w,h){
  const volumes=[];scene.traverseVisible(o=>{if(o.isMesh&&o.userData.participatingMedium)volumes.push(o);});
  if(!volumes.length){renderer.render(scene,camera);ctx.drawImage(renderer.domElement,0,0,w,h);return;}
  const vw=Math.round(w*scale),vh=Math.round(h*scale);
  if(!depthTarget||depthTarget.width!==vw||depthTarget.height!==vh){depthTarget?.dispose();depthTarget=new T.WebGLRenderTarget(vw,vh,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:true});depthTarget.depthTexture=new T.DepthTexture(vw,vh,T.UnsignedIntType);}
  const background=scene.background,override=scene.overrideMaterial,alpha=renderer.getClearAlpha();renderer.getClearColor(clear);
  const savedColor=clear.clone(),hidden=[];
  try{
   // Full-size opaque beauty pass, including original lighting/tone mapping.
   volumes.forEach(o=>o.visible=false);renderer.setRenderTarget(null);renderer.setSize(w,h,false);renderer.render(scene,camera);ctx.drawImage(renderer.domElement,0,0,w,h);
   // Depth-only occlusion for the medium. No lighting or readback is needed.
   scene.background=null;scene.overrideMaterial=depthMaterial;renderer.setRenderTarget(depthTarget);renderer.render(scene,camera);scene.overrideMaterial=override;
   volumes.forEach(o=>o.visible=true);
   scene.traverseVisible(o=>{if((o.isMesh||o.isLine||o.isPoints||o.isSprite)&&!o.userData.participatingMedium)hidden.push(o);});hidden.forEach(o=>o.visible=false);
   for(const o of volumes){const u=o.material.uniforms;u.opaqueDepth.value=depthTarget.depthTexture;u.volumeResolution.value.set(vw,vh);u.clipToLocal.value.copy(o.matrixWorld).invert().multiply(camera.matrixWorld).multiply(camera.projectionMatrixInverse);u.useOpaqueDepth.value=1;}
   renderer.setRenderTarget(null);renderer.setSize(vw,vh,false);renderer.setClearColor(0x000000,0);renderer.render(scene,camera);
   ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(renderer.domElement,0,0,w,h);ctx.restore();
  }finally{
   hidden.forEach(o=>o.visible=true);volumes.forEach(o=>{o.visible=true;o.material.uniforms.useOpaqueDepth.value=0;});scene.background=background;scene.overrideMaterial=override;renderer.setRenderTarget(null);renderer.setClearColor(savedColor,alpha);renderer.setSize(w,h,false);
  }
 }
 return{render,scale,dispose(){depthTarget?.dispose();depthMaterial.dispose();}};
}
