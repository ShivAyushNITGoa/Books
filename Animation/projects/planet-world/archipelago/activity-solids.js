import {BEACONS,BEACON_OFFSET} from './beacons.js';
import {rectCollider} from './collision.js';
import {PROJECTS} from './projects.js';
import {DEVICES} from './devices.js';
import {STORIES} from './erangel-stories.js';
import {GARDENS,KITCHENS} from './gardens.js';
// Keep stable interaction/destination coordinates clear: displays stand beside
// their approach points and can still be used from within their existing radii.
export const DISPLAY_OFFSET=4;
export const GARDEN_BED_OFFSET=0;
export function activitySolids(destinations){
 const colliders=[],add=(x,z,w,d,kind,id)=>colliders.push({...rectCollider(x,z,w,d),kind,id});
 for(const p of PROJECTS){const point=destinations[p.destination];add(point.x+DISPLAY_OFFSET,point.z,2.7,1.7,'workstation',p.id);}
 for(const s of STORIES){const size=s.id==='school'?[3.2,.3]:s.id==='waterwheel'?[5,3]:s.id==='exchange'?[4.3,1.4]:s.id==='meadow'?[4.6,2]:s.id==='mill'?[4.4,1.6]:[4,1.8];add(s.x+DISPLAY_OFFSET,s.z,...size,'exhibit',s.id);}
 for(const device of DEVICES){const point=destinations[device.destination];add(point.x+DISPLAY_OFFSET,point.z,3.6,1.8,'device',device.id);}
 for(const k of KITCHENS)add(k.x+DISPLAY_OFFSET,k.z,3,1.5,'kitchen',k.id);
 for(const garden of GARDENS)for(let i=0;i<6;i++)add(garden.x+(i%3-1)*4,garden.z+GARDEN_BED_OFFSET+(Math.floor(i/3)-.5)*4,2.5,2.5,'garden-bed',`${garden.id}:${i}`);
 for(const b of BEACONS)add(b.x+BEACON_OFFSET,b.z,2.4,2.4,'beacon',b.id);
 return colliders;
}
