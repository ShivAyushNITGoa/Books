// Master map (metres). One continuous lobby: the elevator wall runs along z = 0
// (lobby in front, z > 0; elevator cars behind, z < 0). Four elevators:
//   D  x = -8   vintage brass car, mechanical safety edge, dial indicator (twist)
//   A  x =  0   hero car: basic multi-beam door sensor (hook, sensor, payoff, logo)
//   B  x =  5   dense infrared light curtain (person / suitcase / twelve bags)
//   C  x = 10   sparse beams + door operator in the header (backup layer)
export const FLOOR_Y = 0;
export const CEIL_Y = 4.4;
export const ROOM = {x0: -14, x1: 17, z0: -2.6, z1: 13};
export const DOOR = {w: 1.2, h: 2.3, leafZ: -.11, wall: .32, skin: .05, carDepth: 2.1, carW: 2.0, carH: 2.6};
export const ELEV = {
  D: {id: 'D', x: -8, style: 'vintage', beams: 0, operator: false},
  A: {id: 'A', x: 0, style: 'modern', beams: 9, operator: true},
  B: {id: 'B', x: 5, style: 'modern', beams: 30, operator: true, curtain: true},
  C: {id: 'C', x: 10, style: 'modern', beams: 5, operator: true},
};
// Beam heights for an elevator (metres above the sill).
export function beamHeights(e) {
  if (!e.beams) return [];
  if (e.beams <= 5) return [.32, .7, 1.35, 1.72, 2.02];                  // sparse: gaps an umbrella fits through
  const lo = .1, hi = 1.95; return Array.from({length: e.beams}, (_, i) => lo + (hi - lo) * i / (e.beams - 1));
}
// Header (door operator box) above each door opening.
export const HEADER = {y0: 2.45, y1: 3.05};
// Camera keep-out boxes: the walls (except the door openings), cars, big props.
export const SOLIDS = [
  {name: 'elevator wall', x1: ROOM.x0, x2: ROOM.x1, y1: -1, y2: 9, z1: -.4, z2: .02, holes: Object.values(ELEV).map(e => [e.x - DOOR.w / 2 + .08, e.x + DOOR.w / 2 - .08, 2.15])},
  {name: 'floor', x1: -99, x2: 99, y1: -9, y2: .25, z1: -99, z2: 99},
  {name: 'ceiling', x1: -99, x2: 99, y1: CEIL_Y - .15, y2: 99, z1: -99, z2: 99},
  ...[-4.3, 2.5, 7.5, 12.5].map(x => ({name: 'pillar', x1: x - .34, x2: x + .34, y1: -1, y2: 9, z1: -.1, z2: .55})),
  {name: 'reception desk', x1: 13.2, x2: 16.2, y1: -1, y2: 1.3, z1: 3.4, z2: 5.0},
];
export const heightAt = () => FLOOR_Y;
