// Master map (metres; +x right, +y up, +z toward the viewer). One free-standing snack machine
// in an office break room; its front face sits on z = 0, centred on x = 0.
//
//            back wall z = -3.2
//   ┌─────────────────────────────────────────┐
//   │  plant   [ water cooler ]   notice board │
//   │                                          │
//   │        ┌──────── machine ───────┐        │
//   │        │ glass  A..E │ pay col. │        │   x -0.55 .. +0.55, z -0.85 .. 0
//   │        └────────────────────────┘        │
//   │                customer (z ≈ +0.55)      │
//   └─────────────────────────────────────────┘
export const FLOOR_Y = 0;
export const ROOM = {x0: -5, x1: 5, z0: -3.2, z1: 6, h: 3.1};
export const M = {x0: -.55, x1: .55, z0: -.85, z1: 0, h: 1.85, base: .12};
// glass window + interior
export const GLASS = {x0: -.5, x1: .2, y0: .55, y1: 1.78, z: -.016};
export const TRAY = {x0: -.49, x1: .19, z0: -.74, z1: -.12, t: .012};
export const ROWS = {A: 1.56, B: 1.33, C: 1.10, D: .87, E: .64};          // tray top surfaces
export const LANES = [-.405, -.235, -.065, .105];                          // lane centre x (1..4)
// Coil loops are wide enough to pass AROUND the products (as in real machines): r 76 mm, 2.8 mm clear of
// the lane dividers; the coil rests on the tray (lift = r + wire radius + 0.8 mm).
export const SPIRAL = {r: .076, tube: .0042, z0: -.725, z1: -.13, lift: .081};
export const MOTOR_Z = -.775;
export const HERO = {row: 'B', lane: 2};          // "B3": the selection the customer buys
export const STUCK = {row: 'B', lane: 3};         // "B4": the bag that hangs on for dear life
// pay column (front face z = 0)
export const COL = {x0: .24, x1: .52};
export const PAY = {
  display: [.38, 1.665], card: [.38, 1.475], keypad: [.38, 1.235],
  coin: [.305, 1.065], bill: [.43, 1.065], ret: [.38, .80],
};
// delivery: the falling bag drops down the gap in front of the trays (through the infrared beams just
// under row E), lands on the padded delivery chute — a ramp that slopes DOWN toward the pickup flap —
// topples onto its back and slides forward until it rests against the flap
export const GAP_Z = -.072;
export const CHUTE = {zTop: -.55, yTop: .38, zBot: -.012, yBot: .16, x0: -.47, x1: .17};
export const BEAM = {y: .585, z: -.07, x0: -.485, x1: .185, count: 7, dy: .0};
export const BIN = {x0: -.46, x1: .16, y0: .14, y1: .44};                 // the front flap
// boxes the camera must never enter (room shell only — the machine is x-rayed when we fly inside)
export const SOLIDS = [
  {name: 'back wall', x1: -9, x2: 9, y1: -1, y2: 9, z1: -9, z2: ROOM.z0 + .02},
  {name: 'floor', x1: -9, x2: 9, y1: -9, y2: .03, z1: -9, z2: 9},
];
export const heightAt = () => FLOOR_Y;
export const laneX = i => LANES[i];
export const spiralAxis = (row, lane) => [LANES[lane], ROWS[row] + SPIRAL.lift];
