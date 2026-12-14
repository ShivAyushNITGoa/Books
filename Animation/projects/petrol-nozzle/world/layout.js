/**
 * Master map — one continuous DAY forecourt, metres, +x east, +z south, y up.
 * FROM SCRATCH (pass 10): new zoning around a gantry-suspended exhibit.
 *
 *   z=-24 .. -16   street + backdrop (north): glass garage west, pylon east
 *   z=-12 ..  -4   pergola canopy over two monolith pumps; fastback at (0.5,-6)
 *   z= -4 ..  1.5 open forecourt (the journey crosses it)
 *   z=  1.5 .. 10  DRUM plinth: cutaway tank (x 4.5-9.5) → neck (x 7)
 *                  → giant nozzle axis y≈5.7, tip x 7.2 → butt x 24.7
 *                  → handle internals x 17.5-21.9 → gantry legs
 *
 * Working plain y=0 is level; relief only outside the working area.
 */
export const ZONES = {
  station: {x: -8, z: -8, w: 26, d: 20, h: 6},
  forecourt: {x: -1, z: -1, w: 14, d: 6, h: 4},
  exhibit: {x: 15.5, z: 6, w: 24, d: 9, h: 9},
};

/** Named world points the picture and tests refer to. (CONTRACT — unchanged) */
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
  // pergola canopy (new: slatted roof on four graphite columns)
  ['pergola roof', [-15.0, 4.95, -12.0], [-1.0, 5.45, -4.0]],
  ['pergola col NW', [-14.2, 0, -11.2], [-13.6, 5.0, -10.6]],
  ['pergola col NE', [-2.4, 0, -11.2], [-1.8, 5.0, -10.6]],
  ['pergola col SW', [-14.2, 0, -5.4], [-13.6, 5.0, -4.8]],
  ['pergola col SE', [-2.4, 0, -5.4], [-1.8, 5.0, -4.8]],
  // monolith pumps (new slim towers)
  ['pump 1', [-9.5, 0, -6.9], [-8.5, 2.5, -6.1]],
  ['pump 2', [-5.5, 0, -6.9], [-4.5, 2.5, -6.1]],
  // emerald fastback
  ['car', [-2.1, 0, -7.15], [3.1, 1.45, -4.85]],
  // drum plinth (approximated by its bounding box; deck top y0.9)
  ['drum deck', [4.2, 0, 1.6], [26.8, 0.9, 10.4]],
  // cutaway tank (footprint is the narration contract region)
  ['tank west wall', [4.5, 0.9, 3.5], [4.75, 5.0, 8.5]],
  ['tank north wall', [4.5, 0.9, 3.5], [9.5, 5.0, 3.75]],
  ['tank east wall', [9.25, 0.9, 3.5], [9.5, 5.0, 8.5]],
  ['tank floor', [4.5, 0.9, 3.5], [9.5, 1.15, 8.5]],
  ['tank top west', [4.5, 4.75, 3.5], [5.9, 5.0, 8.5]],
  ['tank top east', [8.1, 4.75, 3.5], [9.5, 5.0, 8.5]],
  ['tank top north', [5.9, 4.75, 3.5], [8.1, 5.0, 5.0]],
  ['tank top south', [5.9, 4.75, 7.0], [8.1, 5.0, 8.5]],
  ['neck north half', [5.9, 4.9, 4.9], [8.1, 7.4, 6.0]],
  // suspended nozzle + handle (anatomy contract)
  ['nozzle body', [7.0, 4.9, 5.35], [24.7, 7.7, 6.65]],
  ['handle shell', [17.5, 5.6, 5.0], [21.9, 7.8, 7.0]],
  // gantry legs (new staging)
  ['gantry leg SW', [9.5, 0.9, 9.2], [10.1, 8.5, 9.8]],
  ['gantry leg NW', [9.5, 0.9, 2.2], [10.1, 8.5, 2.8]],
  ['gantry leg SE', [17.9, 0.9, 9.2], [18.5, 8.5, 9.8]],
  ['gantry leg NE', [17.9, 0.9, 2.2], [18.5, 8.5, 2.8]],
  // backdrop
  ['garage block', [-24, 0, -15], [-15, 7, -6]],
  ['street block B', [-2, 0, -24], [16, 7, -18]],
  ['price pylon', [7.2, 0, -16.5], [8.4, 6.4, -15.3]],
  ['lamp post', [-13.2, 0, -12.7], [-12.8, 5.4, -12.3]],
  ['fuel attendant', [-1.3, 0, -4.6], [-0.4, 1.75, -4.1]],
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
