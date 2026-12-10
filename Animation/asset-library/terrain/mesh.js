/**
 * Connected indexed terrain mesh builder for Three.js r170.
 * The field adapter must implement height(x,z), normal(x,z), biome(x,z).
 */
import * as T from '../../engine/vendor/three.module.js';
const PALETTE={grass:'#718849',meadow:'#a2a467',forest:'#445e38',moss:'#5d7249',
  sand:'#d1bd8d',rock:'#8a9282',mud:'#69755a',seabed:'#647c70'};
function colorAt(b,noise){
 const c=new T.Color(PALETTE.grass).lerp(new T.Color(PALETTE.meadow),noise*.6);
 c.lerp(new T.Color(PALETTE.forest),b.forest*.72).lerp(new T.Color(PALETTE.moss),b.moisture*.20)
  .lerp(new T.Color(PALETTE.mud),b.wetland*.7).lerp(new T.Color(PALETTE.rock),b.rock*.8)
  .lerp(new T.Color(PALETTE.sand),b.beach*.85)
  .lerp(new T.Color(PALETTE.seabed),T.MathUtils.clamp((-b.height-.5)/11.5,0,1));
 return c.multiplyScalar(.94+noise*.12);
}
export function buildTerrain(scene,field,options={}){
 const cfg={minX:-3600,maxX:4900,minZ:-3700,maxZ:4700,segmentsX:160,segmentsZ:160,
  material:null,name:'Reusable connected terrain',...options};
 const {minX,maxX,minZ,maxZ,segmentsX:nx,segmentsZ:nz}=cfg;
 if(!Number.isInteger(nx)||!Number.isInteger(nz)||nx<1||nz<1)throw new RangeError('Terrain segments must be positive integers');
 if(!(maxX>minX&&maxZ>minZ))throw new RangeError('Terrain bounds must have positive width and depth');
 for(const key of ['height','normal','biome'])if(typeof field?.[key]!=='function')throw new TypeError('Terrain field requires '+key+'(x,z)');
 const count=(nx+1)*(nz+1),positions=new Float32Array(count*3),normals=new Float32Array(count*3),
  colors=new Float32Array(count*3),uvs=new Float32Array(count*2),indices=[];
 const color=new T.Color();
 for(let z=0;z<=nz;z++)for(let x=0;x<=nx;x++){
  const i=z*(nx+1)+x,px=minX+(maxX-minX)*x/nx,pz=minZ+(maxZ-minZ)*z/nz;
  positions.set([px,field.height(px,pz),pz],i*3);normals.set(field.normal(px,pz),i*3);
  colorAt(field.biome(px,pz),((Math.sin(px*12.9898+pz*78.233)*43758.5453)%1+1)%1).toArray(colors,i*3);
  uvs.set([px/75,pz/75],i*2);
  if(x<nx&&z<nz){const a=i,b=i+nx+1;indices.push(a,b,a+1,a+1,b,b+1);}
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(positions,3));
 geometry.setAttribute('normal',new T.BufferAttribute(normals,3));
 geometry.setAttribute('color',new T.BufferAttribute(colors,3));
 geometry.setAttribute('uv',new T.BufferAttribute(uvs,2));geometry.setIndex(indices);
 geometry.computeBoundingSphere();
 const material=cfg.material||new T.MeshPhongMaterial({vertexColors:true,shininess:1,specular:'#182a20'});
 const mesh=new T.Mesh(geometry,material);mesh.name=cfg.name;mesh.userData.occluder=true;scene.add(mesh);
 return {mesh,geometry,material,stats:{vertices:count,triangles:indices.length/3,
  bounds:{minX,maxX,minZ,maxZ},continuousSurface:true},dispose(){scene.remove(mesh);geometry.dispose();if(!cfg.material)material.dispose();}};
}
