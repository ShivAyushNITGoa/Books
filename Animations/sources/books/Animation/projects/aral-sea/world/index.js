import {buildHarbour} from './harbour.js';
import {buildIrrigation} from './irrigation.js';
import {buildVillage} from './village.js';
import {buildBasin} from './basin.js';
import {buildDam} from './dam.js';
import {buildOrbit} from './orbit.js';
import {buildWreck} from './inserts/wreck.js';
import {buildFactory} from './inserts/factory.js';
import {buildRiver} from './inserts/river.js';
import {buildCotton} from './inserts/cotton.js';
import {buildDelta} from './inserts/delta.js';
import {buildLaboratory} from './inserts/laboratory.js';
import {buildResidentHome} from './inserts/resident-home.js';
import {buildFishing} from './inserts/fishing.js';
import {buildSpillway} from './inserts/spillway.js';
import {buildLock} from './inserts/lock.js';
import {buildPan} from './inserts/pan.js';
import {buildGroundStation} from './inserts/ground-station.js';
import {buildFishMarket} from './inserts/fish-market.js';
import {buildReedBed} from './inserts/reed-bed.js';
import {buildCanalTree} from './inserts/canal-tree.js';
/** Separate physically modeled sites; map/detail views use the same data. */
export function buildWorld(scene,n){
 return {
  harbour:buildHarbour(scene,n),wreck:buildWreck(scene),factory:buildFactory(scene),
  irrigation:buildIrrigation(scene,n),river:buildRiver(scene),cotton:buildCotton(scene),
  village:buildVillage(scene,n),delta:buildDelta(scene),laboratory:buildLaboratory(scene),home:buildResidentHome(scene),
  orbit:buildOrbit(scene),dam:buildDam(scene,n),spillway:buildSpillway(scene),fishing:buildFishing(scene),
  lock:buildLock(scene),pan:buildPan(scene),'ground-station':buildGroundStation(scene),
  'fish-market':buildFishMarket(scene),'reed-bed':buildReedBed(scene),'canal-tree':buildCanalTree(scene),
  map:buildBasin(scene,n),'map-detail':buildBasin(scene,n),regional:buildBasin(scene,n,{regional:true}),
 };
}
