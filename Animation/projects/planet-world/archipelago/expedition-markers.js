import * as T from '../assets/vendor/three.module.js';
import {walkingHeight} from './terrain.js';
// Floating, non-solid collectibles: each can be approached and tapped, but
// should not behave like a building or other solid world scenery.
export function createExpeditionMarkers(scene,expeditions){
 const markers=new Map(),shardGeometry=new T.OctahedronGeometry(1,0),ringGeometry=new T.TorusGeometry(1.7,.08,6,32),shardMaterial=new T.MeshStandardMaterial({color:'#a6f4e8',emissive:'#278d85',emissiveIntensity:1,metalness:.2,roughness:.35}),ringMaterial=new T.MeshStandardMaterial({color:'#ffdc91',emissive:'#a27632',emissiveIntensity:.6});
 for(const e of expeditions)for(const shard of e.shards){const group=new T.Group();group.userData.expedition=e.id;group.userData.shard=shard.id;group.position.set(shard.x,walkingHeight(shard.x,shard.z)+2.4,shard.z);const crystal=new T.Mesh(shardGeometry,shardMaterial);crystal.scale.set(.85,1.55,.85);group.add(crystal);const ring=new T.Mesh(ringGeometry,ringMaterial);ring.rotation.x=Math.PI/2;group.add(ring);scene.add(group);markers.set(`${e.id}:${shard.id}`,group);}
 return {markers,update(state,unlocked){for(const e of expeditions)for(const s of e.shards)markers.get(`${e.id}:${s.id}`).visible=unlocked(e.id)&&!state.progress[e.id].found.includes(s.id);}};
}
