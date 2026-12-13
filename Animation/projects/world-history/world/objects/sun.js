// Reusable 3D Object: Yellow Sun (photosphere + corona + 6 magnetic prominence arches)
import * as THREE from '../../vendor/three.module.js';

export function createSunObject(radius = 2.1) {
  const group = new THREE.Group();
  const photosphere = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 64, 64),
    new THREE.MeshBasicMaterial({ color: 0xfde047 })
  );
  const corona = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.15, 48, 48),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, side: THREE.BackSide })
  );
  const flareGrp = new THREE.Group();
  const flareMat = new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending });
  for (let i = 0; i < 6; i++) {
    const f = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.2, 0.04, 10, 24, Math.PI), flareMat);
    const a = (i / 6) * Math.PI * 2;
    f.position.set(Math.cos(a) * radius * 0.96, Math.sin(i * 1.4) * radius * 0.28, Math.sin(a) * radius * 0.96);
    f.lookAt(0, 0, 0);
    flareGrp.add(f);
  }
  group.add(photosphere, corona, flareGrp);
  return {
    group,
    update(t, scale = 1.0) {
      photosphere.scale.setScalar(scale + Math.sin(t * 4) * 0.02);
      corona.scale.setScalar(scale + Math.sin(t * 5) * 0.04);
      flareGrp.rotation.y = t * 0.3;
    }
  };
}
