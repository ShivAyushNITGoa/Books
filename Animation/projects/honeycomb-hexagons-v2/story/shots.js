// 18 Beat-by-Beat Narration-Locked Shots (pure subject-space framing, zero dead time)
export const DURATION = 82.155;

export const SHOTS = [
  // Part 1 (0.00 - 9.56): Apiary Meadow — Honeycomb & Bee Architect
  { s: 0.00,  e: 3.20,  zone: 'meadow',    aPos: [0, 3.3, 12.5],  bPos: [0, 3.0, 9.5],   aLook: [0, 2.5, 0], bLook: [0, 2.55, 0], fov: 44 },
  { s: 3.20,  e: 6.40,  zone: 'meadow',    aPos: [-1.4, 2.7, 5.2], bPos: [1.4, 2.7, 4.9], aLook: [0, 2.55, 0], bLook: [0, 2.55, 0], fov: 38 },
  { s: 6.40,  e: 9.56,  zone: 'meadow',    aPos: [2.8, 3.7, 5.6],  bPos: [1.5, 3.5, 4.6], aLook: [2.0, 3.35, 0.7], bLook: [2.0, 3.35, 0.7], fov: 39 },

  // Part 2 (9.56 - 19.64): Carpentry & Geometry Workbench (drafting board + sliding tiles)
  { s: 9.56,  e: 12.80, zone: 'geometry',  aPos: [48, 3.3, 9.8],   bPos: [47.2, 2.8, 7.6], aLook: [48, 2.0, -0.2], bLook: [47.4, 2.0, -0.2], fov: 44 },
  { s: 12.80, e: 16.00, zone: 'geometry',  aPos: [45.6, 2.6, 4.8], bPos: [46.6, 2.4, 4.4], aLook: [46.1, 2.1, -0.2], bLook: [46.3, 2.0, -0.2], fov: 39 },
  { s: 16.00, e: 19.64, zone: 'geometry',  aPos: [49.4, 2.7, 5.0], bPos: [50.4, 2.4, 4.6], aLook: [49.6, 2.0, -0.1], bLook: [50.1, 1.7, 0.2], fov: 40 },

  // Part 3 (19.64 - 38.77): Honey-House Extraction & 1:8 Wax-vs-Honey-Jars Balance Scale
  { s: 19.64, e: 24.50, zone: 'pantry',    aPos: [98, 3.4, 10.6],  bPos: [97.6, 2.6, 7.6], aLook: [98, 2.3, 0.4], bLook: [97.5, 1.8, 1.6], fov: 44 },
  { s: 24.50, e: 29.50, zone: 'pantry',    aPos: [96.6, 2.2, 5.2], bPos: [98.8, 2.2, 5.0], aLook: [97.5, 1.6, 1.8], bLook: [97.8, 1.6, 1.8], fov: 39 },
  { s: 29.50, e: 34.20, zone: 'pantry',    aPos: [101.6, 3.0, 6.8], bPos: [102.4, 2.8, 5.8], aLook: [102.4, 2.7, 0.2], bLook: [102.6, 2.7, 0.2], fov: 40 },
  { s: 34.20, e: 38.77, zone: 'pantry',    aPos: [98.5, 2.4, 8.6], bPos: [99.2, 3.6, 9.2], aLook: [98.5, 2.6, 0.0], bLook: [98.8, 2.8, 0.0], fov: 43 },

  // Part 4 (38.77 - 58.96): Warm-Hive Observation Box & Brass Heat Lamp
  { s: 38.77, e: 43.50, zone: 'waxLab',    aPos: [148, 3.4, 10.0], bPos: [148, 2.9, 7.6],  aLook: [148, 2.5, 0], bLook: [148, 2.5, 0], fov: 44 },
  { s: 43.50, e: 47.50, zone: 'waxLab',    aPos: [146.8, 2.8, 5.0], bPos: [147.8, 2.6, 4.6], aLook: [148, 2.4, 0], bLook: [148, 2.4, 0], fov: 38 },
  { s: 47.50, e: 53.50, zone: 'waxLab',    aPos: [148.2, 2.6, 4.5], bPos: [149.2, 2.7, 4.7], aLook: [148, 2.4, 0], bLook: [148, 2.4, 0], fov: 37 },
  { s: 53.50, e: 58.96, zone: 'waxLab',    aPos: [148.8, 2.8, 5.4], bPos: [148.0, 3.4, 8.8], aLook: [148, 2.5, 0], bLook: [148, 2.5, 0], fov: 42 },

  // Part 5 (58.96 - 73.48): Grand Hive Pavilion — Evolution & Engineering Perfection
  { s: 58.96, e: 64.00, zone: 'cathedral', aPos: [198, 4.0, 14.0], bPos: [198, 3.5, 10.6], aLook: [198, 3.3, -1.0], bLook: [198, 3.3, -1.0], fov: 45 },
  { s: 64.00, e: 69.00, zone: 'cathedral', aPos: [196.4, 3.6, 6.4], bPos: [199.6, 3.6, 6.2], aLook: [198, 3.4, 1.0], bLook: [198, 3.4, 1.0], fov: 39 },
  { s: 69.00, e: 73.48, zone: 'cathedral', aPos: [198, 2.6, 10.8], bPos: [198, 4.8, 12.2], aLook: [198, 3.4, -1.0], bLook: [198, 3.6, -1.0], fov: 44 },

  // Part 6 (73.48 - 82.16): Mr. Syn Plaza — Golden-Hour Mascot Logo Outro
  { s: 73.48, e: 82.16, zone: 'plaza',     aPos: [244.5, 3.4, 10.2], bPos: [247.5, 3.3, 8.6], aLook: [246, 3.2, 0], bLook: [246, 3.2, 0], fov: 42 },
];
