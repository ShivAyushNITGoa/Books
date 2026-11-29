import * as T from '../assets/vendor/three.module.js';
import {DOCKS,dockHeight} from './terrain.js';
const wood=new T.MeshStandardMaterial({color:'#836b4e',roughness:1}),post=new T.CylinderGeometry(.3,.4,1,7),plank=new T.BoxGeometry(1,1,1);
export function createDocks(scene){const group=new T.Group();scene.add(group);for(const d of Object.values(DOCKS)){for(let z=d.landZ;z<d.z+2;z+=4){const y=dockHeight(d.x,Math.min(z,d.z));const deck=new T.Mesh(plank,wood);deck.position.set(d.x,y-.25,z);deck.scale.set(5,.5,4.1);group.add(deck);for(const side of [-1,1]){const leg=new T.Mesh(post,wood),bottom=-2;leg.position.set(d.x+side*2.1,(y+bottom)/2,z);leg.scale.y=y-bottom;group.add(leg);}}}return group;}
