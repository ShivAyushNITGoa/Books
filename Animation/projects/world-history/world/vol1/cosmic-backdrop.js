// Persistent vast 3D Cosmic Universe Backdrop for Volume 1 · Chapter 1
// Provides continuous 4,000-star Milky Way skybox + distant spiral galaxy sprites across 3D scenes
import * as THREE from '../../vendor/three.module.js';

export function createCosmicBackdrop3D() {
  const group = new THREE.Group();

  // 4,000-star multi-temperature deep-space skybox (O/B blue, G yellow, M red)
  const N = 4000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 60 + Math.random() * 140;
    const th = Math.random() * Math.PI * 2;
    // Concentrate 40% of stars along the Milky Way galactic band
    const ph = i < 1600 ? (Math.PI / 2 + (Math.random() - 0.5) * 0.32) : Math.acos(2 * Math.random() - 1);
    pos[i*3] = r * Math.sin(ph) * Math.cos(th);
    pos[i*3+1] = r * Math.cos(ph);
    pos[i*3+2] = r * Math.sin(ph) * Math.sin(th);
    const c = new THREE.Color().setHSL(i % 5 === 0 ? 0.6 : i % 7 === 0 ? 0.08 : 0.55, 0.45, 0.72 + Math.random() * 0.25);
    col[i*3] = c.r; col[i*3+1] = c.g; col[i*3+2] = c.b;
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const starsMat = new THREE.PointsMaterial({ size: 0.28, vertexColors: true, transparent: true, opacity: 0.88 });
  const stars = new THREE.Points(sGeo, starsMat);
  group.add(stars);

  // Subtle Milky Way dust-band glow sphere
  const bandMat = new THREE.MeshBasicMaterial({
    color: 0x1e3a8a, transparent: true, opacity: 0.08, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false
  });
  group.add(new THREE.Mesh(new THREE.SphereGeometry(120, 32, 32), bandMat));

  return {
    group,
    update(t, visible = true) {
      group.visible = visible;
      stars.rotation.y = t * 0.008;
      stars.rotation.z = 0.22;
    }
  };
}
