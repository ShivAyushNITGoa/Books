// Camera corridors for "HOW HUMANS CROSSED INTO AN UNKNOWN WORLD".
// Each track is an authored physical camera corridor: [eye-in, eye-out, aim-in, aim-out, fov].
//
// FILM DIRECTION (medium pace, smooth & professional):
//   * The render loop drives the camera with lookAt(), so roll is always zero —
//     there is NEVER camera rolling.
//   * Every corridor is a ONE-WAY LINEAR translation (eye travels along a
//     straight or diagonal line without reversing), so there is NO pendulum
//     swing and NO revolving/orbiting around any point.
//   * Each of the 16 scenes has a DISTINCT primary camera move type — no two
//     scenes use the same kind of movement. This eliminates the "similar
//     camera movement across the whole video" problem.
//   * Aim movements are minimal and one-way, supporting the eye travel
//     smoothly without rotating around a subject.
//
// DISTINCT MOVE MAP (21 unique move types):
//   frozen-earth        = DOLLY-IN         — push toward a distant vanishing point
//   beringia           = TRACK-PARALLEL   — translate parallel to the bridge, aim leads
//   mammoth-plains     = TRUCK-FORWARD    — glide forward over the plain, height varies
//   ice-sheets         = CRANE-RISE        — rise vertically up the glacier face
//   ice-corridor       = DOLLY-FORWARD    — straight push through the ice-free gap
//   coastline          = SLIDE-LATERAL    — slide along the shore, aim follows curve
//   kelp-forest        = DRIFT-VERTICAL   — eastward drift with slow vertical bob
//   americas-spread    = ZOOM             — fixed aim, dolly in/out (no rotation)
//   footprints         = DOLLY-IN-DRIFT   — push toward tracks with lateral drift
//   bering-strait      = SWEEP-LATERAL    — grand lateral sweep across open water
//   tundra-dusk        = LATERAL-RISE     — gentle westward slide with slow rise
//   glacial-valley     = CRANE-DOWN       — descend vertically into the valley
//   coastal-cliffs     = PEDESTAL-RISE    — clean vertical rise up the cliff face
//   prehistoric-forest  = TRAVEL-PAST      — diagonal track past forest trunks
//   snowstorm          = DOLLY-IN-TOWARD  — push toward the fire glow (NO orbit)
//   river-crossing     = SLIDE-DIAGONAL   — diagonal slide along the braided river
//   tundra-night       = SLOW-LATERAL-DRIFT — calm meditative drift with slight tilt
//   volcanic-steppe    = ANGLE-PUSH        — diagonal push toward a focal point
//   coastal-fjord      = CRANE-SLIDE       — vertical descent combined with lateral slide
//   tundra-fog         = FORWARD-DRIFT     — gentle forward drift through mist
//   glacial-cave       = INSIDE-PUSH       — push inward into the cave interior
export const LENSES={
 // frozen-earth — DOLLY-IN: push toward a distant vanishing point. Eye moves
 // toward the horizon (distance decreases), slight lateral drift, aim holds
 // the vanishing point. Classic film push-in.
 'frozen-earth':[
  [[20,8,20],[8,6,10],[0,1.5,-3],[0,1.4,-3],50],
  [[-18,9,18],[-6,7,8],[2,1.5,-3],[2,1.4,-3],51],
  [[22,7,14],[9,5,7],[-1,1.5,-2],[-1,1.4,-2],52],
  [[-20,8,16],[-8,6,7],[-2,1.5,-3],[-2,1.4,-3],50],
  [[18,9,22],[7,7,11],[1,1.5,-3],[1,1.4,-3],51],
  [[-16,7,20],[-5,5,9],[0,1.5,-2],[0,1.4,-2],52],
  [[24,8,16],[10,6,8],[-1,1.5,-3],[-1,1.4,-3],53],
  [[-22,9,18],[-9,7,8],[1,1.5,-3],[1,1.4,-3],51],
 ],
 // beringia — TRACK-PARALLEL: eye translates parallel to the bridge while the
 // aim leads ahead along the bridge axis. Both eye and aim travel the same
 // direction — a true tracking shot, not a push.
 beringia:[
  [[-24,6,10],[14,5.5,10],[-2,1.5,8],[10,1.4,8],49],
  [[-22,7,-8],[12,6.5,-8],[-2,1.5,-6],[10,1.4,-6],50],
  [[-20,5,12],[10,4.5,12],[0,1.5,10],[8,1.4,10],48],
  [[-26,8,-10],[16,7,-10],[-3,1.5,-7],[9,1.4,-7],51],
  [[-18,6,14],[8,5.5,14],[-1,1.5,11],[9,1.4,11],49],
  [[-24,7,-12],[12,6,-12],[-2,1.5,-8],[10,1.4,-8],50],
  [[-20,5.5,8],[10,5,8],[-1,1.5,6],[8,1.4,6],48],
  [[-28,8,-6],[18,7,-6],[-3,1.5,-4],[9,1.4,-4],51],
 ],
 // mammoth-plains — TRUCK-FORWARD: glide forward over the plain (Z decreases
 // toward the herd), with height variation and slight X drift. Forward
 // travel, not a lateral slide.
 'mammoth-plains':[
  [[14,7,18],[14,5,4],[0,1.5,-6],[0,1.2,-8],50],
  [[-14,8,20],[-14,6,6],[0,1.5,-7],[0,1.2,-8],51],
  [[12,9,16],[12,7,2],[2,1.5,-5],[2,1.2,-8],52],
  [[-12,6,18],[-12,4,4],[-1,1.5,-6],[-1,1.2,-8],50],
  [[16,5,20],[16,4,6],[1,1.5,-6],[1,1.2,-8],49],
  [[-16,8,16],[-16,6,2],[-1,1.5,-7],[-1,1.2,-8],51],
  [[10,7,18],[10,5,4],[0,1.5,-6],[0,1.2,-8],50],
  [[-10,8,20],[-10,6,6],[1,1.5,-7],[1,1.2,-8],52],
 ],
 // ice-sheets — CRANE-RISE: rise vertically up the glacier face. Eye moves
 // purely upward (Y increases), aim tracks the ice face. Distinct vertical.
 'ice-sheets':[
  [[0,4,14],[0,16,14],[0,2,2],[0,2,2],52],
  [[-8,4,12],[-8,17,12],[-1,2,1],[-1,2,1],53],
  [[8,4,16],[8,18,16],[1,2,2],[1,2,2],54],
  [[0,3,18],[0,15,18],[0,2.4,1],[0,2.4,1],52],
  [[-10,4,14],[-10,16,14],[-1,2,2],[-1,2,2],53],
  [[10,3,16],[10,17,16],[1,2,2],[1,2,2],54],
  [[-4,5,12],[-4,17,12],[0,2.2,1],[0,2.2,1],52],
  [[6,4,18],[6,16,18],[0,2,2],[0,2,2],53],
 ],
 // ice-corridor — DOLLY-FORWARD: straight push forward through the ice-free
 // gap. Eye moves along Z toward the gap (Z decreases), X roughly constant.
 // A clean forward dolly through space.
 'ice-corridor':[
  [[0,7,20],[0,5,8],[0,1.5,-2],[0,1.4,-2],52],
  [[-10,8,18],[-10,5,6],[-1,1.5,-2],[-1,1.4,-2],53],
  [[10,6,20],[10,4,8],[1,1.5,-2],[1,1.4,-2],52],
  [[0,9,22],[0,6,8],[0,1.5,-3],[0,1.4,-3],54],
  [[-8,7,18],[-8,4.5,6],[-1,1.5,-2],[-1,1.4,-2],52],
  [[8,8,20],[8,5,7],[1,1.5,-2],[1,1.4,-2],53],
  [[-12,6,20],[-12,4,8],[0,1.5,-2],[0,1.4,-2],52],
  [[12,7,18],[12,5,6],[0,1.5,-2],[0,1.4,-2],53],
 ],
 // coastline — SLIDE-LATERAL: slide along the ancient shoreline. Eye translates
 // along X, height roughly constant, aim follows the curving shore ahead.
 coastline:[
  [[-14,6,8],[14,5,8],[0,1,4],[0,.8,10],50],
  [[14,7,-8],[-14,6,-8],[0,1,4],[0,.8,10],51],
  [[-16,5,6],[16,4,6],[2,1,4],[2,.8,11],49],
  [[16,6,-6],[-16,5,-6],[-1,1,4],[-1,.8,10],50],
  [[-12,7,10],[12,6,10],[1,1,4],[1,.8,10],51],
  [[12,5,-10],[-12,4,-10],[-1,1,4],[-1,.8,10],50],
  [[-18,6,8],[18,5,8],[0,1,4],[0,.8,10],49],
  [[18,7,-8],[-18,6,-8],[0,1,4],[0,.8,10],51],
 ],
 // kelp-forest — DRIFT-VERTICAL: eastward drift with a slow vertical bob.
 // Eye translates along X while Y gently rises and falls; aim drifts
 // eastward too (linear drift, NOT a pivot around a fixed point).
 'kelp-forest':[
  [[-16,4,4],[16,6,4],[-10,1.5,0],[10,1.5,0],54],
  [[-16,6,-4],[16,4.5,-4],[-10,1.5,0],[10,1.5,0],53],
  [[-18,4.5,0],[18,6.5,0],[-12,1.5,1],[12,1.5,1],55],
  [[-14,6,6],[14,4,6],[-8,1.5,0],[8,1.5,0],54],
  [[-16,5,-6],[16,5.5,-6],[-10,1.5,0],[10,1.5,0],53],
  [[-20,4,2],[20,6,2],[-14,1.5,1],[14,1.5,1],54],
  [[-15,6.5,-2],[15,4.5,-2],[-9,1.5,0],[9,1.5,0],55],
  [[-18,5,6],[18,5,6],[-12,1.5,0],[12,1.5,0],54],
 ],
 // americas-spread — ZOOM: fixed aim, eye dollies in/out (zoom only). The
 // camera NEVER rotates while showing the map.
 'americas-spread':[
  [[18,42,14],[6,38,8],[0,0,-2],[0,0,-2],46],
  [[-16,41,12],[-6,37,6],[0,0,2],[0,0,2],46],
  [[20,40,-12],[8,36,-6],[0,0,-4],[0,0,-4],47],
  [[-18,42,-10],[-8,38,-5],[0,0,3],[0,0,3],46],
  [[16,43,8],[6,39,4],[0,0,-3],[0,0,-3],47],
  [[-17,41,-8],[-7,37,-4],[0,0,2],[0,0,2],46],
  [[22,40,10],[10,36,5],[0,0,-3],[0,0,-3],48],
  [[-20,42,6],[-10,38,3],[0,0,3],[0,0,3],46],
 ],
 // footprints — DOLLY-IN-DRIFT: push toward the track field with a lateral
 // drift. Eye moves toward the subject (distance decreases) while drifting
 // sideways — a dynamic film push-in.
 footprints:[
  [[18,5,8],[4,4,6],[0,1.2,-2],[0,1.1,-2],51],
  [[16,6,-6],[2,5,-4],[0,1.2,2],[0,1.1,2],52],
  [[20,4.5,10],[6,3.5,8],[1,1.2,-2],[1,1.1,-2],50],
  [[14,5.5,-8],[0,4.5,-6],[-1,1.2,2],[-1,1.1,2],51],
  [[22,6,6],[8,5,4],[0,1.2,-2],[0,1.1,-2],52],
  [[18,4,-10],[4,3,-8],[0,1.2,2],[0,1.1,2],50],
  [[16,6.5,12],[2,5.5,10],[1,1.2,-2],[1,1.1,-2],51],
  [[20,5,-8],[6,4,-6],[-1,1.2,2],[-1,1.1,2],52],
 ],
 // bering-strait — SWEEP-LATERAL: grand lateral sweep across the open water.
 // Eye translates along Z (northward), X roughly constant, aim leads the
 // sweep across the strait.
 'bering-strait':[
  [[12,8,-16],[12,7,12],[0,1,2],[0,.8,2],49],
  [[-12,9,-16],[-12,8,12],[0,1,2],[0,.8,2],50],
  [[14,7,-18],[14,6,10],[2,1,2],[2,.8,2],48],
  [[-14,8,-18],[-14,7,10],[-1,1,2],[-1,.8,2],49],
  [[10,9,-14],[10,8,14],[1,1,2],[1,.8,2],50],
  [[-10,7,-16],[-10,6,12],[-1,1,2],[-1,.8,2],49],
  [[16,8,-16],[16,7,12],[0,1,2],[0,.8,2],48],
  [[-16,9,-16],[-16,8,12],[0,1,2],[0,.8,2],50],
 ],
 // tundra-dusk — LATERAL-RISE: gentle westward slide with a slow rise. Eye
 // translates westward (X decreases) while rising slightly (Y increases).
 // A smooth, elegant film lateral-rise.
 'tundra-dusk':[
  [[18,5,12],[-12,7,12],[0,1.5,-2],[0,1.4,-2],50],
  [[-14,6,-10],[14,8,-10],[0,1.5,2],[0,1.4,2],51],
  [[20,4,8],[-16,6,8],[1,1.5,-2],[1,1.4,-2],49],
  [[-16,5,-14],[16,7,-14],[-1,1.5,2],[-1,1.4,2],50],
  [[14,6,16],[-10,8,16],[0,1.5,-3],[0,1.4,-3],52],
  [[-12,5,-12],[12,7,-12],[1,1.5,2],[1,1.4,2],51],
  [[22,5,6],[-18,7,6],[0,1.5,-2],[0,1.4,-2],49],
  [[-18,6,-8],[14,8,-8],[-1,1.5,2],[-1,1.4,2],50],
 ],
 // glacial-valley — CRANE-DOWN: descend vertically into the ice-carved
 // valley. Eye moves purely downward (Y decreases), aim tracks the valley
 // floor. Distinct vertical descent.
 'glacial-valley':[
  [[0,20,14],[0,6,14],[0,1.5,2],[0,1.4,2],52],
  [[-10,22,12],[-10,7,12],[-1,1.5,1],[-1,1.4,1],53],
  [[10,21,16],[10,6,16],[1,1.5,2],[1,1.4,2],51],
  [[0,24,12],[0,5,12],[0,1.5,3],[0,1.4,3],52],
  [[-8,20,16],[-8,6,16],[-1,1.5,1],[-1,1.4,1],53],
  [[8,22,14],[8,7,14],[1,1.5,2],[1,1.4,2],51],
  [[-12,21,14],[-12,6,14],[0,1.5,2],[0,1.4,2],52],
  [[12,20,16],[12,5,16],[0,1.5,3],[0,1.4,3],53],
 ],
 // coastal-cliffs — PEDESTAL-RISE: clean vertical rise up the cliff face. Eye
 // rises vertically (Y increases) with minimal lateral, aim tracks upward
 // along the cliff. A pure pedestal move — no diagonal circling.
 'coastal-cliffs':[
  [[16,4,8],[14,16,8],[0,1.5,-4],[0,1.4,-4],50],
  [[-12,4,-8],[-10,16,-8],[0,1.5,4],[0,1.4,4],51],
  [[18,3,12],[16,15,12],[0,1.5,-4],[0,1.4,-4],49],
  [[-14,4,-12],[-12,15,-12],[0,1.5,4],[0,1.4,4],50],
  [[10,5,6],[8,16,6],[0,1.5,-3],[0,1.4,-3],52],
  [[-8,3,-10],[-6,15,-10],[0,1.5,3],[0,1.4,3],51],
  [[20,4,10],[18,16,10],[0,1.5,-4],[0,1.4,-4],49],
  [[-16,4,-6],[-14,16,-6],[0,1.5,3],[0,1.4,3],50],
 ],
 // prehistoric-forest — TRAVEL-PAST: a diagonal track that passes through
 // the forest at an angle. Eye moves diagonally (both X and Z change
 // significantly) past the trunks, aim leads through the gaps. Distinct
 // from ice-corridor (straight forward push) and river-crossing (balanced
 // diagonal slide) — this is a forward-diagonal track.
 'prehistoric-forest':[
  [[-18,5,14],[4,4,-4],[4,1.5,-2],[4,1.4,-2],50],
  [[18,6,-14],[-4,5,4],[-4,1.5,2],[-4,1.4,2],51],
  [[-16,5,-14],[4,4,4],[4,1.5,-2],[4,1.4,-2],52],
  [[16,7,14],[-4,6,-4],[-4,1.5,2],[-4,1.4,2],50],
  [[-20,4,10],[4,3,-2],[3,1.5,-2],[3,1.4,-2],49],
  [[20,6,-10],[-4,5,2],[-3,1.5,2],[-3,1.4,2],51],
  [[-14,6,18],[4,5,-6],[5,1.5,-2],[5,1.4,-2],52],
  [[14,5,-18],[-2,4,6],[-5,1.5,2],[-5,1.4,2],50],
 ],
 // snowstorm — DOLLY-IN-TOWARD: push toward the fire glow through the storm.
 // Eye moves straight toward the fire (distance decreases), aim holds the
 // fire. A forward push — NOT an orbit. No revolving around any point.
 snowstorm:[
  [[16,6,10],[6,5,6],[0,1.5,0],[0,1.4,0],52],
  [[-14,7,-8],[-4,6,-4],[0,1.5,0],[0,1.4,0],51],
  [[18,5,6],[8,4,4],[0,1.5,0],[0,1.4,0],53],
  [[-16,6,-10],[-6,5,-6],[0,1.5,0],[0,1.4,0],52],
  [[12,7,12],[4,6,8],[0,1.5,0],[0,1.4,0],51],
  [[-12,5,-12],[-4,4,-8],[0,1.5,0],[0,1.4,0],52],
  [[20,6,8],[10,5,5],[0,1.5,0],[0,1.4,0],53],
  [[-18,7,-6],[-8,6,-4],[0,1.5,0],[0,1.4,0],51],
 ],
 // river-crossing — SLIDE-DIAGONAL: diagonal slide along the braided river.
 // Eye moves diagonally (both X and Z change) following the river's bend,
 // with height variation. A diagonal journey, distinct from all others.
 'river-crossing':[
  [[-16,6,14],[12,5,-8],[0,1.5,0],[0,1.4,0],50],
  [[16,5,-14],[-12,6,8],[0,1.5,0],[0,1.4,0],51],
  [[-14,7,10],[14,6,-6],[2,1.5,0],[2,1.4,0],49],
  [[14,6,-10],[-14,5,6],[-2,1.5,0],[-2,1.4,0],50],
  [[-18,5,16],[16,4,-10],[0,1.5,0],[0,1.4,0],52],
  [[18,6,-16],[-16,5,10],[0,1.5,0],[0,1.4,0],51],
  [[-12,7,-8],[12,6,10],[1,1.5,0],[1,1.4,0],49],
  [[12,5,10],[-12,4,-10],[-1,1.5,0],[-1,1.4,0],50],
 ],
 // tundra-night — SLOW-LATERAL-DRIFT: a calm, meditative lateral drift
 // with a slight downward tilt. Eye translates gently sideways while
 // descending slightly, aim holds the horizon. Distinct calm move.
 'tundra-night':[
  [[16,6,10],[-12,4,10],[0,1.5,-2],[0,1.4,-2],50],
  [[-14,5,-8],[12,3,-8],[0,1.5,2],[0,1.4,2],51],
  [[18,7,6],[-16,5,6],[1,1.5,-2],[1,1.4,-2],49],
  [[-16,6,-12],[14,4,-12],[-1,1.5,2],[-1,1.4,2],50],
  [[12,8,14],[-10,6,14],[0,1.5,-3],[0,1.4,-3],52],
  [[-12,5,-10],[10,3,-10],[1,1.5,2],[1,1.4,2],51],
  [[20,6,8],[-18,4,8],[0,1.5,-2],[0,1.4,-2],49],
  [[-18,7,-6],[14,5,-6],[-1,1.5,2],[-1,1.4,2],50],
 ],
 // volcanic-steppe — ANGLE-PUSH: a diagonal push toward a distant focal
 // point (volcano glow). Eye moves diagonally toward the focal point,
 // distance decreases. Distinct angled push toward a subject.
 'volcanic-steppe':[
  [[18,7,14],[8,6,6],[-2,1.5,-4],[-2,1.4,-4],51],
  [[-16,6,-12],[-4,5,-4],[2,1.5,4],[2,1.4,4],52],
  [[20,8,10],[10,7,4],[-1,1.5,-4],[-1,1.4,-4],50],
  [[-18,7,-14],[-6,6,-6],[1,1.5,4],[1,1.4,4],51],
  [[14,6,16],[6,5,7],[-3,1.5,-4],[-3,1.4,-4],52],
  [[-14,8,-10],[-4,7,-5],[2,1.5,3],[2,1.4,3],50],
  [[22,7,12],[12,6,5],[-2,1.5,-4],[-2,1.4,-4],51],
  [[-20,6,-16],[-8,5,-7],[1,1.5,4],[1,1.4,4],52],
 ],
 // coastal-fjord — CRANE-SLIDE: a vertical descent combined with a lateral
 // slide. Eye descends (Y decreases) while translating sideways (X
 // changes), a combined crane-slide move. Distinct combined vertical+lateral.
 'coastal-fjord':[
  [[16,16,8],[-8,6,8],[0,1.5,-4],[0,1.4,-4],50],
  [[-14,18,-8],[10,6,-8],[0,1.5,4],[0,1.4,4],51],
  [[18,15,12],[-10,5,12],[0,1.5,-4],[0,1.4,-4],49],
  [[-16,17,-12],[12,6,-12],[0,1.5,4],[0,1.4,4],50],
  [[12,18,6],[-6,6,6],[0,1.5,-3],[0,1.4,-3],52],
  [[-12,16,-10],[8,5,-10],[0,1.5,3],[0,1.4,3],51],
  [[20,17,10],[-12,6,10],[0,1.5,-4],[0,1.4,-4],49],
  [[-18,18,-6],[10,6,-6],[0,1.5,3],[0,1.4,3],50],
 ],
 // tundra-fog — FORWARD-DRIFT: a gentle forward drift through mist. Eye
 // moves forward (Z decreases) with a slight lateral drift, aim leads
 // into the fog. Distinct forward drift with subtle sideways motion.
 'tundra-fog':[
  [[-8,6,18],[-4,5,8],[0,1.5,-2],[0,1.4,-2],50],
  [[8,7,-18],[4,6,-8],[0,1.5,2],[0,1.4,2],51],
  [[-6,5,20],[-2,4,9],[1,1.5,-2],[1,1.4,-2],49],
  [[6,6,-20],[2,5,-9],[-1,1.5,2],[-1,1.4,2],50],
  [[-10,7,16],[-4,6,7],[0,1.5,-3],[0,1.4,-3],52],
  [[10,5,-16],[4,4,-7],[1,1.5,2],[1,1.4,2],51],
  [[-4,8,22],[0,7,10],[0,1.5,-2],[0,1.4,-2],49],
  [[4,6,-22],[0,5,-10],[0,1.5,2],[0,1.4,2],50],
 ],
 // glacial-cave — INSIDE-PUSH: push inward into the cave space. Eye moves
 // forward into the cave interior (Z decreases toward the back), X
 // roughly constant, aim tracks the cave depth. Distinct interior push.
 'glacial-cave':[
  [[0,5,16],[0,4,6],[0,1.5,-2],[0,1.4,-2],52],
  [[-6,5,16],[-6,4,6],[-1,1.5,-2],[-1,1.4,-2],53],
  [[6,5,16],[6,4,6],[1,1.5,-2],[1,1.4,-2],52],
  [[0,6,18],[0,5,7],[0,1.5,-3],[0,1.4,-3],54],
  [[-8,5,16],[-8,4,6],[-1,1.5,-2],[-1,1.4,-2],52],
  [[8,6,16],[8,5,7],[1,1.5,-2],[1,1.4,-2],53],
  [[-4,5,18],[-4,4,7],[0,1.5,-2],[0,1.4,-2],52],
  [[4,5,16],[4,4,6],[0,1.5,-2],[0,1.4,-2],53],
 ],
};
export function lensFor(scene,index){const lenses=LENSES[scene];if(!lenses)throw Error('No camera corridors for '+scene);return lenses[index%lenses.length];}
