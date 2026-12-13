// Master World Map (metres: +x east, +z south, y up) — Project Pigeon Architecture
//
//  west ─────────────────────────────────────────────────────────────────── east
//  Apiary Meadow (0, 0) ──► Geometry Workshop (48, -6) ──► Pantry Barn (98, 4)
//  ──► Warm Wax Lab (148, -4) ──► Grand Hive Pavilion (198, 2) ──► Mr. Syn Plaza (246, 0)
//
// The working plain (x in [-40..290], z in [-55..55]) is strictly level (y = 0)
// so every hive, table, building, and character sits 100% grounded.

export const ZONES = {
  meadow:    { x: 0,   z: 0,  w: 36, d: 36 },
  geometry:  { x: 48,  z: -6, w: 28, d: 22 },
  pantry:    { x: 98,  z: 4,  w: 30, d: 24 },
  waxLab:    { x: 148, z: -4, w: 26, d: 22 },
  cathedral: { x: 198, z: 2,  w: 34, d: 28 },
  plaza:     { x: 246, z: 0,  w: 30, d: 30 },
};

export function heightAt(x, z) {
  // Strictly level y = 0 working plain for all grounded sets
  const dx = Math.max(0, Math.max(-35 - x, x - 285));
  const dz = Math.max(0, Math.max(-48 - z, z - 48));
  const edge = Math.hypot(dx, dz);
  if (edge <= 0) return 0;
  const hill = Math.sin(x * 0.018) * Math.cos(z * 0.018) * 6.5 + Math.sin(x * 0.04 + z * 0.03) * 2.2;
  return Math.min(28, (edge / 45) * (edge / 45) * 14 + Math.max(0, hill) * Math.min(1, edge / 25));
}
