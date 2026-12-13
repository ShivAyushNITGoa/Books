// Master map. One continuous world at bee scale: 1 unit ≈ one bee length (≈1.4 cm).
// A wild colony hangs its combs under the long low branch of a meadow oak.
//
//            canopy (y 250–380)
//   trunk ║════════════ branch (y≈232, along +x) ═════════════╗
//  x=-64  ║ S1  S2  S3  S3b S3c  S4                            ║ decks on the branch top (y 236.2)
//         ║            ┌─────────── comb A (z=0) ───────────┐ ║
//         ║            │ honey ▸ pollen ▸ brood             │ 🍃 leaf perch (x 37, y 205)
//         ║            └──── growing edge (y≈181) ─────────┘
//   meadow: grass, giant flowers, far trees and hills, y = 0
//
// +x east (along the branch), +z towards the camera side of comb A, y up.
export const R = .5;                         // cell circumradius (pointy-top hexagons)
export const W = Math.sqrt(3) * R;           // column spacing (flat-to-flat)
export const H = 1.5 * R;                    // row spacing
export const DEPTH = .62;                    // cell depth from the midrib face
export const COMB = {x: 10, top: 229.4, hw: 22, straight: 24, round: 25};  // outline of comb A
export const BRANCH = {y: 232, x0: -66, x1: 74, r0: 3.7, r1: 2.0};
export const DECK_Y = 236.2;
export const TRUNK = {x: -66, z: 0, r: 8.5, h: 330};
export const STATIONS = {
  architect: {x: -41, z: 0, w: 8.5, d: 6},
  trials: {x: -29.5, z: 0, w: 7.5, d: 6},
  compare: {x: -18.5, z: 0, w: 7.5, d: 6},
  meter: {x: -8.5, z: 0, w: 6.5, d: 6},
  wax: {x: 1, z: 0, w: 6, d: 6},
  ruler: {x: 12, z: 0, w: 6, d: 6},
};
export const LEAF = {x: 37.2, y: 204.6, z: 1.4};
export const LOGO = {x: 10, y: 206, z: 15};

export const branchR = x => BRANCH.r0 + (BRANCH.r1 - BRANCH.r0) * Math.min(1, Math.max(0, (x - BRANCH.x0) / (BRANCH.x1 - BRANCH.x0)));
/** Half-width of comb A at height y (0 outside). Flat top, rounded tongue below. */
export function combHalfWidth(y) {
  const d = COMB.top - y;
  if (d < 0) return 0;
  if (d <= COMB.straight) return COMB.hw * (1 - .04 * d / COMB.straight);
  const u = (d - COMB.straight) / COMB.round;
  return u >= 1 ? 0 : COMB.hw * .96 * Math.sqrt(1 - u * u);
}
export const COMB_BOTTOM = COMB.top - COMB.straight - COMB.round;
/** Centre of lattice cell (col,row); row 0 is the top row. */
export function cellCenter(col, row) {
  return [COMB.x + (col + (row & 1 ? .5 : 0)) * W, COMB.top - .5 - row * H];
}
export function cellAt(x, y) {
  const row = Math.round((COMB.top - .5 - y) / H);
  return [Math.round((x - COMB.x) / W - (row & 1 ? .5 : 0)), row];
}
/** Hex distance between two lattice cells (odd-row offset coordinates). */
export function hexDistance(c1, r1, c2, r2) {
  const cube = (c, r) => { const x = c - (r - (r & 1)) / 2; return [x, r, -x - r]; };
  const a = cube(c1, r1), b = cube(c2, r2);
  return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
}
// The growing edge where cells are still round and soft (science twist).
export const BUILD = (() => { const row = Math.round((COMB.top - .5 - (COMB_BOTTOM + 3.2)) / H); return {col: 0, row}; })();
export const BUILD_RADIUS = 2;               // 19 cells
// Gap in the top-left of comb A that the "natural puzzle" pieces fill.
export const PUZZLE = (() => { const [c, r] = cellAt(-4.5, 225.2); return {col: c, row: r, radius: 2}; })();

export function heightAt() { return 0; }
// Camera collision volumes.
export const SOLIDS = [
  {name: 'comb A', x1: -13, x2: 33, y1: COMB_BOTTOM - .2, y2: COMB.top + .5, z1: -1, z2: DEPTH + .25},
  {name: 'comb B', x1: -11, x2: 31, y1: COMB_BOTTOM + 2, y2: COMB.top, z1: -4, z2: -1.6},
  {name: 'comb C', x1: -9, x2: 29, y1: COMB_BOTTOM + 5, y2: COMB.top, z1: -6.8, z2: -4.4},
  {name: 'branch', x1: BRANCH.x0, x2: BRANCH.x1, y1: BRANCH.y - 3.8, y2: DECK_Y + .1, z1: -3.8, z2: 3.8},
  {name: 'trunk', x1: TRUNK.x - 9, x2: TRUNK.x + 9, y1: -1, y2: TRUNK.h, z1: -9, z2: 9},
];

/** Every cell of comb A outside the growing-edge patch: [{col,row,x,y}] (pure; shared by picture and SFX cues). */
export function latticeCells() {
  const out = [];
  const rows = Math.floor((COMB.top - COMB_BOTTOM - .5) / H) + 1;
  for (let row = 0; row < rows; row++) {
    const [, y] = cellCenter(0, row), hw = combHalfWidth(y) - W * .5;
    if (hw <= 0) continue;
    const c0 = Math.ceil(-hw / W - (row & 1 ? .5 : 0)), c1 = Math.floor(hw / W - (row & 1 ? .5 : 0));
    for (let col = c0; col <= c1; col++) {
      if (hexDistance(col, row, BUILD.col, BUILD.row) <= BUILD_RADIUS) continue;
      out.push({col, row, x: cellCenter(col, row)[0], y});
    }
  }
  return out;
}
export const isPantry = c => c.x > 1 && c.x < 17.5 && c.y > 212.8 && c.y < 221.2;
