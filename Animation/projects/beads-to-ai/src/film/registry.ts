/**
 * World registry: builds every world once and keeps them resident, so a cut is
 * just a scene swap and each world keeps its own lights, fog and crowd state.
 */
import { Engine } from "./engine";
import { buildModern, buildSilicon, buildCorridor } from "./worldsTech";
import { buildWorkshop } from "./worldWorkshop";
import { buildAgora } from "./worldAgora";
import { buildStudy, buildSea } from "./worldsMisc";
import { World } from "./types";
import { buildMech, buildIndustrial } from "./worldMech";
import { buildLab, buildMacro } from "./worldsLab";
import { buildHome, buildNet, buildAI } from "./worldsModern";

export type WorldMap = Record<string, World>;

export function buildAll(): WorldMap {
  const worlds: WorldMap = {
    modern: buildModern(),
    silicon: buildSilicon(),
    corridor: buildCorridor(),
    workshop: buildWorkshop(),
    agora: buildAgora(),
    study: buildStudy(),
    sea: buildSea(),
    mech: buildMech(),
    industrial: buildIndustrial(),
    lab: buildLab(),
    macro: buildMacro(),
    home: buildHome(),
    network: buildNet(),
    ai: buildAI(),
  };
  return worlds;
}

export function mountWorlds(engine: Engine) {
  engine.mount(buildAll());
}
