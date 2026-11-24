import {buildFrozenEarth} from './frozen-earth.js';
import {buildBeringia} from './beringia.js';
import {buildMammothPlains} from './mammoth-plains.js';
import {buildIceSheets} from './ice-sheets.js';
import {buildIceCorridor} from './ice-corridor.js';
import {buildCoastline} from './coastline.js';
import {buildKelpForest} from './kelp-forest.js';
import {buildFootprints} from './footprints.js';
import {buildAmericasSpread} from './americas-spread.js';
import {buildBeringStrait} from './bering-strait.js';
/** Build all scene setups; film.js toggles visibility per shot. */
export function buildWorld(scene,n){
 return {
  'frozen-earth':buildFrozenEarth(scene,n),
  beringia:buildBeringia(scene,n),
  'mammoth-plains':buildMammothPlains(scene,n),
  'ice-sheets':buildIceSheets(scene,n),
  'ice-corridor':buildIceCorridor(scene,n),
  coastline:buildCoastline(scene,n),
  'kelp-forest':buildKelpForest(scene,n),
  footprints:buildFootprints(scene,n),
  'americas-spread':buildAmericasSpread(scene,n),
  'bering-strait':buildBeringStrait(scene,n),
 };
}
