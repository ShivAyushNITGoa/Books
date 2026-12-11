import {buildIntro} from './intro.js';
import {buildTeardown} from './teardown.js';
import {buildBattery} from './battery.js';
import {buildBrain} from './brain.js';
import {buildCamera} from './camera.js';
import {buildDisplay} from './display.js';
import {buildRadio} from './radio.js';
import {buildSensors} from './sensors.js';
import {buildFab} from './fab.js';
import {buildTap} from './tap.js';
import {buildOutro} from './outro.js';

export const builders = {
  'cold-open': buildIntro,
  teardown: buildTeardown,
  battery: buildBattery,
  brain: buildBrain,
  camera: buildCamera,
  display: buildDisplay,
  radio: buildRadio,
  sensors: buildSensors,
  fab: buildFab,
  tap: buildTap,
  outro: buildOutro,
};

export function buildWorld(id) {
  const builder = builders[id];
  if (!builder) throw new Error(`Unknown world: ${id}`);
  return builder();
}
