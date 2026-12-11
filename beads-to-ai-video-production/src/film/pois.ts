import type { POI } from "./rig";
import type { Shot } from "./director0";
import { POI_MECH } from "./worldMech";
import { POI_LOOM, POI_ADA } from "./worldLoom";
import { POI_CENSUS, POI_TURING, POI_LABS } from "./worldElec";
import { POI_SEMI, POI_PC } from "./worldSemi";
import { POI_NET, POI_DEEP, POI_RECAP } from "./worldNet";
import { POI_AI } from "./worldAI";

/** points of interest for every world (look-at centre, base distance, preferred azimuth) */
export const POIS: Record<string, Record<string, POI>> = {
  workshop: {
    mech: { c: [0.2, 1.1, -0.85], r: 0.95, az: 0.3, hgt: 0.25, fov: 30 },
    gears: { c: [0.2, 1.1, -0.85], r: 0.55, az: 0.2, hgt: 0.2, fov: 26 },
    benchWide: { c: [0, 1.2, -0.8], r: 2.6, az: 0.4, hgt: 0.6, fov: 36 },
    room: { c: [0, 1.6, -1], r: 5, az: 0.35, hgt: 1.2, fov: 38 },
    sky: { c: [-0.4, 1.9, -3.7], r: 3.0, az: 0.2, hgt: -0.3, fov: 36 },
  },
  sea: {
    lump: { c: [2.35, -29.45, -30.9], r: 1.9, az: 0.3, hgt: 0.12, fov: 32 },
    diver: { c: [1.4, -29.4, -31.5], r: 2.2, az: 0.5, hgt: 0.4, fov: 34 },
    bed: { c: [2, -29, -31], r: 8, az: 0.3, hgt: 2, fov: 38 },
  },
  agora: { wide: { c: [0, 1.4, -2], r: 12, az: 0.55, hgt: 5, fov: 38 }, stall: { c: [-0.05, 1.0, -2.25], r: 1.8, az: 0.3, hgt: 0.5, fov: 32 } },
  mech: POI_MECH, loom: POI_LOOM, ada: POI_ADA, census: POI_CENSUS, turing: POI_TURING, labs: POI_LABS,
  semi: POI_SEMI, pc: POI_PC, net: POI_NET, deep: POI_DEEP, ai: POI_AI, recap: POI_RECAP,
};

/** per-world grade defaults (exposure / bloom / vignette) */
export const LOOKS: Record<string, Partial<Shot>> = {
  workshop: { exposure: 1.0, bloomThr: 1.0 }, sea: { exposure: 1.05, bloom: 0.4, bloomThr: 1.0 }, agora: { exposure: 0.92, bloomThr: 1.0 },
  mech: { exposure: 0.9, bloom: 0.22, bloomThr: 1.0, vig: 0.4 }, loom: { exposure: 1.0, bloom: 0.3, bloomThr: 1.0 }, ada: { exposure: 0.95, bloom: 0.25, bloomThr: 1.0, vig: 0.45 },
  census: { exposure: 1.0, bloom: 0.25, bloomThr: 1.0 }, turing: { exposure: 1.15, bloom: 0.25, bloomThr: 1.0 }, labs: { exposure: 1.03, bloom: 0.32, bloomThr: 1.0 },
  semi: { exposure: 1.0, bloom: 0.3, bloomThr: 1.0 }, pc: { exposure: 0.94, bloom: 0.25, bloomThr: 1.0 }, net: { exposure: 1.05, bloom: 0.45, bloomThr: 1.0 },
  deep: { exposure: 1.1, bloom: 0.3, bloomThr: 1.0 }, ai: { exposure: 1.05, bloom: 0.4, bloomThr: 1.0 }, recap: { exposure: 1.1, bloom: 0.35, bloomThr: 1.0 },
};
