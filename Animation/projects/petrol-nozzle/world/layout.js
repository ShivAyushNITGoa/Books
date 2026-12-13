/**
 * Master map — one continuous night forecourt, metres, +x east, +z south, y up.
 *
 *   z=-22 .. -17   street + backdrop buildings (north)
 *   z=-12 .. -4    canopy over pumps; car at (0.5, -6)
 *   z= -4 ..  2    open forecourt (the journey crosses it)
 *   z=  2 .. 10    exhibit plinth: cutaway tank (x 4.5-9.5) → neck (x 7)
 *                  → giant nozzle axis y≈5.7-7.0, tip x 7.2 → butt x 24.5
 *                  → handle internals x 17.5-21.9 → supply post x 27
 *
 * Working plain y=0 is level; relief only outside the working area.
 */
export const ZONES = {
  station: {x: -8, z: -8, w: 26, d: 20, h: 6},
  forecourt: {x: -1, z: -1, w: 14, d: 6, h: 4},
  exhibit: {x: 15.5, z: 6, w: 24, d: 8, h: 8},
};

/** Named world points the picture and tests refer to. */
export const POINTS = {
  pump: [-5.0, 1.5, -6.5],
  car: [0.5, 1.1, -6.0],
  filler: [-1.0, 1.0, -5.06],
  nozzleSide: [15.5, 6.2, 6.0],
  outlet: [7.15, 5.7, 6.0],
  hole: [7.58, 5.35, 6.28],
  venturi: [13.69, 6.19, 6.0],
  neck: [7.0, 5.9, 6.0],
  diaphragm: [18.37, 6.54, 6.0],
  spring: [19.37, 6.61, 6.0],
  valve: [21.27, 6.75, 6.0],
};

/** Wall boxes the camera must never enter (name, min, max). */
export const SOLIDS = [
  ['canopy roof', [-15.2, 4.9, -12.2], [-0.8, 5.7, -3.8]],
  ['canopy col NW', [-14.3, 0, -11.3], [-13.7, 5.0, -10.7]],
  ['canopy col NE', [-2.3, 0, -11.3], [-1.7, 5.0, -10.7]],
  ['canopy col SW', [-14.3, 0, -5.3], [-13.7, 5.0, -4.7]],
  ['canopy col SE', [-2.3, 0, -5.3], [-1.7, 5.0, -4.7]],
  ['pump 1', [-9.7, 0, -7.1], [-8.3, 2.05, -5.9]],
  ['pump 2', [-5.7, 0, -7.1], [-4.3, 2.05, -5.9]],
  ['car', [-1.9, 0, -7.05], [2.9, 1.55, -4.95]],
  ['plinth', [4.0, 0, 2.0], [27.0, 0.9, 10.0]],
  ['tank west wall', [4.5, 0.9, 3.5], [4.75, 5.0, 8.5]],
  ['tank north wall', [4.5, 0.9, 3.5], [9.5, 5.0, 3.75]],
  ['tank east wall', [9.25, 0.9, 3.5], [9.5, 5.0, 8.5]],
  ['tank floor', [4.5, 0.9, 3.5], [9.5, 1.15, 8.5]],
  ['tank top west', [4.5, 4.75, 3.5], [5.9, 5.0, 8.5]],
  ['tank top east', [8.1, 4.75, 3.5], [9.5, 5.0, 8.5]],
  ['tank top north', [5.9, 4.75, 3.5], [8.1, 5.0, 5.0]],
  ['tank top south', [5.9, 4.75, 7.0], [8.1, 5.0, 8.5]],
  ['neck north half', [5.9, 4.9, 4.9], [8.1, 7.4, 6.0]],
  ['nozzle body', [7.0, 4.9, 5.35], [24.7, 7.7, 6.65]],
  ['handle shell', [17.5, 5.6, 5.0], [21.9, 7.8, 7.0]],
  ['supply post', [26.6, 0, 4.9], [28.2, 2.6, 7.1]],
  ['street block A', [-20, 0, -23], [-4, 9, -17]],
  ['street block B', [-2, 0, -24], [16, 7, -18]],
  ['lamp post', [-13.2, 0, -12.7], [-12.8, 5.4, -12.3]],
];

/** Ground height: level working plain, gentle relief beyond it. */
export function heightAt(x, z) {
  if (x >= -45 && x <= 45 && z >= -35 && z <= 35) return 0;
  const n = (Math.sin(x * 0.11) + Math.cos(z * 0.09) + Math.sin((x + z) * 0.05)) / 3;
  return Math.max(0, n * 1.4);
}

export const MARGIN = 0.35;
export function insideSolid(point) {
  const [x, y, z] = point;
  for (const [name, min, max] of SOLIDS) {
    if (x > min[0] - MARGIN && x < max[0] + MARGIN &&
        y > min[1] - MARGIN && y < max[1] + MARGIN &&
        z > min[2] - MARGIN && z < max[2] + MARGIN) return name;
  }
  return null;
}
