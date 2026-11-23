/**
 * Axis-aligned enclosure slabs for the three buildings the story steps
 * inside of. Openings (doors, windows, bays) are the *absence* of a slab.
 * district.js builds meshes from this data and the continuity suite ray-
 * checks the authored camera against the very same slabs, so a wall can
 * never silently cut off a target the narration points at.
 *
 * Coordinates are building-local; `origin` lifts them into world space.
 * `glass` panes are transparent: rays pass through them (they are window
 * light, not occluders) and batch() leaves them unmerged.
 * `legacy` (7th tuple field) slabs predate this round (distillery rear and
 * original sides/posts, court back wall/portico/columns): a ray they block
 * already looks that way in the approved cut, so the suite only faults a
 * *new* slab when it is the first blocker. Legacy entries list first so a
 * grazing tie resolves in their favour.
 */
export const DISTILLERY = {
  origin: [-22, .36, -2],
  pieces: [
    [0, 3.5, -7, 16, 7, .35, 1],     // rear wall (legacy: unchanged)
    [8, 3.5, -2, .4, 7, 10, 1],      // original east wall (legacy footprint)
    [-8, 3.5, -2, .4, 7, 10, 1],     // original west wall (legacy footprint)
    [-7.4, 3, 6, .35, 6, .35, 1],    // original front post (legacy, trimmed to wall height)
    [7.4, 3, 6, .35, 6, .35, 1],     // original front post (legacy, trimmed to wall height)
    [0, 7, 6, 15, .35, .5, 1],       // original lintel (legacy, superseded: not built)
    [-8, 3, 4.5, .4, 6, 3],          // west wall carried forward to the front
    [8, 1.8, 4.4, .4, 3.6, 3.2],     // east wall under the open loading bay
    [8, 5.7, 4.4, .4, .6, 3.2],      // east wall over the bay (y5.4..6)
    [0, 5.95, 6, 14.2, .1, .35],     // thin cap over the loading door (door to y5.9)
    [-5.2, 5.25, 6, 5.6, 1.3, .35],  // west band above the window (x -8..-2.4, y4.6..5.9)
    [-7.45, 2.3, 6, 1.1, 4.6, .35],  // front west pier
    [-5.25, .6, 6, 3.3, 1.2, .35],   // sill under the west window
    [-3, 2.3, 6, 1.2, 4.6, .35],     // jamb west of the door (door x -2.4..7.6)
    [7.7, 2.15, 6, .6, 4.3, .35],    // front east pier, low so the leaving shot skims it
    [0, 6.2, -.5, 16.4, .4, 13.6],   // roof slab
  ],
  glass: [
    [-5.25, 2.9, 6, 3.3, 3.4, .08],  // west window pane
  ],
};

export const INVESTIGATION = {
  origin: [-18.5, .56, 29],
  pieces: [
    [0, 1.9, -3.5, 9, 3.8, .3],      // rear wall
    [-4.5, 1.9, 0, .3, 3.8, 7],      // west wall
    [4.5, 1.9, -2.55, .3, 3.8, 1.9], // east wall, south bay
    [4.5, .75, .2, .3, 1.5, 3.6],    // east wall sill under the window
    [4.5, 3.4, .2, .3, .8, 3.6],     // east wall header over the window
    [4.5, .6, 2.825, .3, 1.2, 1.65], // east wall under the corner light
    [4.5, 3.76, 2.825, .3, .08, 1.65], // east wall over the corner light
    [0, .55, 3.5, 9, 1.1, .3],       // north sill under the window band
    [0, 3.7, 3.5, 8.8, .2, .3],      // north header over the window band
    [0, 3.85, -2.3, 9, .18, 2.4],    // rear canopy
    [0, 3.85, 1.15, 9, .16, 4.6],    // front roof slab closing the room
  ],
  glass: [
    [0, 2.35, 3.5, 8.8, 2.5, .08],    // window band the review table shows through
    [4.5, 2.25, .2, .08, 1.5, 3.6],  // east window over the review table
    [4.5, 2.46, 2.825, .08, 2.52, 1.65], // east corner light, wrapping the corner
  ],
};

export const COURT = {
  origin: [18, .46, 35],
  pieces: [
    [0, 4, -5, 14, 8, .45, 1],       // rear wall (legacy)
    [-6, 3.5, 1, .76, 7, .76, 1],    // west column (legacy)
    [6, 3.5, 1, .76, 7, .76, 1],     // east column (legacy)
    [0, 7.3, 1, 14, .5, 2, 1],       // portico band (legacy)
    [0, 7.2, -2, 10.6, .4, 6],       // roof slab over the body of the court
    [4.5, 3.15, 4.7, 5, 6.3, .45],   // north front east of the entrance
    [-4.2, 2.5, 4.7, 4.4, 5, .45],   // north front sill west of the entrance
    [0.075, 6.225, 4.7, 3.85, .15, .45], // lintel over the entrance (x -1.85..2, y6.15..6.3)
    [2.75, 6.2, 4.7, 8.5, .2, .65],  // cornice capping the north front from the door east
    [-6.4, 2.25, -.15, .4, 4.5, 9.85], // inset west wall (keeps the sidewalk clear)
    [6.4, 2.25, -.15, .4, 4.5, 9.85],  // inset east wall
  ],
  glass: [
    [-4.2, 5.65, 4.7, 4.4, 1.3, .12],   // high north lights beside the entrance
    [-6.4, 5.7, -.15, .12, 2.4, 9.85],  // clerestory band, west side
    [6.4, 5.7, -.15, .12, 2.4, 9.85],   // clerestory band, east side
  ],
};

export const ENCLOSURES = [DISTILLERY, INVESTIGATION, COURT];
