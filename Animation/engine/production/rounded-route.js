/** Dependency-injected Three.js route builder; no Carrington assets or coordinates.
 * Fillets stay inside the control polygon; terminal endpoints remain exact.
 * This creates geometry, not electrical/physical clearance certification.
 */
export function roundedRoute(THREE, points, {bend = .25, trimFraction = .35} = {}) {
  if (!Array.isArray(points) || points.length < 2 || points.some(p =>
    !Array.isArray(p) || p.length !== 3 || !p.every(Number.isFinite))) {
    throw new TypeError('Provide at least two finite [x,y,z] route points');
  }
  if (!Number.isFinite(bend) || bend < 0 || !Number.isFinite(trimFraction) ||
      trimFraction <= 0 || trimFraction > .5) throw new RangeError('Invalid bend or trim fraction');
  const p = points.map(a => new THREE.Vector3(...a));
  if (p.slice(1).some((v, i) => v.distanceTo(p[i]) <= 1e-9)) {
    throw new RangeError('Consecutive route points must be distinct');
  }
  const path = new THREE.CurvePath();
  let previous = p[0];
  for (let i = 1; i < p.length - 1; i++) {
    const d = Math.min(bend, p[i].distanceTo(p[i-1]) * trimFraction,
      p[i].distanceTo(p[i+1]) * trimFraction);
    if (!d) {
      path.add(new THREE.LineCurve3(previous, p[i]));
      previous = p[i];
      continue;
    }
    const before = p[i].clone().addScaledVector(p[i-1].clone().sub(p[i]).normalize(), d);
    const after = p[i].clone().addScaledVector(p[i+1].clone().sub(p[i]).normalize(), d);
    if (previous.distanceTo(before) > 1e-9) path.add(new THREE.LineCurve3(previous, before));
    path.add(new THREE.QuadraticBezierCurve3(before, p[i], after));
    previous = after;
  }
  path.add(new THREE.LineCurve3(previous, p.at(-1)));
  return path;
}
