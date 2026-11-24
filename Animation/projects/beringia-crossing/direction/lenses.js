// Camera corridors for "HOW HUMANS CROSSED INTO AN UNKNOWN WORLD".
// Each track is an authored physical camera corridor: [eye-in, eye-out, aim-in, aim-out, fov].
//
// Direction design (fast pace, but smooth and professional; NO camera rolling,
// NO pendulum):
//   * The render loop drives the camera with lookAt(), so roll is always zero —
//     there is never any camera rolling.
//   * Every corridor is a one-way monotonic move (eye travels from `eye-in` to
//     `eye-out` without reversing), so there is no pendulum swing within a shot.
//   * Each scene has its OWN unique primary motion direction (a distinct compass
//     axis + movement type), so no two scenes move the camera the same way.
//   * Timeline SPEED_SCALE keeps travel short and smooth within each short shot.
//
// Primary motion map:
//   frozen-earth   = dolly-in SE across the frozen tundra
//   beringia       = follow E along the land bridge
//   mammoth-plains = truck N across the grazing herds
//   ice-sheets     = crane-rise V up the glacier face
//   ice-corridor   = dolly-in S through the ice-free gap
//   coastline      = follow S along the ancient shore
//   kelp-forest    = glide E through the underwater kelp
//   americas-spread = zoom (fixed aim, NO rotation)
//   footprints     = dolly-in W across the tracks
//   bering-strait  = sweep N across the modern strait
export const LENSES={
 // frozen-earth — DOLLY-IN SE across the frozen tundra. Eight SE pushes from
 // different heights and framings, all travelling SE toward a fixed vanishing point.
 'frozen-earth':[
  [[16,7,16],[4,5,4],[0,1.5,-2],[0,1.4,-2],50],
  [[-14,8,14],[-2,6,2],[2,1.5,-2],[2,1.4,-2],51],
  [[18,9,10],[6,7,2],[1,1.5,-1],[1,1.4,-1],52],
  [[-16,7,12],[-4,5,0],[-1,1.5,-2],[-1,1.4,-2],50],
  [[12,6,18],[2,4,6],[0,1.5,-3],[0,1.4,-3],51],
  [[-12,8,16],[-2,6,4],[2,1.4,-1],[2,1.3,-1],52],
  [[20,8,8],[8,6,0],[-1,1.5,-2],[-1,1.4,-2],53],
  [[-18,7,10],[-6,5,-2],[0,1.5,-1],[0,1.4,-1],51],
 ],
 // beringia — FOLLOW E along the land bridge. Eye+aim translate east along the
 // bridge from different sides and heights; every corridor travels E.
 beringia:[
  [[-22,6,12],[12,5.5,12],[0,1.5,8],[8,1.4,8],49],
  [[-20,7,-10],[14,6.5,-10],[0,1.5,-6],[8,1.4,-6],50],
  [[-18,5,8],[10,4.5,8],[2,1.5,6],[10,1.4,6],48],
  [[-24,8,-8],[16,7,-8],[-1,1.5,-5],[7,1.4,-5],51],
  [[-16,6,14],[8,5.5,14],[1,1.5,9],[9,1.4,9],49],
  [[-22,7,-14],[12,6,-14],[0,1.5,-9],[8,1.4,-9],50],
  [[-20,5.5,10],[10,5,10],[-1,1.5,7],[9,1.4,7],48],
  [[-26,8,-6],[18,7,-6],[1,1.5,-4],[9,1.4,-4],51],
 ],
 // mammoth-plains — TRUCK N across the grazing herds. Northward glides over the
 // plain from different directions and heights; every corridor travels N.
 'mammoth-plains':[
  [[14,6,14],[14,5,-6],[0,1.5,0],[0,1.2,-8],50],
  [[-14,7,12],[-14,6,-8],[0,1.5,0],[0,1.2,-8],51],
  [[12,8,16],[12,7,-4],[2,1.5,0],[2,1.2,-9],52],
  [[-12,6,14],[-12,5,-6],[-1,1.5,0],[-1,1.2,-8],50],
  [[16,5,12],[16,4,-8],[1,1.5,0],[1,1.2,-8],49],
  [[-16,7,16],[-16,6,-4],[-1,1.5,0],[-1,1.2,-9],51],
  [[10,6.5,14],[10,5.5,-6],[0,1.5,0],[0,1.2,-8],50],
  [[-10,7.5,15],[-10,6.5,-5],[1,1.5,0],[1,1.2,-8],52],
 ],
 // ice-sheets — CRANE-RISE V up the glacier face. Eye rises vertically up the
 // ice wall from different positions; aim tracks the ice face. Vertically
 // dominant rise, distinct from every other scene.
 'ice-sheets':[
  [[0,4,14],[0,14,14],[0,2,2],[0,2,2],52],
  [[-8,4,12],[-8,15,12],[-1,2,1],[-1,2,1],53],
  [[8,4,16],[8,16,16],[1,2,2],[1,2,2],54],
  [[0,3,18],[0,13,18],[0,2.4,1],[0,2.4,1],52],
  [[-10,4,14],[-10,14,14],[-1,2,2],[-1,2,2],53],
  [[10,3,16],[10,15,16],[1,2,2],[1,2,2],54],
  [[-4,5,12],[-4,15,12],[0,2.2,1],[0,2.2,1],52],
  [[6,4,18],[6,14,18],[0,2,2],[0,2,2],53],
 ],
 // ice-corridor — DOLLY-IN S through the ice-free gap. Push south through the
 // corridor between the ice sheets from different entry points and heights.
 'ice-corridor':[
  [[0,7,18],[0,5,6],[0,1.5,-2],[0,1.4,-2],52],
  [[-10,8,16],[-10,5,4],[-1,1.5,-2],[-1,1.4,-2],53],
  [[10,6,18],[10,4,6],[1,1.5,-2],[1,1.4,-2],52],
  [[0,9,20],[0,6,6],[0,1.5,-3],[0,1.4,-3],54],
  [[-8,7,16],[-8,4.5,4],[-1,1.5,-2],[-1,1.4,-2],52],
  [[8,8,18],[8,5,5],[1,1.5,-2],[1,1.4,-2],53],
  [[-12,6,18],[-12,4,6],[0,1.5,-2],[0,1.4,-2],52],
  [[12,7,16],[12,5,4],[0,1.5,-2],[0,1.4,-2],53],
 ],
 // coastline — FOLLOW S along the ancient shore. Eye+aim translate south along
 // the curving shoreline from different heights and sides.
 coastline:[
  [[12,6,-12],[12,5,12],[0,1,4],[0,.8,10],50],
  [[-12,7,-10],[-12,6,14],[0,1,4],[0,.8,10],51],
  [[14,5,-14],[14,4,10],[2,1,4],[2,.8,11],49],
  [[-14,6,-12],[-14,5,12],[-1,1,4],[-1,.8,10],50],
  [[10,7,-16],[10,6,8],[1,1,4],[1,.8,10],51],
  [[-10,5,-14],[-10,4,12],[-1,1,4],[-1,.8,10],50],
  [[16,6,-12],[16,5,10],[0,1,4],[0,.8,10],49],
  [[-16,7,-14],[-16,6,12],[0,1,4],[0,.8,10],51],
 ],
 // kelp-forest — GLIDE E through the underwater kelp. Level eastward drifts
 // through the kelp canopy from different heights; aim tracks the kelp rows.
 'kelp-forest':[
  [[-16,5,4],[16,5,4],[0,1.5,0],[0,1.5,0],54],
  [[-16,4.5,-4],[16,4.5,-4],[0,1.5,0],[0,1.5,0],53],
  [[-18,6,0],[18,6,0],[0,1.5,1],[0,1.5,1],55],
  [[-14,4,6],[14,4,6],[0,1.5,0],[0,1.5,0],54],
  [[-16,5.5,-6],[16,5.5,-6],[0,1.5,0],[0,1.5,0],53],
  [[-20,4.5,2],[20,4.5,2],[0,1.5,1],[0,1.5,1],54],
  [[-15,6,-2],[15,6,-2],[0,1.5,0],[0,1.5,0],55],
  [[-18,5,6],[18,5,6],[0,1.5,0],[0,1.5,0],54],
 ],
 // americas-spread — ZOOM. Fixed aim; eye dollies in/out (zoom only). The
 // camera NEVER rotates while showing the map.
 'americas-spread':[
  [[16,40,14],[6,36,8],[0,0,-2],[0,0,-2],46],
  [[-14,39,12],[-6,35,6],[0,0,2],[0,0,2],46],
  [[18,38,-12],[8,34,-6],[0,0,-4],[0,0,-4],47],
  [[-16,40,-10],[-8,36,-5],[0,0,3],[0,0,3],46],
  [[14,41,8],[6,37,4],[0,0,-3],[0,0,-3],47],
  [[-15,39,-8],[-7,35,-4],[0,0,2],[0,0,2],46],
  [[20,38,10],[10,34,5],[0,0,-3],[0,0,-3],48],
  [[-18,40,6],[-10,36,3],[0,0,3],[0,0,3],46],
 ],
 // footprints — DOLLY-IN W across the tracks. Westward pushes across the
 // footprint field from different entry points and heights.
 footprints:[
  [[16,5,6],[-4,4,6],[0,1.2,-2],[0,1.1,-2],51],
  [[14,6,-4],[-2,5,-4],[0,1.2,2],[0,1.1,2],52],
  [[18,4.5,8],[-6,3.5,8],[1,1.2,-2],[1,1.1,-2],50],
  [[12,5.5,-6],[0,4.5,-6],[-1,1.2,2],[-1,1.1,2],51],
  [[20,6,4],[-8,5,4],[0,1.2,-2],[0,1.1,-2],52],
  [[16,4,-8],[-4,3,-8],[0,1.2,2],[0,1.1,2],50],
  [[14,6.5,10],[-2,5.5,10],[1,1.2,-2],[1,1.1,-2],51],
  [[18,5,-6],[-6,4,-6],[-1,1.2,2],[-1,1.1,2],52],
 ],
// bering-strait — SWEEP N across the modern strait. Grand northward slide
// across the open water from different start points and heights.
 'bering-strait':[
  [[12,8,-14],[12,7,14],[0,1,2],[0,.8,2],49],
  [[-12,9,-14],[-12,8,14],[0,1,2],[0,.8,2],50],
  [[14,7,-16],[14,6,12],[2,1,2],[2,.8,2],48],
  [[-14,8,-16],[-14,7,12],[-1,1,2],[-1,.8,2],49],
  [[10,9,-12],[10,8,14],[1,1,2],[1,.8,2],50],
  [[-10,7,-14],[-10,6,12],[-1,1,2],[-1,.8,2],49],
  [[16,8,-14],[16,7,12],[0,1,2],[0,.8,2],48],
  [[-16,9,-14],[-16,8,14],[0,1,2],[0,.8,2],50],
 ],
 // tundra-dusk — GLIDE W across the twilight tundra. Westward drifts along
 // the aurora-lit plain at varying heights; distinct from all others.
 'tundra-dusk':[
  [[16,6,12],[-14,5,12],[0,1.5,-2],[0,1.4,-2],50],
  [[-12,7,-10],[14,6,-10],[0,1.5,2],[0,1.4,2],51],
  [[18,5,8],[-16,4,8],[1,1.5,-2],[1,1.4,-2],49],
  [[-14,6,-14],[16,5,-14],[-1,1.5,2],[-1,1.4,2],50],
  [[12,7,16],[-10,6,16],[0,1.5,-3],[0,1.4,-3],52],
  [[-10,5,-12],[12,4,-12],[1,1.5,2],[1,1.4,2],51],
  [[20,6,6],[-18,5,6],[0,1.5,-2],[0,1.4,-2],49],
  [[-16,7,-8],[14,6,-8],[-1,1.5,2],[-1,1.4,2],50],
 ],
 // glacial-valley — CRANE-DOWN V down into the ice valley. Eye descends
 // vertically into the carved valley from different positions; distinct.
 'glacial-valley':[
  [[0,18,14],[0,6,14],[0,1.5,2],[0,1.4,2],52],
  [[-10,20,12],[-10,7,12],[-1,1.5,1],[-1,1.4,1],53],
  [[10,19,16],[10,6,16],[1,1.5,2],[1,1.4,2],51],
  [[0,22,12],[0,5,12],[0,1.5,3],[0,1.4,3],52],
  [[-8,18,16],[-8,6,16],[-1,1.5,1],[-1,1.4,1],53],
  [[8,20,14],[8,7,14],[1,1.5,2],[1,1.4,2],51],
  [[-12,19,14],[-12,6,14],[0,1.5,2],[0,1.4,2],52],
  [[12,18,16],[12,5,16],[0,1.5,3],[0,1.4,3],53],
 ],
 // coastal-cliffs — TILT-UP NW up the cliff face. Eye rises along the cliff
 // edge toward the horizon; distinct vertical-diagonal rise.
 'coastal-cliffs':[
  [[16,4,8],[-14,14,8],[-2,1.5,-4],[-2,1.4,-4],50],
  [[-12,4,-8],[14,14,-8],[2,1.5,4],[2,1.4,4],51],
  [[18,3,12],[-16,13,12],[-1,1.5,-4],[-1,1.4,-4],49],
  [[-14,4,-12],[16,15,-12],[1,1.5,4],[1,1.4,4],50],
  [[10,5,6],[-8,14,6],[-2,1.5,-3],[-2,1.4,-3],52],
  [[-8,3,-10],[10,13,-10],[2,1.5,3],[2,1.4,3],51],
  [[20,4,10],[-18,14,10],[-1,1.5,-4],[-1,1.4,-4],49],
  [[-16,4,-6],[14,15,-6],[1,1.5,3],[1,1.4,3],50],
 ],
 // prehistoric-forest — DOLLY-IN NE through the forest. Push northeast
 // through the dense trunks from different angles; distinct diagonal.
 'prehistoric-forest':[
  [[-14,5,16],[6,4,4],[4,1.5,-2],[4,1.4,-2],50],
  [[16,6,-14],[-6,5,-4],[-4,1.5,2],[-4,1.4,2],51],
  [[-12,5,-16],[4,4,-4],[4,1.5,-2],[4,1.4,-2],52],
  [[14,7,14],[-4,6,4],[-4,1.5,2],[-4,1.4,2],50],
  [[-16,4,10],[6,3,2],[3,1.5,-2],[3,1.4,-2],49],
  [[12,6,-10],[-4,5,0],[-3,1.5,2],[-3,1.4,2],51],
  [[-10,6,18],[4,5,6],[5,1.5,-2],[5,1.4,-2],52],
  [[10,5,-18],[-2,4,-6],[-5,1.5,2],[-5,1.4,2],50],
 ],
 // snowstorm — SLOW ORBIT around the fire. Eye circles the fire glow in a
 // wide one-way arc (never reversing within a shot); distinct rotational.
 snowstorm:[
  [[10,5,8],[-8,5,8],[0,1.5,0],[0,1.4,0],52],
  [[-8,5,-8],[10,5,-8],[0,1.5,0],[0,1.4,0],51],
  [[8,6,10],[-10,6,10],[0,1.5,0],[0,1.4,0],53],
  [[-10,4,-10],[8,4,-10],[0,1.5,0],[0,1.4,0],52],
  [[6,7,8],[-8,7,8],[0,1.5,0],[0,1.4,0],51],
  [[-6,5,-8],[10,5,-8],[0,1.5,0],[0,1.4,0],52],
  [[12,5,6],[-8,5,6],[0,1.5,0],[0,1.4,0],53],
  [[-12,6,-6],[8,6,-6],[0,1.5,0],[0,1.4,0],51],
 ],
 // river-crossing — FOLLOW EW along the river. Eye travels east-west along
 // the braided river from different banks; distinct horizontal transit.
 'river-crossing':[
  [[-16,6,12],[16,5,12],[0,1.5,0],[0,1.4,0],50],
  [[16,5,-12],[-16,4,-12],[0,1.5,0],[0,1.4,0],51],
  [[-14,7,8],[14,6,8],[2,1.5,0],[2,1.4,0],49],
  [[14,6,-8],[-14,5,-8],[-2,1.5,0],[-2,1.4,0],50],
  [[-18,5,16],[18,4,16],[0,1.5,0],[0,1.4,0],52],
  [[18,6,-16],[-18,5,-16],[0,1.5,0],[0,1.4,0],51],
  [[-12,7,-10],[12,6,-10],[1,1.5,0],[1,1.4,0],49],
  [[12,5,10],[-12,4,10],[-1,1.5,0],[-1,1.4,0],50],
 ],
};
export function lensFor(scene,index){const lenses=LENSES[scene];if(!lenses)throw Error('No camera corridors for '+scene);return lenses[index%lenses.length];}
