// Dedicated Cinematic Lighting & Volumetric Golden-Hour Sunbeams
import * as THREE from 'three';

export function buildCinematicLighting(scene) {
  scene.add(new THREE.HemisphereLight(0xfffbeb, 0x3f6212, 0.95));

  const key = new THREE.DirectionalLight(0xffebc2, 2.3);
  key.position.set(22, 34, 24);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 120;
  key.shadow.camera.left = -28;
  key.shadow.camera.right = 28;
  key.shadow.camera.top = 28;
  key.shadow.camera.bottom = -28;
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x38bdf8, 0.85);
  rim.position.set(-16, 12, -14);
  scene.add(rim);

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.065,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending
  });

  for (let i = 0; i < 6; i++) {
    const beam = new THREE.Mesh(new THREE.ConeGeometry(4.5, 32, 16, 1, true), beamMat);
    beam.position.set(-6 + i * 3.5, 11, 14 - i * 34);
    beam.rotation.z = -0.32;
    scene.add(beam);
  }

  return { key, rim };
}
