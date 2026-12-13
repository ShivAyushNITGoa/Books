// Master map of the one continuous Project Pigeon world (metres; +x east,
// +z south, y up). Every story beat happens at a real place on this map and
// the camera travels between them without cuts:
//
//   west ─────────────────────────────────────────────────────────── east
//   foothills · airfield/runway · flag + launch ramp + viewing stand ·
//   HQ (electronics + director's office) · workshop hangar (nose-cone
//   mock-up, briefing corner) · Skinner's laboratory · bombing range on the
//   coastal plain · beach · open sea with the target ship.
//   South of the base fence and highway: the modern city and its parking lot.
//
// The plain inside the base and the city is exactly level (y = 0) so every
// building, vehicle and character is grounded without per-prop conforming.
// Relief lives outside: rolling fields, rim foothills, and the coast falling
// into the sea.
import {hash} from '../direction/math.js';

export const SEA_LEVEL = -1.4;

export const ZONES = {
  runway: {x: -360, z: 190, length: 820, width: 46},
  hangars: [{x: -560, z: 112, w: 46, d: 30, h: 14}, {x: -470, z: 112, w: 46, d: 30, h: 14}, {x: -380, z: 112, w: 40, d: 26, h: 12}],
  tower: {x: -250, z: 108},
  barracks: [{x: -640, z: 20}, {x: -600, z: 20}, {x: -560, z: 20}, {x: -520, z: 20}],
  waterTower: {x: -690, z: 70},
  fuel: {x: -300, z: 40},
  flag: {x: 22, z: 34},
  ramp: {x: 70, z: 62, length: 34},          // launch rail points east (+x)
  loft: {x: 40, z: 80},                     // messenger-pigeon loft
  stand: {x: 74, z: 104},                   // viewing stand faces north
  hq: {x: -90, z: -46, w: 34, d: 16, h: 8}, // open south front: office interior
  radar: {x: -128, z: -74},
  workshop: {x: 300, z: -52, w: 46, d: 30, h: 14},
  lab: {x: 440, z: -46, w: 36, d: 18, h: 9},
  range: {x: 730, z: 36, r: 36},
  bunker: {x: 690, z: 128},
  ship: {x: 1250, z: -24},
  lighthouse: {x: 990, z: -330},
  highway: {z: 380},
  city: {x0: -760, x1: 300, z0: 430, z1: 1080},
  lot: {x: -150, z: 520, w: 78, d: 56},
};

/** Shore line: the plain meets the beach at x = shoreX(z). */
export const shoreX = z => 940 + 55 * Math.sin(z * 0.0043 + 0.6) + 26 * Math.sin(z * 0.011 + 2.1);

const smooth = (a, b, v) => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u); };

/** Shared heightfield. Level campus and city, relief outside. */
export function heightAt(x, z) {
  // Distance outside the level working area (base + city rectangle).
  const ox = Math.max(-820 - x, x - 900, 0), oz = Math.max(-420 - z, z - 1120, 0);
  const outside = Math.hypot(ox, oz);
  let h = 0;
  const roll = 2.6 * Math.sin(x * 0.0052 + 1.7) * Math.cos(z * 0.0047 - 0.6) + 1.6 * (hash(Math.round(x / 80), Math.round(z / 80)) - 0.5);
  h += roll * smooth(0, 160, outside);
  // Foothills to the west, north and south-west (never across the sea).
  const hills = smooth(260, 900, outside) * (1 - smooth(700, 1100, x));
  h += hills * (95 + 45 * Math.sin(x * 0.0031 + z * 0.0024) + 25 * Math.sin(z * 0.009));
  // Beach and seabed.
  const d = x - shoreX(z);
  h = h * (1 - smooth(-60, 10, d)) + smooth(-60, 30, d) * (-0.4) + smooth(20, 260, d) * (-7.6);
  return h;
}

/** Camera no-go volumes (closed building shells). Open-front interiors are
 * entered through their open side and are deliberately not listed whole —
 * their back walls / roofs are listed as thin slabs instead. */
export const SOLIDS = [
  ...ZONES.hangars.map((h, i) => ({name: `hangar-${i}`, x1: h.x - h.w / 2, x2: h.x + h.w / 2, z1: h.z - h.d / 2, z2: h.z + h.d / 2, y2: h.h + 1})),
  {name: 'tower', x1: -258, x2: -242, z1: 100, z2: 116, y2: 22},
  {name: 'water-tower', x1: -700, x2: -680, z1: 60, z2: 80, y2: 32},
  {name: 'hq-roof', x1: -107, x2: -73, z1: -54, z2: -38, y2: 8.6, y1: 7.4},
  {name: 'hq-back', x1: -107, x2: -73, z1: -55, z2: -52, y2: 8.6},
  {name: 'workshop-roof', x1: 277, x2: 323, z1: -67, z2: -37, y2: 15.5, y1: 12.6},
  {name: 'workshop-back', x1: 277, x2: 323, z1: -68, z2: -64, y2: 15},
  {name: 'lab-roof', x1: 422, x2: 458, z1: -55, z2: -37, y2: 10.4, y1: 8.6},
  {name: 'lab-back', x1: 422, x2: 458, z1: -56, z2: -52, y2: 10},
  // Side walls, front wall pieces, door leaves and partitions of the open
  // interiors (thin slabs): the camera enters only through the openings.
  {name: 'hq-west', x1: -107, x2: -106.4, z1: -54, z2: -38, y2: 8.2},
  {name: 'hq-east', x1: -73.6, x2: -73, z1: -54, z2: -38, y2: 8.2},
  {name: 'hq-partition', x1: -90.4, x2: -89.6, z1: -54, z2: -42, y2: 1.4}, // counter wall; glazed above
  {name: 'workshop-west', x1: 277, x2: 277.7, z1: -67, z2: -37, y2: 13},
  {name: 'workshop-east', x1: 322.3, x2: 323, z1: -67, z2: -37, y2: 13},
  {name: 'workshop-front-w', x1: 277, x2: 288, z1: -37.7, z2: -36.9, y2: 13},
  {name: 'workshop-front-e', x1: 312, x2: 323, z1: -37.7, z2: -36.9, y2: 13},
  {name: 'workshop-gable', x1: 277, x2: 323, z1: -37.7, z2: -36.9, y1: 10.4, y2: 15.5},
  {name: 'workshop-leaf-w', x1: 280.8, x2: 288.2, z1: -36.8, z2: -36.1, y2: 10.5},
  {name: 'workshop-leaf-e', x1: 311.8, x2: 319.2, z1: -36.8, z2: -36.1, y2: 10.5},
  {name: 'lab-west', x1: 422, x2: 422.6, z1: -55, z2: -37, y2: 10.4},
  {name: 'lab-east', x1: 457.4, x2: 458, z1: -55, z2: -37, y2: 10.4},
  {name: 'lab-front-w', x1: 422, x2: 437, z1: -37.6, z2: -36.9, y2: 10.4},
  {name: 'lab-front-e', x1: 443, x2: 458, z1: -37.6, z2: -36.9, y2: 10.4},
  {name: 'lab-door-head', x1: 437, x2: 443, z1: -37.6, z2: -36.9, y1: 5.1, y2: 10.4},
  {name: 'radar-tower', x1: -132, x2: -124, z1: -78, z2: -70, y2: 15},
  {name: 'lighthouse', x1: 984, x2: 996, z1: -336, z2: -324, y2: 34},
];

/** Is a point inside a solid (y1 = optional floor of a slab)? */
export function insideSolid(x, y, z) {
  return SOLIDS.find(b => x > b.x1 && x < b.x2 && z > b.z1 && z < b.z2 && y < b.y2 && y > (b.y1 ?? -1e9));
}
