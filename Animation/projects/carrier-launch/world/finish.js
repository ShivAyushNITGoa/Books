import{T}from'./geometry.js';
// Shared art-direction finish for this film only. A restrained opposing cool
// edge light separates pale aircraft/crew and the dark mechanism from the set.
// Never changes geometry, authored cameras, action timing or narration.
export function finishScene(scene){
 if(scene.userData.finalFinish)return;
 const key=scene.children.find(o=>o.isDirectionalLight),rim=new T.DirectionalLight(0x96d9f0,.68);
 if(key)rim.position.set(-key.position.x,Math.max(8,key.position.y*.55),-key.position.z);
 else rim.position.set(-30,45,-35);
 rim.name='Final cool silhouette separation';scene.add(rim);
 scene.traverse(o=>{for(const m of(Array.isArray(o.material)?o.material:[o.material]))if(m?.isMeshStandardMaterial){m.dithering=true;}});
 scene.userData.finalFinish=true;
}
