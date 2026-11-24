import * as T from '../../../engine/vendor/three.module.js';
import {hash} from '../direction/math.js';

/**
 * One continuous World War Two airfield world, ~3 km across:
 * gentle plain, hills at the rim, one heightfield shared by every set —
 * airfield, bombing range, Skinner's lab, exhibition hangar, launch pad,
 * cancellation corner and the modern parking lot punchline.
 */
export const SETS = {
  runway: {x: -230, z: 260, length: 560, width: 44},
  hangars: [
    {x: -430, z: 170, w: 44, d: 26, h: 12},
    {x: -360, z: 170, w: 36, d: 22, h: 10},
  ],
  tower: {x: -486, z: 205, w: 14, d: 14, h: 24},
  range: {x: 450, z: -50, radius: 30},
  lab: {x: -150, z: -355, w: 52, d: 22, h: 10},
  porch: {x: -146, z: -343},
  hangar: {x: 150, z: -80, w: 48, d: 28, h: 17},
  cone: {x: 152, z: -74, y: 7.2},
  engineerDesk: {x: 180, z: -62},
  cancelDesk: {x: 157, z: -108},
  pad: {x: 80, z: 420},
  lot: {x: 515, z: 515, w: 74, d: 58},
  pigeon: {x: 515, z: 515, y: 0},
};

/** Solid boxes the camera must never enter (audit volumes). */
export const SOLIDS = [
  {name: 'hangar', x1: 124, x2: 176, z1: -96, z2: -64, y2: 19},
  {name: 'lab', x1: -178, x2: -124, z1: -368, z2: -346, y2: 12},
  {name: 'tower', x1: -495, x2: -477, z1: 196, z2: 214, y2: 26},
  {name: 'hangar-west', x1: -454, x2: -406, z1: 154, z2: 186, y2: 14},
  {name: 'hangar-east', x1: -380, x2: -340, z1: 156, z2: 184, y2: 12},
  {name: 'engineer-desk', x1: 173, x2: 188, z1: -70, z2: -55, y2: 4},
  {name: 'cancel-desk', x1: 150, x2: 166, z1: -116, z2: -101, y2: 4},
];

/** Gentle plain; hills only at the rim so every set reads as one base. */
export function heightAt(x, z) {
  const r = Math.hypot(x, z);
  let h = 4.2
    + 2.4 * Math.sin(x * 0.006 + 1.7) * Math.cos(z * 0.005 - 0.6)
    + 3.0 * (hash(Math.round(x / 90), Math.round(z / 90)) - 0.5);
  const rim = Math.max(0, (r - 1050) / 420);
  h += rim * rim * 220;
  return h;
}

export function buildGeography(scene, k) {
  const group = new T.Group();
  scene.add(group);
  const G = {group};
  // Ground plane
  const geo = new T.PlaneGeometry(3400, 3400, 150, 150);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)) - 0.4);
  }
  geo.computeVertexNormals();
  const ground = new T.Mesh(geo, k.material('#7d9255'));
  ground.name = 'airfield plain';
  group.add(ground);
  // Dirt patches under the sets
  const patch = (x, z, rx, rz, color) => {
    const g = new T.CircleGeometry(1, 48);
    const pa = g.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      const wx = x + pa.getX(i) * rx, wz = z + pa.getY(i) * rz;
      pa.setXYZ(i, wx, heightAt(wx, wz) + 0.15, wz);
    }
    g.computeVertexNormals();
    const p = new T.Mesh(g, k.material(color));
    group.add(p);
    return p;
  };
  patch(SETS.runway.x, SETS.runway.z, SETS.runway.length / 2 + 14, SETS.runway.width / 2 + 16, '#6b7a52');
  patch(SETS.range.x, SETS.range.z, 95, 95, '#8a9460');
  patch(SETS.lab.x, SETS.lab.z + 8, 55, 40, '#77875a');
  patch(SETS.hangar.x, SETS.hangar.z + 6, 70, 55, '#74845a');
  patch(SETS.pad.x, SETS.pad.z, 60, 60, '#7a8a58');
  patch(SETS.lot.x, SETS.lot.z, SETS.lot.w / 2, SETS.lot.d / 2, '#4a4e55');
  return {
    ...G,
    stats: {
      worldWidthMeters: 3000, sharedLandAndSeabed: true,
      runwayLengthMeters: SETS.runway.length,
      rangeRadiusMeters: SETS.range.radius,
    },
    update() {},
  };
}
