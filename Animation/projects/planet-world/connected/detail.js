import {heightAt,climateAt,isRiverWater} from './terrain.js';
import {hash} from '../terrain.js';
import {nearWaystation} from './waystations.js';
import {nearLocation} from './locations.js';
// Low-profile decorative detail; these do not add hidden collision obstacles.
export function plannedDetails(b){const plants=[],rocks=[],spacing=20;for(let i=Math.floor(b.x0/spacing)-1;i<=Math.ceil(b.x1/spacing)+1;i++)for(let j=Math.floor(b.z0/spacing)-1;j<=Math.ceil(b.z1/spacing)+1;j++){
 const x=i*spacing+(hash(i,j,1901)-.5)*14,z=j*spacing+(hash(i,j,1902)-.5)*14;if(x<b.x0||x>=b.x1||z<b.z0||z>=b.z1||isRiverWater(x,z)||nearWaystation(x,z,14)||nearLocation(x,z,80))continue;
 const y=heightAt(x,z);if(y<1.5)continue;const pick=hash(i,j,1903),moisture=climateAt(x,z).moisture;
 if(pick<.16){rocks.push({x,y,z,size:.6+hash(i,j,1904)*1.3,rotation:hash(i,j,1905)*Math.PI});}
 else if(pick<.68&&y<110){plants.push({x,y,z,size:.7+hash(i,j,1904)*1.15,rotation:hash(i,j,1905)*Math.PI,shade:moisture>.55?'lush':moisture<.35?'dry':'grass'});}
 }return {plants,rocks};}
