// Reusable 3D Object: North & South Polar Aurora / Ozone Shield Rings
import * as THREE from '../../vendor/three.module.js';

export function createPolarAurora(radius = 2.34, color = 0x34d399) {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const north = new THREE.Mesh(new THREE.RingGeometry(radius * 0.38, radius * 0.58, 64), mat);
  north.rotation.x = Math.PI / 2; north.position.y = radius * 0.92;
  const south = new THREE.Mesh(new THREE.RingGeometry(radius * 0.38, radius * 0.58, 64), mat);
  south.rotation.x = Math.PI / 2; south.position.y = -radius * 0.92;
  group.add(north, south);
  return {
    group, mat,
    update(t, opacity = 0.55) {
      mat.opacity = opacity;
      north.rotation.z = t * 0.6;
      south.rotation.z = -t * 0.6;
    }
  };
}
