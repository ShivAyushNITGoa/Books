// Reusable 3D Object: 4,000-Star 3-Arm Logarithmic Spiral Milky Way Galaxy + Solar System Marker
import * as THREE from '../../vendor/three.module.js';

export function createMilkyWayGalaxy(starCount = 4000, radius = 8.5) {
  const group = new THREE.Group();
  const pos = new Float32Array(starCount * 3), col = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const arm = i % 3;
    const r = Math.pow(Math.random(), 0.75) * radius;
    const spin = r * 0.65;
    const a = (arm / 3) * Math.PI * 2 + spin + (Math.random() - 0.5) * 0.55;
    pos[i*3] = Math.cos(a) * r;
    pos[i*3+1] = (Math.random() - 0.5) * (0.55 * Math.exp(-r / 3.5) + 0.12);
    pos[i*3+2] = Math.sin(a) * r;
    const c = new THREE.Color().setHSL(r < 2.2 ? 0.11 : 0.58 + Math.random() * 0.08, 0.75, r < 2.2 ? 0.78 : 0.62);
    col[i*3] = c.r; col[i*3+1] = c.g; col[i*3+2] = c.b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const stars = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.11, vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending }));
  const bulge = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending })
  );
  const solarMarker = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfde047 }));
  solarMarker.position.set(radius * 0.52, 0.08, radius * 0.22);
  group.add(stars, bulge, solarMarker);
  return {
    group,
    update(t) {
      group.rotation.y = t * 0.08;
      solarMarker.scale.setScalar(1 + Math.sin(t * 6) * 0.25);
    }
  };
}
