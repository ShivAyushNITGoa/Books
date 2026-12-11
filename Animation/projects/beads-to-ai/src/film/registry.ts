/**
 * World registry: builds worlds on demand and keeps them resident.
 *
 * The old preview built all 14 worlds before the first frame (~5 000 meshes,
 * canvases and shader programs) even though the first 40 s of film only visits
 * seven of them. Worlds are cheap to keep and slow to build, so this builds a
 * world the first frame it is needed and never again — a cut is still just a
 * scene swap, and a seek backwards costs nothing.
 */
import type { Engine } from "./engine";
import { buildModern, buildSilicon, buildCorridor } from "./worldsTech";
import { buildWorkshop } from "./worldWorkshop";
import { buildAgora } from "./worldAgora";
import { buildStudy, buildSea } from "./worldsMisc";
import type { World } from "./types";
import { buildMech, buildIndustrial } from "./worldMech";
import { buildLab, buildMacro } from "./worldsLab";
import { buildHome, buildNet, buildAI } from "./worldsModern";

export type WorldMap = Record<string, World>;
export type WorldName = keyof typeof BUILDERS;

/** the order here is also the order used by `prewarm()` */
const BUILDERS = {
  modern: buildModern,
  silicon: buildSilicon,
  corridor: buildCorridor,
  workshop: buildWorkshop,
  agora: buildAgora,
  study: buildStudy,
  sea: buildSea,
  mech: buildMech,
  industrial: buildIndustrial,
  lab: buildLab,
  macro: buildMacro,
  home: buildHome,
  network: buildNet,
  ai: buildAI,
};

export class WorldStore {
  private built: WorldMap = {};
  /** build cost per world, ms — the HUD shows the worst one */
  timings: Record<string, number> = {};

  constructor(_engine: Engine) {}

  get(name: WorldName): World {
    let w = this.built[name];
    if (!w) {
      const t0 = performance.now();
      const b = BUILDERS[name];
      if (!b) throw new Error(`unknown world "${name}"`);
      w = b();
      this.built[name] = w;
      this.timings[name] = performance.now() - t0;
    }
    return w;
  }

  has(name: string): name is WorldName {
    return name in BUILDERS;
  }
}

/**
 * Route the engine's world lookups through the store, so `draw()` builds a
 * world the first time a shot needs it and reuses it forever after.
 * The engine only ever does `this.worlds[shot.world]`, so a getter is enough.
 */
export function lazyWorlds(engine: Engine): WorldStore {
  const store = new WorldStore(engine);
  const lookup = new Proxy(
    {},
    {
      get: (_t, k: string) => (store.has(k) ? store.get(k) : undefined),
      has: (_t, k: string) => store.has(k),
    },
  ) as WorldMap;
  engine.worlds = lookup;
  return store;
}

/** build every world ahead of time (used by the export/render path) */
export function buildAll(): WorldMap {
  const out: WorldMap = {};
  for (const [k, b] of Object.entries(BUILDERS)) out[k] = b();
  return out;
}

/** build a given set of worlds up front (the player pre-warms the cold open) */
export function prewarm(engine: Engine, names: string[]) {
  const store = lazyWorlds(engine);
  for (const n of names) if (store.has(n)) store.get(n);
  return store;
}
