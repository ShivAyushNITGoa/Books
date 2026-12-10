// Smoothstep easing and interpolation helpers shared across every project.
// Pure functions, no dependencies — safe to import anywhere.

/** Clamp `x` to the inclusive range [0, 1]. */
export const clamp = x => Math.max(0, Math.min(1, x));

/**
 * Smoothstep: eases `x` from 0→1 over [0,1] with a flat tangent at both ends.
 * Clamps its input, so it is safe to feed raw time deltas.
 */
export const smooth = x => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};

/** Linear interpolation: `a` at t=0, `b` at t=1. */
export const mix = (a, b, t) => a + (b - a) * t;

/**
 * Ramp `t` from `a` to `b` with smoothstep easing.
 * Returns 0 before `a`, 1 after `b`, smoothly eased between.
 */
export const ramp = (t, a, b) => smooth((t - a) / (b - a));
