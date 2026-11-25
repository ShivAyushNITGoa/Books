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
import {buildTundraDusk} from './tundra-dusk.js';
import {buildGlacialValley} from './glacial-valley.js';
import {buildCoastalCliffs} from './coastal-cliffs.js';
import {buildPrehistoricForest} from './prehistoric-forest.js';
import {buildSnowstorm} from './snowstorm.js';
import {buildRiverCrossing} from './river-crossing.js';
import {buildTundraNight} from './tundra-night.js';
import {buildVolcanicSteppe} from './volcanic-steppe.js';
import {buildCoastalFjord} from './coastal-fjord.js';
import {buildTundraFog} from './tundra-fog.js';
import {buildGlacialCave} from './glacial-cave.js';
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
  'tundra-dusk':buildTundraDusk(scene,n),
  'glacial-valley':buildGlacialValley(scene,n),
  'coastal-cliffs':buildCoastalCliffs(scene,n),
  'prehistoric-forest':buildPrehistoricForest(scene,n),
  snowstorm:buildSnowstorm(scene,n),
  'river-crossing':buildRiverCrossing(scene,n),
  'tundra-night':buildTundraNight(scene,n),
  'volcanic-steppe':buildVolcanicSteppe(scene,n),
  'coastal-fjord':buildCoastalFjord(scene,n),
  'tundra-fog':buildTundraFog(scene,n),
  'glacial-cave':buildGlacialCave(scene,n),
 };
}
