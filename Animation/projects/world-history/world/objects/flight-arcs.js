// Reusable 3D Object: Global Great-Circle Flight & Fiber-Optic Arc Network + Moving Airliners
import * as THREE from '../../vendor/three.module.js';

const DEFAULT_PAIRS = [
  [[40.7,-74],[51.5,-0.1]], [[51.5,-0.1],[28.6,77.2]], [[28.6,77.2],[35.7,139.7]],
  [[35.7,139.7],[37.8,-122.4]], [[40.7,-74],[-23.5,-46.6]], [[51.5,-0.1],[-33.9,18.4]],
  [[28.6,77.2],[-33.8,151.2]], [[1.3,103.8],[25.2,55.3]]
];

export function createFlightArcNetwork(radius = 2.33, pairs = DEFAULT_PAIRS) {
  const group = new THREE.Group();
  const arcMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 });
  const planeMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.95 });
  const hubMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.9 });
  const ll3 = (lat, lon, r) => {
    const ph = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180;
    return new THREE.Vector3(-r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th));
  };
  const planes = [];
  pairs.forEach(([a, b], idx) => {
    const v0 = ll3(a[0], a[1], radius), v1 = ll3(b[0], b[1], radius);
    const mid = v0.clone().add(v1).multiplyScalar(0.5).normalize().multiplyScalar(radius * 1.25);
    const curve = new THREE.QuadraticBezierCurve3(v0, mid, v1);
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(32)), arcMat));
    const h0 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), hubMat); h0.position.copy(v0);
    const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), hubMat); h1.position.copy(v1);
    const pl = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), planeMat);
    group.add(h0, h1, pl);
    planes.push({ mesh: pl, curve, phase: idx * 0.13 });
  });
  return {
    group,
    update(t, opacity = 1.0) {
      arcMat.opacity = opacity * 0.65; planeMat.opacity = opacity * 0.95; hubMat.opacity = opacity * 0.9;
      planes.forEach((p) => p.mesh.position.copy(p.curve.getPoint((t * 0.28 + p.phase) % 1)));
    }
  };
}
