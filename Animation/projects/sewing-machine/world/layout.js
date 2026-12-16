// Master map (metres, REAL scale; +x right, +y up, +z toward the sewer). A household lockstitch machine
// stands on a workshop table; the sewer sits in front (+z) and the fabric is fed AWAY from them (-z).
//
//                 spool pin        thread guides
//            ┌──────────────── arm ───────────────┬─ handwheel (x≈0.22)
//      head  │ take-up · tension discs            │
//  (needle   │                                    │ pillar (belt down to the lower shaft)
//   x=-0.12) └─┬──── presser foot / needle ───────┤
//   ═══════════╧══ needle plate ═══ bed (y .74–.795) ═══════════════
//               rotary hook + bobbin case + feed dogs live under the plate
// the machine is set into a sewing cabinet: the bed is flush with the table top, so fabric lies flat on both
export const TABLE = {y: .795, x0: -.62, x1: .62, z0: -.55, z1: .55, thick: .035};
export const BED_Y = .795;                                   // top of the bed = top of the needle plate
export const BED = {x0: -.215, x1: .215, z0: -.085, z1: .085, y0: .74, y1: BED_Y};
export const ARM = {x0: -.15, x1: .2, y0: .985, y1: 1.07, z0: -.044, z1: .044};
export const HEAD = {x0: -.158, x1: -.06, y0: .868, y1: 1.07, z0: -.05, z1: .05};
export const PILLAR = {x0: .125, x1: .2, z0: -.052, z1: .052};
export const N = [-.12, BED_Y, 0];                          // needle axis (x, plate top, z)
export const SHAFT_Y = 1.02;                                // upper (main) shaft
export const LOWER_Y = .765;                                // lower shaft
export const CRANK = {x: N[0] + .012, r: .012, link: .07};  // needle-bar crank: radius = half the stroke (24 mm)
export const NEEDLE = {len: .038, r: .00048, shankR: .0009, shankLen: .014, eye: .0018, eyeLen: .0011, offset: .1591};
// fabric: two pieces (denim on top, mustard cotton below), each 1.2 mm, fed -z by one stitch length per stitch
export const FAB = {layer: .0012, x0: -.235, x1: -.012, z0: -.04, z1: .56, L: .003};
export const FAB_TOP = BED_Y + 2 * FAB.layer, FAB_MID = BED_Y + FAB.layer;
// thread: drawn a little thicker than life so it reads on a phone (0.44 mm)
export const THREAD = {r: .00022, upper: 0xff4b5c, bobbin: 0x2f86ff};
// stitch geometry inside the fabric (lockstitch interlock: a U of upper thread linked with an ∩ of bobbin thread)
export const LOCK = {a: .00062, b: .00045, ab: .00066};
// rotary hook (axis vertical) + bobbin case, under the needle plate. The hook point passes 0.6 mm behind the
// needle centre (through the scarf) when the needle has risen ~2.3 mm from the bottom of its stroke.
export const HOOK = {R: .0115, cx: N[0], cz: N[2] - .0006 - .0115, pointY: BED_Y - .0105, wallR0: .0136, wallR1: .0152,
  y0: BED_Y - .0172, y1: BED_Y - .0078, ratio: 2};
export const CASE = {r: .0091, y0: BED_Y - .0150, y1: BED_Y - .0066};
export const BOBBIN = {r: .0083, y0: BED_Y - .0142, y1: BED_Y - .0074};
// feed dogs: two toothed bars either side of the needle hole
export const DOGS = {xs: [N[0] - .0047, N[0] + .0047], len: .017, w: .0022, h: .0032, zc: N[2] + .0012, rest: BED_Y - .0026, lift: .0031};
export const FOOT = {x: N[0], z0: N[2] - .0125, z1: N[2] + .0105, w: .017, barZ: -.0085};
// upper thread path (front of the head) — fixed guides; take-up eye + needle are animated
export const SPOOL = {x: .085, y: ARM.y1, z: -.004, r: .0155, h: .052};
export const GUIDE = {
  top: [.005, ARM.y1 + .009, -.002],
  pre: [N[0] + .052, ARM.y1 + .005, .049],
  discs: [N[0] + .046, .99, .057],
  check: [N[0] + .04, .968, .059],
  low: [N[0] + .006, .884, .052],
};
export const TAKEUP = {x: N[0] + .016, z: .061, y0: .993, y1: 1.043, pivot: [N[0] + .046, 1.018, .05]};
export const HANDWHEEL = {x: .222, r: .046};
export const MOTOR = {x0: .1, x1: .18, y: .905, z: -.078, r: .023, pulleyX: .207, pulleyR: .0065, wheelPulleyR: .03};
export const PEDAL = {x: .1, z: .62};
export const SEWER = {x: -.08, z: .56};
// boxes the camera must never enter
export const SOLIDS = [
  {name: 'floor', x1: -9, x2: 9, y1: -9, y2: .03, z1: -9, z2: 9},
  {name: 'table', x1: TABLE.x0, x2: TABLE.x1, y1: .04, y2: .735, z1: TABLE.z0, z2: TABLE.z1},
  {name: 'table top', x1: TABLE.x0, x2: TABLE.x1, y1: .735, y2: TABLE.y, z1: BED.z1, z2: TABLE.z1},
  {name: 'table top back', x1: TABLE.x0, x2: TABLE.x1, y1: .735, y2: TABLE.y, z1: TABLE.z0, z2: BED.z0},
  {name: 'back wall', x1: -9, x2: 9, y1: -1, y2: 9, z1: -9, z2: -1.55},
];
export const heightAt = () => 0;
