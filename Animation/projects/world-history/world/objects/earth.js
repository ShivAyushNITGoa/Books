// Reusable 3D Object: 8K NASA Earth (surface + 4K clouds + Rayleigh atmosphere halo)
import * as THREE from '../../vendor/three.module.js';

const loader = new THREE.TextureLoader();

export function createEarthObject(radius = 2.3) {
  const group = new THREE.Group();
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 64, 64),
    new THREE.MeshStandardMaterial({ map: loader.load('./assets/earth/surface-8k.jpg'), roughness: 0.55, metalness: 0.1 })
  );
  const clouds = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.022, 64, 64),
    new THREE.MeshStandardMaterial({ map: loader.load('./assets/earth/clouds-4k.png'), transparent: true, opacity: 0.55, depthWrite: false })
  );
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.065, 48, 48),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false })
  );
  group.add(earth, clouds, atmosphere);
  return {
    group, earth, clouds,
    update(t, spin = 0.2) {
      earth.rotation.y = t * spin;
      clouds.rotation.y = t * (spin * 1.35);
    }
  };
}
