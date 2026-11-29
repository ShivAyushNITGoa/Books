import {EXPEDITION_KEY,defaultExpeditions,validateExpeditions} from './archipelago/expeditions.js';
import {MISSION_KEY,defaultMissions,validateMissions} from './archipelago/missions.js';
import {LEVEL_KEY,defaultLevels,validateLevels} from './archipelago/levels.js';
import {BEACON_KEY,defaultBeacons,validateBeacons} from './archipelago/beacons.js';
import {ERANGEL_STORY_KEY,defaultErangelStories,validateErangelStories} from './archipelago/erangel-stories.js';
import {WILDLIFE_KEY,defaultWildlife,validateWildlife} from './archipelago/wildlife.js';
import {DELIVERY_KEY,defaultDeliveries,validateDeliveries} from './archipelago/deliveries.js';
import {GARDEN_KEY,defaultGardens,validateGardens} from './archipelago/gardens.js';
import {FISH_KEY,defaultFishing,validateFishing} from './archipelago/fishing.js';
import {LANTERN_KEY,defaultLantern,validateLantern} from './archipelago/lost-lantern.js';
import {DEVICE_KEY,defaultDevices,validateDevices} from './archipelago/devices.js';
import {PROJECT_KEY,defaultProjects,validateProjects} from './archipelago/projects.js';
import {AVATAR_KEY,DEFAULT_AVATAR,validateAvatar} from './connected/avatar-config.js';
import {CONTROL_KEY,DEFAULT_CONTROLS,validateControls} from './connected/control-config.js';
import {OBJECT_KEY as ARCH_OBJECT_KEY,PLACE_KEY as ARCH_PLACE_KEY,validateObjects as validateArchObjects,validatePlaces as validateArchPlaces} from './archipelago/storage.js';
import {QUEST_KEY,defaultQuest,validateQuest} from './archipelago/field-quest.js';
import {CHECKPOINT_KEY,validateCheckpoint} from './archipelago/checkpoint.js';
import {TRAIL_KEY,defaultTrails,validateTrails} from './archipelago/trails.js';
import {JOURNAL_KEY,validateJournal} from './archipelago/journal.js';
import {BOOKMARK_KEY,validateBookmarks} from './connected/bookmarks.js';
import {STORAGE_KEY,defaults,validateAtlas} from './data.js';
import {OBJECT_KEY as RIVER_OBJECT_KEY,validateObjects as validateRiverObjects} from './world-data.js';
import {OBJECT_KEY as COAST_OBJECT_KEY,SETTING_KEY as COAST_SETTING_KEY,validateObjects as validateCoastObjects,validateSettings as validateCoastSettings} from './coast/data.js';
export const RIVER_SETTING_KEY='planet-world-surface-v1';
const parts=[
 ['atlas',STORAGE_KEY,()=>({version:1,locations:structuredClone(defaults)}),validateAtlas],
 ['riverSettings',RIVER_SETTING_KEY,()=>({density:100,light:55}),validateRiverSettings],
 ['riverObjects',RIVER_OBJECT_KEY,()=>({version:1,objects:[]}),validateRiverObjects],
 ['coastSettings',COAST_SETTING_KEY,()=>({hour:12,cycle:false,weather:'clear'}),validateCoastSettings],
 ['coastObjects',COAST_OBJECT_KEY,()=>({version:1,objects:[]}),validateCoastObjects],
 ['bookmarks',BOOKMARK_KEY,()=>({version:1,places:[]}),validateBookmarks],
 ['archipelagoObjects',ARCH_OBJECT_KEY,()=>({version:1,objects:[]}),validateArchObjects],
 ['archipelagoPlaces',ARCH_PLACE_KEY,()=>[],validateArchPlaces],
 ['islandJournal',JOURNAL_KEY,()=>({version:1,visited:[]}),validateJournal],
 ['trails',TRAIL_KEY,defaultTrails,validateTrails],
 ['checkpoint',CHECKPOINT_KEY,()=>null,validateCheckpoint],
 ['fieldQuest',QUEST_KEY,defaultQuest,validateQuest],
 ['projects',PROJECT_KEY,defaultProjects,validateProjects],
 ['devices',DEVICE_KEY,defaultDevices,validateDevices],
 ['lostLantern',LANTERN_KEY,defaultLantern,validateLantern],
 ['fishing',FISH_KEY,defaultFishing,validateFishing],
 ['gardens',GARDEN_KEY,defaultGardens,validateGardens],
 ['deliveries',DELIVERY_KEY,defaultDeliveries,validateDeliveries],
 ['wildlife',WILDLIFE_KEY,defaultWildlife,validateWildlife],
 ['erangelStories',ERANGEL_STORY_KEY,defaultErangelStories,validateErangelStories],
 ['beacons',BEACON_KEY,defaultBeacons,validateBeacons],
 ['levels',LEVEL_KEY,defaultLevels,validateLevels],
 ['islandMissions',MISSION_KEY,defaultMissions,validateMissions],
 ['expeditions',EXPEDITION_KEY,defaultExpeditions,validateExpeditions],
 ['avatar',AVATAR_KEY,()=>({...DEFAULT_AVATAR}),validateAvatar],
 ['controls',CONTROL_KEY,()=>({...DEFAULT_CONTROLS}),validateControls]
];
export function validateRiverSettings(v){if(!v||!Number.isFinite(v.density)||v.density<25||v.density>100||!Number.isFinite(v.light)||v.light<0||v.light>100)throw Error('Invalid river settings.');return{density:v.density,light:v.light};}
export function validateBackup(data){if(!data||data.format!=='planet-world-backup'||data.version!==1)throw Error('Expected a Planet World backup, version 1.');const out={format:'planet-world-backup',version:1};for(const [name,,defaultValue,validate] of parts){try{out[name]=validate(['bookmarks','archipelagoObjects','archipelagoPlaces','islandJournal','trails','checkpoint','fieldQuest','projects','devices','lostLantern','fishing','gardens','deliveries','wildlife','erangelStories','beacons','levels','islandMissions','expeditions','avatar','controls'].includes(name)&&data[name]===undefined?defaultValue():data[name]);}catch(err){throw Error(`${name}: ${err.message}`);}}return out;}
export function readBackup(storage){const result={format:'planet-world-backup',version:1};for(const [name,key,defaultValue,validate] of parts){const raw=storage.getItem(key);try{result[name]=validate(raw===null?defaultValue():JSON.parse(raw));}catch(err){throw Error(`Cannot export ${name}: ${err.message}`);}}return result;}
export function restoreBackup(storage,input){const valid=validateBackup(input);const before=parts.map(([,key])=>[key,storage.getItem(key)]);try{for(const [name,key] of parts){if((name==='archipelagoObjects'||name==='archipelagoPlaces'||name==='islandJournal'||name==='trails'||name==='checkpoint'||name==='fieldQuest'||name==='projects'||name==='devices'||name==='lostLantern'||name==='fishing'||name==='gardens'||name==='deliveries'||name==='wildlife'||name==='erangelStories'||name==='beacons'||name==='levels'||name==='islandMissions'||name==='expeditions'||name==='avatar'||name==='controls')&&input[name]===undefined)continue;storage.setItem(key,JSON.stringify(valid[name]));}}catch(err){let failed=false;for(const [key,value] of before){try{if(value===null)storage.removeItem(key);else storage.setItem(key,value);}catch{failed=true;}}throw Error(failed?'Restore failed and rollback was incomplete. Check your existing backups.':'Restore failed; previous data was restored.');}return valid;}
