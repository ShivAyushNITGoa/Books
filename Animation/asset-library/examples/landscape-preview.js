/**
 * Minimal integration scene for the extracted terrain, vegetation and water.
 * Call from a project using the repository's vendored Three.js r170.
 */
import * as THREE from '../../engine/vendor/three.module.js';
import {createTerrainField} from '../terrain/field.js';
import {buildTerrain} from '../terrain/mesh.js';
import {planVegetation} from '../vegetation/population.js';
import {buildVegetationInstances} from '../vegetation/instances.js';
import {createOcean,createRiver} from '../water/surfaces.js';
import {createCartoonCharacter} from '../characters/cartoon-humanoid.js';

export function createLandscapePreview(scene,camera,options={}){
 const field=createTerrainField(options.field||{});
 const terrain=buildTerrain(scene,field,options.terrain||{});
 const population=planVegetation({
  bounds:options.vegetationBounds||[-900,-700,600,700],cellSize:18,seed:options.seed??49071,
  sampleBiome:(x,z)=>field.biome(x,z),
  species:[{id:'pine',weight:2,minHeight:4},{id:'broadleaf',weight:2,minHeight:2},
   {id:'birch',weight:1,minHeight:3}],
  exclude:options.exclude||(()=>false),
 });
 const foliage=new THREE.MeshPhongMaterial({color:'#547343',flatShading:true});
 const pine=new THREE.ConeGeometry(.55,1.8,7);
 const broadleaf=new THREE.IcosahedronGeometry(.8,1);
 const birch=new THREE.IcosahedronGeometry(.6,1);
 const vegetation=buildVegetationInstances(scene,population.placements,{
  pine:{geometry:pine,material:foliage,height:1.8,width:.55,originOffset:.9},
  broadleaf:{geometry:broadleaf,material:foliage,height:1.5,width:.9,originOffset:.9},
  birch:{geometry:birch,material:foliage,height:1.7,width:.65,originOffset:.85},
 },{yAt:(x,z)=>field.height(x,z)});
 const trunkGeometry=new THREE.CylinderGeometry(.08,.13,1,6);
 const barkMaterial=new THREE.MeshPhongMaterial({color:'#766348'});
 const trunkPlacements=population.placements.map(p=>({...p,species:'trunk'}));
 const trunks=buildVegetationInstances(scene,trunkPlacements,{trunk:{geometry:trunkGeometry,material:barkMaterial,height:.8,width:.8}},
  {yAt:(x,z,p)=>field.height(x,z)+p.scale*.4});
 const actorX=options.actorPosition?.[0]??45,actorZ=options.actorPosition?.[1]??-35;
 const actor=createCartoonCharacter(scene,{shirt:options.actorShirt||'#477e83'});
 actor.updatePose({position:[actorX,field.height(actorX,actorZ),actorZ],hands:[[-.38,1.03,.36],[.38,1.02,.36]]});
 const ocean=createOcean(scene,options.ocean||{});
 const riverPoints=[];
 for(let i=0;i<=90;i++){const x=-900+i/90*1800;riverPoints.push([x,field.riverZ(x)]);}
 const river=createRiver(scene,riverPoints,{width:options.riverWidth||12,y:1.2});
 return {
  field,terrain,vegetation,trunks,actor,ocean,river,
  stats:{terrain:terrain.stats,vegetation:population.stats},
  update(time=0){ocean.update(time,camera,0);},
  dispose(){
   terrain.dispose();vegetation.dispose();trunks.dispose();actor.dispose();ocean.dispose();river.dispose();
   pine.dispose();broadleaf.dispose();birch.dispose();trunkGeometry.dispose();barkMaterial.dispose();foliage.dispose();
  },
 };
}
