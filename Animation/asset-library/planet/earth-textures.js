import * as THREE from '../../engine/vendor/three.module.js';
/**
 * Load the project's documented procedural Earth atlas from a caller-provided
 * base URL. The image files are not copied or hosted by this module.
 *
 * Expected files: surface-8k.jpg, relief-8k.jpg, clouds-4k.png.
 * See EARTH_ASSETS.md and the source provenance manifest before distributing.
 */
export async function loadEarthTextures({baseUrl,loader=new THREE.TextureLoader(),crossOrigin='anonymous'}={}){
 if(typeof baseUrl!=='string'||!baseUrl.trim())throw new Error('A baseUrl for the Earth texture files is required');
 const base=baseUrl.endsWith('/')?baseUrl:baseUrl+'/';
 if(typeof loader.setCrossOrigin==='function')loader.setCrossOrigin(crossOrigin);
 const names={surface:'surface-8k.jpg',relief:'relief-8k.jpg',clouds:'clouds-4k.png'};
 const loaded={};
 try{
  for(const [key,file] of Object.entries(names)){
   const texture=await loader.loadAsync(base+file);
   texture.colorSpace=key==='relief'?THREE.NoColorSpace:THREE.SRGBColorSpace;
   texture.wrapS=THREE.RepeatWrapping;
   texture.anisotropy=key==='surface'?8:4;
   loaded[key]=texture;
  }
  return{...loaded,dispose(){Object.values(loaded).forEach(t=>t.dispose());}};
 }catch(error){Object.values(loaded).forEach(t=>t.dispose());throw error;}
}
