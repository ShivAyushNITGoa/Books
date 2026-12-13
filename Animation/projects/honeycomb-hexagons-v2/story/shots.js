// 18 Beat-by-Beat Narration-Locked Shots (pure subject-space framing, zero dead time)
export const DURATION = 82.155;

export const SHOTS = [
  // Part 1 (0.00 - 9.56): Apiary Meadow — Honeycomb & Bee Architect
  { s: 0.00,  e: 3.20,  zone: 'meadow',    aPos: [0, 3.3, 12.5],  bPos: [0, 3.0, 9.5],   aLook: [0, 2.5, 0], bLook: [0, 2.55, 0], fov: 44 },
  { s: 3.20,  e: 6.40,  zone: 'meadow',    aPos: [-1.4, 2.7, 5.2], bPos: [1.4, 2.7, 4.9], aLook: [0, 2.55, 0], bLook: [0, 2.55, 0], fov: 38 },
  { s: 6.40,  e: 9.56,  zone: 'meadow',    aPos: [2.8, 3.7, 5.6],  bPos: [1.5, 3.5, 4.6], aLook: [2.0, 3.35, 0.7], bLook: [2.0, 3.35, 0.7], fov: 39 },

  // Part 2 (9.56 - 19.64): Geometry Workshop — Circles, Squares, Triangles vs Hexagons
  { s: 9.56,  e: 12.80, zone: 'geometry',  aPos: [48, 3.6, 11.2],  bPos: [46.5, 3.1, 8.6], aLook: [48, 2.1, 0], bLook: [47.2, 2.1, 0], fov: 44 },
  { s: 12.80, e: 16.00, zone: 'geometry',  aPos: [45.8, 2.8, 5.6], bPos: [47.0, 2.6, 5.2], aLook: [46.3, 2.0, 0.2], bLook: [46.5, 2.0, 0.2], fov: 39 },
  { s: 16.00, e: 19.64, zone: 'geometry',  aPos: [49.4, 2.9, 5.8], bPos: [50.4, 2.7, 5.4], aLook: [49.6, 2.1, 0.1], bLook: [50.0, 1.9, 0.2], fov: 40 },

  // Part 3 (19.64 - 38.77): Pantry Barn — Beeswax Cost & 3D Wax-Saving Meter
  { s: 19.64, e: 24.50, zone: 'pantry',    aPos: [98, 3.6, 12.0],  bPos: [98, 3.2, 9.6],   aLook: [98, 2.8, 0], bLook: [98, 2.8, 0], fov: 44 },
  { s: 24.50, e: 29.50, zone: 'pantry',    aPos: [101.8, 3.0, 7.6], bPos: [102.6, 2.8, 6.4], aLook: [102.4, 2.6, 0.2], bLook: [102.6, 2.6, 0.2], fov: 40 },
  { s: 29.50, e: 34.20, zone: 'pantry',    aPos: [96.2, 2.9, 6.0], bPos: [99.8, 2.9, 5.8], aLook: [98, 2.8, 0], bLook: [98, 2.8, 0], fov: 38 },
  { s: 34.20, e: 38.77, zone: 'pantry',    aPos: [99.5, 2.4, 9.2], bPos: [100.2, 3.8, 9.6], aLook: [99.2, 2.8, 0], bLook: [99.2, 2.9, 0], fov: 43 },

  // Part 4 (38.77 - 58.96): Warm Wax Physics Lab — Circles → 120° Hexagons
  { s: 38.77, e: 43.50, zone: 'waxLab',    aPos: [148, 3.5, 11.4], bPos: [148, 3.1, 8.6],  aLook: [148, 2.3, 0], bLook: [148, 2.35, 0], fov: 44 },
  { s: 43.50, e: 47.50, zone: 'waxLab',    aPos: [146.6, 2.8, 5.6], bPos: [147.8, 2.7, 5.2], aLook: [148, 2.35, 0], bLook: [148, 2.35, 0], fov: 38 },
  { s: 47.50, e: 53.50, zone: 'waxLab',    aPos: [148.2, 2.7, 5.0], bPos: [149.4, 2.8, 5.2], aLook: [148, 2.35, 0], bLook: [148, 2.35, 0], fov: 37 },
  { s: 53.50, e: 58.96, zone: 'waxLab',    aPos: [149.0, 2.8, 6.0], bPos: [148.0, 3.4, 9.4], aLook: [148, 2.35, 0], bLook: [148, 2.35, 0], fov: 42 },

  // Part 5 (58.96 - 73.48): Grand Hive Pavilion — Evolution & Engineering Perfection
  { s: 58.96, e: 64.00, zone: 'cathedral', aPos: [198, 4.0, 14.0], bPos: [198, 3.5, 10.6], aLook: [198, 3.3, -1.0], bLook: [198, 3.3, -1.0], fov: 45 },
  { s: 64.00, e: 69.00, zone: 'cathedral', aPos: [196.4, 3.6, 6.4], bPos: [199.6, 3.6, 6.2], aLook: [198, 3.4, 1.0], bLook: [198, 3.4, 1.0], fov: 39 },
  { s: 69.00, e: 73.48, zone: 'cathedral', aPos: [198, 2.6, 10.8], bPos: [198, 4.8, 12.2], aLook: [198, 3.4, -1.0], bLook: [198, 3.6, -1.0], fov: 44 },

  // Part 6 (73.48 - 82.16): Mr. Syn Plaza — Golden-Hour Mascot Logo Outro
  { s: 73.48, e: 82.16, zone: 'plaza',     aPos: [244.5, 3.4, 10.2], bPos: [247.5, 3.3, 8.6], aLook: [246, 3.2, 0], bLook: [246, 3.2, 0], fov: 42 },
];
